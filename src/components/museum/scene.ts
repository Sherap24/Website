import * as THREE from 'three';
import { EYE, ROOM, stops, type Piece } from './plan';

const INK = { pine: '#0b3b2e', pink: '#f4b6cd', paper: '#fff7f4', orange: '#ff6a3d', stone: '#f1ddd3', wood: '#d9b48f' };
const WALLS = { white: INK.paper, pink: INK.pink, pine: INK.pine };
const TEXT = { white: INK.pine, pink: INK.pine, pine: INK.pink };

export type Pose = { room: number; yaw: number; piece?: string };
/** How much of the stage the information panel covers, so the work can be centred in the rest */
export type Cover = { right: number; bottom: number };

type Options = {
  sans: string;
  serif: string;
  /** A work, a doorway or the guide was clicked */
  onPick: (what: string) => void;
  /** Someone dragged the view round to this yaw */
  onTurn: (yaw: number) => void;
};

const nearest = (to: number, from: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Draws the museum and moves through it. Frames are only drawn when something changes. */
export function createScene(canvas: HTMLCanvasElement, { sans, serif, onPick, onTurn }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INK.paper);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 90);
  camera.rotation.order = 'YXZ';
  scene.add(new THREE.HemisphereLight('#ffffff', '#d8b7a4', 2.4));
  const sun = new THREE.DirectionalLight('#fff1e4', 1.6);
  sun.position.set(-4, 9, 8);
  scene.add(sun);

  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);
  const targets: THREE.Object3D[] = [];

  /* ── Drawing helpers ── */

  const draw = (w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) => {
    const el = document.createElement('canvas');
    el.width = w;
    el.height = h;
    paint(el.getContext('2d')!);
    const t = keep(new THREE.CanvasTexture(el));
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const flat = (color: string, map?: THREE.Texture, extra: THREE.MeshBasicMaterialParameters = {}) =>
    keep(new THREE.MeshBasicMaterial({ color, map: map ?? null, ...extra }));
  const solid = (color: string) => keep(new THREE.MeshLambertMaterial({ color }));
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, turn = 0) => {
    const o = new THREE.Mesh(keep(g), m);
    o.position.set(x, y, z);
    o.rotation.y = turn;
    scene.add(o);
    return o;
  };
  const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h);
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

  const wide = (c: CanvasRenderingContext2D, px: number, weight = 800) => {
    c.font = `${weight} ${px}px ${sans}`;
    if ('fontStretch' in c) c.fontStretch = 'expanded';
    if ('letterSpacing' in c) c.letterSpacing = `${-0.04 * px}px`;
  };
  const wrap = (c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, line: number) => {
    let row = '';
    for (const word of text.split(' ')) {
      if (row && c.measureText(`${row} ${word}`).width > max) {
        c.fillText(row, x, y);
        y += line;
        row = word;
      } else row = row ? `${row} ${word}` : word;
    }
    c.fillText(row, x, y);
    return y + line;
  };

  /** Soft dark corners, so flat colour still reads as a room */
  const shade = draw(512, 256, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 512, 256);
    const edge = (x0: number, y0: number, x1: number, y1: number, a: number) => {
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, `rgba(70,30,20,${a})`);
      g.addColorStop(1, 'rgba(70,30,20,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 256);
    };
    edge(0, 0, 0, 70, 0.16);
    edge(0, 256, 0, 190, 0.14);
    edge(0, 0, 90, 0, 0.13);
    edge(512, 0, 422, 0, 0.13);
  });
  const glow = draw(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const planks = draw(1024, 1024, (c) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 1024, 1024);
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 12; i++) {
      const x = (i * 1024) / 12;
      let y = -rand() * 400;
      while (y < 1024) {
        const h = 300 + rand() * 340;
        c.fillStyle = `rgba(120,62,28,${0.03 + rand() * 0.15})`;
        c.fillRect(x, y, 1024 / 12, h);
        c.fillStyle = 'rgba(80,38,16,0.3)';
        c.fillRect(x, y, 1024 / 12, 2);
        y += h;
      }
      c.fillRect(x, 0, 2, 1024);
    }
  });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
  planks.repeat.set(2.4, 2.2);

  const shadow = (x: number, z: number, w: number, d: number, y = 0.012) => {
    const s = mesh(plane(w, d), flat('#3a1c10', glow, { transparent: true, opacity: 0.38, depthWrite: false }), x, y, z);
    s.rotation.x = -Math.PI / 2;
  };

  /** The Playbook's pitch, as paint */
  const pitch = draw(1024, 1024, (c) => {
    c.translate(512, 512);
    c.fillStyle = INK.orange;
    c.beginPath();
    c.arc(0, 0, 500, 0, 7);
    c.fill();
    c.strokeStyle = INK.paper;
    c.lineWidth = 11;
    const ring = (r: number) => (c.beginPath(), c.arc(0, 0, r, 0, 7), c.stroke());
    ring(460);
    ring(180);
    c.beginPath();
    c.moveTo(-460, 0);
    c.lineTo(460, 0);
    for (const s of [1, -1]) {
      c.moveTo(-185, s * 420);
      c.lineTo(-185, s * 305);
      c.lineTo(185, s * 305);
      c.lineTo(185, s * 420);
    }
    c.stroke();
  });

  /* ── Building ── */

  const { width: W, depth: D, height: H, door, spring } = ROOM;

  /** A wall across the building, with or without an arched doorway */
  const archWall = (w: number, h: number, open: boolean) => {
    const s = new THREE.Shape([
      new THREE.Vector2(-w / 2, 0),
      new THREE.Vector2(w / 2, 0),
      new THREE.Vector2(w / 2, h),
      new THREE.Vector2(-w / 2, h),
    ]);
    if (open) {
      const hole = new THREE.Path();
      hole.moveTo(-door / 2, 0.001);
      hole.lineTo(-door / 2, spring);
      hole.absarc(0, spring, door / 2, Math.PI, 0, true);
      hole.lineTo(door / 2, 0.001);
      s.holes.push(hole);
    }
    const g = new THREE.ShapeGeometry(s, 24);
    // One shading picture across the whole wall
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h);
    return g;
  };
  /** The inside of a doorway: a band as deep as the wall is thick */
  const reveal = (z: number, color: string, depth = 0.4) => {
    const pts: [number, number][] = [[-door / 2, 0]];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI - (i / 24) * Math.PI;
      pts.push([(Math.cos(a) * door) / 2, spring + (Math.sin(a) * door) / 2]);
    }
    pts.push([door / 2, 0]);
    const pos: number[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const h = depth / 2;
      pos.push(ax, ay, h, bx, by, h, ax, ay, -h, bx, by, h, bx, by, -h, ax, ay, -h);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    mesh(g, flat(color, undefined, { side: THREE.DoubleSide }), 0, 0, z);
  };

  const plant = (x: number, z: number, big = 1) => {
    const leaf = solid('#1c5a45');
    mesh(new THREE.CylinderGeometry(0.26 * big, 0.2 * big, 0.5 * big, 24), solid(INK.orange), x, 0.25 * big, z);
    mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.8 * big, 8), solid('#6b4028'), x, 0.8 * big, z);
    mesh(new THREE.SphereGeometry(0.44 * big, 24, 18), leaf, x, 1.35 * big, z);
    shadow(x, z, 1.5 * big, 1.5 * big);
  };

  stops.forEach((s, i) => {
    const front = -i * D;
    const back = front - D;
    const middle = front - D / 2;
    const paint = WALLS[s.ground];
    const wall = flat(paint, shade);
    const last = i === stops.length - 1;
    const t = 0.2;
    mesh(archWall(W, H, !last), wall, 0, 0, back + t);
    mesh(archWall(W, H, true), wall, 0, 0, front - t, Math.PI);
    mesh(plane(D - 2 * t, H), wall, -W / 2, H / 2, middle, Math.PI / 2);
    mesh(plane(D - 2 * t, H), wall, W / 2, H / 2, middle, -Math.PI / 2);
    const floor = mesh(plane(W, D), flat(INK.wood, planks), 0, 0, middle);
    floor.rotation.x = -Math.PI / 2;
    const roof = mesh(plane(W, D), flat('#f7e7de', shade), 0, H, middle);
    roof.rotation.x = Math.PI / 2;
    const sky = mesh(plane(5.4, 4.6), flat('#ffffff'), 0, H - 0.02, middle);
    sky.rotation.x = Math.PI / 2;
    // Skirting
    const skirt = flat(s.ground === 'pine' ? '#072a20' : INK.pine);
    for (const x of [-1, 1]) {
      mesh(box(0.05, 0.18, D - 0.4), skirt, x * (W / 2 - 0.025), 0.09, middle);
      const w = (W - door) / 2;
      if (!last) mesh(box(w, 0.18, 0.05), skirt, x * (door / 2 + w / 2), 0.09, back + t + 0.025);
      mesh(box(w, 0.18, 0.05), skirt, x * (door / 2 + w / 2), 0.09, front - t - 0.025);
    }
    if (last) mesh(box(W, 0.18, 0.05), skirt, 0, 0.09, back + t + 0.025);
    else {
      reveal(back, INK.stone);
      // Where the doorway leads, over the arch
      const words = draw(1024, 160, (c) => {
        wide(c, 92);
        c.fillStyle = TEXT[s.ground];
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(stops[i + 1].name, 512, 84);
      });
      mesh(plane(3.9, 0.61), flat('#fff', words, { transparent: true }), 0, 4.2, back + t + 0.02);
      // The doorway itself can be clicked
      const way = mesh(plane(door, spring + door / 2), flat('#fff', undefined, { visible: false }), 0, (spring + door / 2) / 2, back);
      way.userData.pick = 'on';
      targets.push(way);
    }
    if (i > 0) {
      // The room's name, on the wall to your left
      const words = draw(1400, 760, (c) => {
        c.fillStyle = TEXT[s.ground];
        c.textBaseline = 'top';
        wide(c, 190);
        const y = wrap(c, s.name, 10, 20, 1380, 180);
        c.font = `400 74px ${serif}`;
        if ('fontStretch' in c) c.fontStretch = 'normal';
        if ('letterSpacing' in c) c.letterSpacing = '0px';
        wrap(c, s.says, 14, y + 36, 1200, 96);
      });
      mesh(plane(4.6, 2.5), flat('#fff', words, { transparent: true }), -W / 2 + 0.02, 2.05, middle, Math.PI / 2);
      const bench = solid(s.ground === 'pine' ? INK.pink : INK.pine);
      mesh(box(0.55, 0.1, 2.4), bench, -4.9, 0.46, middle);
      for (const z of [-0.9, 0.9]) mesh(box(0.45, 0.42, 0.1), bench, -4.9, 0.21, middle + z);
      shadow(-4.9, middle, 1.3, 3.3);
      plant(5.2, front - 1.1);
    }
  });

  /* ── The lobby: a pitch on the floor, the front desk, and the guide behind it ── */

  const mark = mesh(new THREE.CircleGeometry(2.3, 64), flat('#fff', pitch, { transparent: true }), 0, 0.008, -5.9);
  mark.rotation.x = -Math.PI / 2;
  const deskAt: [number, number] = [-2.6, -8.3];
  const desk = new THREE.Group();
  const top = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.36, 1.36, 0.08, 48, 1, false, -Math.PI / 2, Math.PI)), solid(INK.paper));
  const drum = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.25, 1.25, 1.1, 48, 1, true, -Math.PI / 2, Math.PI)), solid(INK.pine));
  drum.position.y = 0.55;
  top.position.y = 1.14;
  desk.add(top, drum);
  desk.position.set(deskAt[0], 0, deskAt[1]);
  desk.rotation.y = 0.55;
  scene.add(desk);
  shadow(deskAt[0], deskAt[1] + 0.3, 4, 3.2);
  const deskSign = draw(900, 240, (c) => {
    wide(c, 150);
    c.fillStyle = INK.pink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Ask me', 450, 126);
  });
  const front = new THREE.Mesh(
    keep(new THREE.CylinderGeometry(1.262, 1.262, 0.42, 24, 1, true, -0.62, 1.24)),
    flat('#fff', deskSign, { transparent: true }),
  );
  front.position.y = 0.62;
  desk.add(front);
  plant(5.2, -1.4);

  // Pictures are decoded off the main thread, then handed to the graphics card one at a time while you stand
  // still, so none of that work lands in the middle of a walk.
  const loader = new THREE.ImageBitmapLoader();
  loader.setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' });
  const ready: (() => void)[] = [];
  const photo = (src: string, width: number, then: (t: THREE.Texture) => void) =>
    loader.load(width ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src, (image) => {
      if (gone) return image.close();
      ready.push(() => {
        const t = keep(new THREE.Texture(image));
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        t.needsUpdate = true;
        renderer.initTexture(t);
        image.close();
        then(t);
      });
      wake();
    });

  // Half as large again as life, so the face carries across the room
  const guide = mesh(plane(0.93, 1.16), flat('#fff', undefined, { transparent: true, opacity: 0 }), deskAt[0], 1.7, deskAt[1] - 0.15, 0.55);
  guide.userData.pick = 'guide';
  desk.userData.pick = 'guide';
  targets.push(guide, desk);
  photo('/museum/guide.webp', 0, (t) => {
    guide.material = flat('#fff', t, { transparent: true, alphaTest: 0.02 });
  });

  /* ── The works ── */

  const works = new Map<string, () => void>();
  const buildPiece = (p: Piece, ground: 'white' | 'pink' | 'pine') => {
    const [x, y, z] = p.at;
    const [w, h] = p.size;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = p.faces;
    g.userData.pick = p.id;
    scene.add(g);
    targets.push(g);
    const add = (geo: THREE.BufferGeometry, m: THREE.Material, px = 0, py = 0, pz = 0) => {
      const o = new THREE.Mesh(keep(geo), m);
      o.position.set(px, py, pz);
      g.add(o);
      return o;
    };
    const { exhibit: e } = p;
    if (p.id === 'striker') {
      // A statue, on a plinth, in front of its own pitch
      add(new THREE.CircleGeometry(1.15, 64), flat('#fff', pitch, { transparent: true }), 0.05, 0.05, -0.35);
      add(box(1.5, 0.6, 0.9), solid(INK.pine), 0, -1.35, 0);
      shadow(x, z, 2.8, 2.2);
      const figure = add(plane(w, h), flat('#fff', undefined, { transparent: true, opacity: 0 }));
      works.set(p.id, () => photo('/asahi-striker.webp', 0, (t) => (figure.material = flat('#fff', t, { transparent: true, alphaTest: 0.05 }))));
      return;
    }
    if (ground === 'pine') add(plane(w + 2.4, h + 2.2), flat('#3f7a65', glow, { transparent: true, depthWrite: false }), 0, 0.1, 0.006);
    if (e.kind === 'plaque') {
      const bg = TEXT[ground];
      const words = draw(1024, Math.round((1024 * h) / w), (c) => {
        const { width: cw, height: ch } = c.canvas;
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = WALLS[ground];
        c.textBaseline = 'middle';
        let px = 200;
        do wide(c, (px -= 6));
        while (c.measureText(e.words).width > cw - 130);
        c.fillText(e.words, 62, ch / 2 + 6);
      });
      add(box(w, h, 0.07), [side(bg), side(bg), side(bg), side(bg), flat('#fff', words), side(bg)] as unknown as THREE.Material, 0, 0, 0.05);
    } else {
      add(box(w + 0.18, h + 0.18, 0.08), solid(ground === 'pine' ? INK.pink : INK.pine), 0, 0, 0.045);
      const blank = add(plane(w, h), flat('#ffffff'), 0, 0, 0.09);
      works.set(p.id, () => photo(e.src, 1200, (t) => (blank.material = flat('#fff', t))));
    }
    // The label under it
    const label = draw(900, 170, (c) => {
      c.fillStyle = TEXT[ground];
      c.textAlign = 'center';
      c.font = `700 52px ${sans}`;
      c.fillText(e.title, 450, 62, 880);
      c.font = `500 44px ${sans}`;
      if (e.date) c.fillText(e.date, 450, 124, 880);
    });
    add(plane(2.5, 0.47), flat('#fff', label, { transparent: true }), 0, -h / 2 - 0.36, 0.02);
  };
  const side = (color: string) => solid(color);
  stops.forEach((s) => s.pieces.forEach((p) => buildPiece(p, s.ground)));

  /* ── Outside ── */

  const lawn = mesh(new THREE.CircleGeometry(60, 64), flat('#dfe9d6'), 0, -0.02, 0);
  lawn.rotation.x = -Math.PI / 2;
  const path = mesh(plane(3.6, 24), flat(INK.stone), 0, -0.005, 12);
  path.rotation.x = -Math.PI / 2;
  mesh(archWall(17, 6.4, true), flat(INK.stone, shade), 0, 0, 0.2);
  for (const x of [-1, 1]) mesh(plane(66, 6.4), flat(INK.stone, shade), x * 8.5, 3.2, -33, (x * Math.PI) / 2);
  reveal(0, INK.paper, 0.45);
  mesh(box(18, 0.35, 1.6), solid(INK.paper), 0, 6.5, 0.6);
  const gable = new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 2.9)]);
  mesh(new THREE.ExtrudeGeometry(gable, { depth: 1.3, bevelEnabled: false }), solid(INK.pine), 0, 6.67, 0);
  mesh(new THREE.CircleGeometry(0.95, 48), flat('#fff', pitch, { transparent: true }), 0, 7.72, 1.32);
  const columns = solid(INK.pine);
  for (const x of [-7.2, -3.9, 3.9, 7.2]) {
    mesh(new THREE.CylinderGeometry(0.34, 0.4, 5.6, 32), columns, x, 3.3, 1);
    mesh(box(1.05, 0.28, 1.05), solid(INK.paper), x, 6.2, 1);
    mesh(box(1.1, 0.5, 1.1), solid(INK.paper), x, 0.25, 1);
  }
  for (const [y, d] of [[0.02, 2.6], [0.1, 2]] as const) mesh(box(5.4 - y * 6, 0.1, d), solid(INK.paper), 0, y - 0.03, d / 2);
  const title = draw(2048, 300, (c) => {
    wide(c, 214);
    c.fillStyle = INK.pine;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText("Asahi's museum", 1024, 160);
  });
  mesh(plane(6.6, 0.967), flat('#fff', title, { transparent: true }), 0, 4.9, 0.24);
  for (const x of [-5.5, 5.5]) plant(x, 2.6, 1.7);

  /** Two leaves that swing in */
  const leaf = (dir: 1 | -1) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.lineTo((dir * door) / 2, 0);
    s.lineTo((dir * door) / 2, spring + door / 2);
    s.absarc(dir * (door / 2), spring, door / 2, Math.PI / 2, dir > 0 ? Math.PI : 0, dir < 0);
    s.lineTo(0, 0);
    const g = new THREE.Group();
    g.position.set((-dir * door) / 2, 0, -0.02);
    const slab = new THREE.Mesh(keep(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false, curveSegments: 24 })), solid(INK.orange));
    const knob = new THREE.Mesh(keep(new THREE.SphereGeometry(0.07, 16, 12)), solid(INK.paper));
    knob.position.set(dir * (door / 2 - 0.2), 1.1, 0.12);
    g.add(slab, knob);
    g.userData.pick = 'on';
    scene.add(g);
    targets.push(g);
    return g;
  };
  const leaves = [leaf(1), leaf(-1)];

  /* ── Arrows on the floor ── */

  const chevron = new THREE.Shape([
    new THREE.Vector2(0, 0.34),
    new THREE.Vector2(0.4, -0.02),
    new THREE.Vector2(0.4, -0.26),
    new THREE.Vector2(0, 0.1),
    new THREE.Vector2(-0.4, -0.26),
    new THREE.Vector2(-0.4, -0.02),
  ]);
  const chevronGeo = keep(new THREE.ShapeGeometry(chevron));
  const arrow = (pick: 'on' | 'back') => {
    const g = new THREE.Group();
    const face = new THREE.Mesh(chevronGeo, flat(INK.paper));
    const ground = new THREE.Mesh(keep(new THREE.CircleGeometry(0.62, 40)), flat(INK.pine));
    face.position.set(0, -0.04, 0.012);
    g.add(ground, face);
    g.rotation.set(-Math.PI / 2, 0, pick === 'back' ? Math.PI : 0);
    g.userData.pick = pick;
    scene.add(g);
    targets.push(g);
    return g;
  };
  const arrows = { on: arrow('on'), back: arrow('back') };

  /* ── Moving ── */

  // Every part of the view chases a goal, and the goal chases where you are headed. Speed carries over from one
  // press to the next, so a new direction bends the walk instead of stopping and starting it.
  const view = { x: 0, y: EYE, z: 13, yaw: 0, pitch: 0.12, right: 0, bottom: 0, doors: 0, marks: 0 };
  type View = typeof view;
  const keys = Object.keys(view) as (keyof View)[];
  const still = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, right: 0, bottom: 0, doors: 0, marks: 0 });
  const pace: View = { x: 0.3, y: 0.3, z: 0.3, yaw: 0.24, pitch: 0.24, right: 0.24, bottom: 0.24, doors: 0.26, marks: 0.12 };
  /** Close enough to call it done. The covers are in pixels. */
  const close: View = { x: 0.002, y: 0.002, z: 0.002, yaw: 0.0005, pitch: 0.0005, right: 0.5, bottom: 0.5, doors: 0.002, marks: 0.01 };
  const WALK = 8; // metres a second at most
  const goal = { ...view };
  const speed = still();
  const goalSpeed = still();
  let to: View = { ...view };
  /** A place to pass through first, so nobody walks through a wall */
  let via: View | null = null;
  let arrived: (() => void) | null = null;
  let turning = pace.yaw;
  let moving = false;
  let last = 0;
  let frame = 0;
  let gone = false;
  let size = { w: 1, h: 1 };

  /** One step of a critically damped spring */
  const chase = (now: View, v: View, key: keyof View, target: number, time: number, dt: number, top = Infinity) => {
    const w = 2 / time;
    const most = top * time;
    const off = Math.max(-most, Math.min(most, now[key] - target));
    const aim = now[key] - off;
    const push = v[key] + w * off;
    const fade = Math.exp(-w * dt);
    now[key] = aim + (off + push * dt) * fade;
    v[key] = (v[key] - w * push * dt) * fade;
  };
  const step = (dt: number) => {
    if (via && Math.abs(view.x) < 0.9) via = null;
    const aim = via ?? to;
    const far = Math.hypot(aim.x - goal.x, aim.z - goal.z) || 1;
    let busy = Boolean(via);
    for (const key of keys) {
      // The front doors stay open until you are clear of them
      const target = key === 'doors' && view.z < 2 ? 1 : aim[key];
      const time = key === 'yaw' || key === 'pitch' ? turning : pace[key];
      const top = key === 'x' || key === 'z' ? Math.max(0.5, (WALK * Math.abs(aim[key] - goal[key])) / far) : Infinity;
      chase(goal, goalSpeed, key, target, time, dt, top);
      chase(view, speed, key, goal[key], time, dt);
      if (Math.abs(view[key] - target) < close[key] && Math.abs(speed[key]) < close[key] * 8) {
        view[key] = goal[key] = target;
        speed[key] = goalSpeed[key] = 0;
      } else busy = true;
    }
    return busy;
  };
  /** How far there is still to walk, in metres */
  const left = () => Math.hypot(to.x - view.x, to.z - view.z);

  // A slower machine gets fewer pixels rather than fewer frames
  let ratio = Math.min(window.devicePixelRatio, 2);
  let slow = 0;
  const watchPace = (ms: number) => {
    slow = ms > 22 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow < 12 || ratio <= 0.8) return;
    slow = 0;
    ratio = Math.max(0.8, ratio * 0.8);
    renderer.setPixelRatio(ratio);
  };

  const wake = () => {
    if (!frame && !gone) frame = requestAnimationFrame(tick);
  };
  const tick = (now: number) => {
    frame = 0;
    const ms = moving ? now - last : 1000 / 60;
    last = now;
    if (moving) watchPace(ms);
    moving = step(Math.min(ms, 50) / 1000);
    if (ready.length && left() < 0.05) ready.shift()!();
    camera.position.set(view.x, view.y, view.z);
    camera.rotation.set(view.pitch, view.yaw, 0);
    camera.setViewOffset(size.w, size.h, view.right / 2, view.bottom / 2, size.w, size.h);
    leaves[0].rotation.y = view.doors * 1.75;
    leaves[1].rotation.y = -view.doors * 1.75;
    for (const a of [arrows.on, arrows.back]) a.scale.setScalar(Math.max(0.001, view.marks));
    renderer.render(scene, camera);
    if (hover && !moving) {
      canvas.style.cursor = pickAt(hover) ? 'pointer' : here.room >= 0 && !here.piece ? 'grab' : '';
      hover = null;
    }
    if (!moving && arrived) {
      arrived();
      arrived = null;
    }
    if (moving || ready.length) wake();
  };

  const place = ({ room, yaw, piece }: Pose, cover: Cover): View => {
    const work = piece ? stops[room]?.pieces.find((p) => p.id === piece) : undefined;
    if (work) {
      const [w, h] = work.size;
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const freeH = Math.max(0.3, 1 - cover.bottom / size.h);
      const freeW = Math.max(0.3, 1 - cover.right / size.w);
      const away = Math.min(7.5, 1.14 * Math.max((h + 0.7) / (2 * half * freeH), (w + 0.3) / (2 * half * (size.w / size.h) * freeW)));
      const [x, y, z] = work.at;
      return { x: x + Math.sin(work.faces) * away, y: y - 0.15, z: z + Math.cos(work.faces) * away, yaw: work.faces, pitch: 0, ...cover, doors: 1, marks: 0 };
    }
    if (room < 0) return { x: 0, y: EYE, z: size.w < size.h ? 17 : 12.5, yaw: 0, pitch: 0.13, right: 0, bottom: 0, doors: 0, marks: 0 };
    const [x, z] = stops[room].at;
    // Upright screens see a lot of floor, and the guide's words take the top
    return { x, y: EYE, z, yaw, pitch: size.w < size.h ? 0.09 : 0, right: 0, bottom: 0, doors: 1, marks: 1 };
  };

  let here: Pose = { room: -1, yaw: 0 };
  /** Goes there: on foot, or straight away when `cut`. */
  const go = (pose: Pose, cover: Cover, cut: boolean) =>
    new Promise<void>((done) => {
      const next = place(pose, cover);
      next.yaw = nearest(next.yaw, view.yaw);
      const leaving = pose.room !== here.room;
      via = !cut && leaving && here.room >= 0 && Math.abs(view.x) > 0.9 ? { ...place({ room: here.room, yaw: 0 }, cover), yaw: next.yaw, marks: 0 } : null;
      if (leaving) view.marks = goal.marks = 0;
      if (pose.room >= 0) {
        const z = stops[pose.room].at[1];
        arrows.on.position.set(0, 0.02, z - 3.5);
        arrows.back.position.set(0, 0.02, z + 3.5);
      }
      arrows.on.visible = pose.room >= 0 && pose.room < stops.length - 1;
      arrows.back.visible = pose.room >= 0;
      here = pose;
      to = next;
      turning = pace.yaw;
      if (cut) jump();
      arrived = done;
      wake();
    });
  const jump = () => {
    Object.assign(view, to);
    Object.assign(goal, to);
    Object.assign(speed, still());
    Object.assign(goalSpeed, still());
  };

  const resize = (cover: Cover) => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    size = { w, h };
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 76 : 60;
    camera.updateProjectionMatrix();
    const { yaw } = to;
    to = place(here, cover);
    to.yaw = here.piece ? nearest(to.yaw, view.yaw) : yaw;
    if (!moving) jump();
    wake();
  };

  /* ── Pointer: drag to look round, click to choose ── */

  const ray = new THREE.Raycaster();
  const pickAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const hits = ray.intersectObjects(scene.children, true).filter((h) => {
      const m = (h.object as THREE.Mesh).material as THREE.Material | THREE.Material[];
      return Array.isArray(m) || m.visible || targets.includes(h.object);
    });
    for (let o: THREE.Object3D | null = hits[0]?.object ?? null; o; o = o.parent) if (o.userData.pick) return o.userData.pick as string;
    return null;
  };
  /** `flick` is how fast the view was being pulled round, in radians a second */
  let drag: { x: number; y: number; yaw: number; pitch: number; at: number; flick: number; moved: boolean } | null = null;
  let hover: PointerEvent | null = null;
  const free = () => here.room >= 0 && !here.piece;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, at: e.timeStamp, flick: 0, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (!drag) {
      if (e.pointerType !== 'mouse') return;
      hover = e;
      return wake();
    }
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) < 6) return;
    if (!drag.moved) canvas.setPointerCapture(e.pointerId);
    drag.moved = true;
    if (!free()) return;
    canvas.style.cursor = 'grabbing';
    const scale = (THREE.MathUtils.degToRad(camera.fov) * 1.2) / size.h;
    const yaw = drag.yaw + dx * scale;
    const since = Math.max(1, e.timeStamp - drag.at) / 1000;
    drag.flick += ((yaw - to.yaw) / since - drag.flick) * Math.min(1, since * 25);
    drag.at = e.timeStamp;
    turning = 0.05;
    to.yaw = yaw;
    // A finger moving up or down is scrolling the page
    if (e.pointerType === 'mouse') to.pitch = Math.max(-0.4, Math.min(0.5, drag.pitch + dy * scale));
    wake();
  };
  /** Lets go of the view, which glides on a little in the direction it was pulled */
  const release = (e: PointerEvent) => {
    if (!drag?.moved || !free()) return;
    if (e.timeStamp - drag.at < 80) to.yaw += Math.max(-0.7, Math.min(0.7, drag.flick * 0.16));
    turning = 0.13;
    onTurn(to.yaw);
    wake();
  };
  const up = (e: PointerEvent) => {
    canvas.style.cursor = '';
    if (drag?.moved) release(e);
    else if (drag && left() < 0.5) {
      const what = pickAt(e);
      if (what) onPick(what);
    }
    drag = null;
  };
  const cancel = (e: PointerEvent) => {
    release(e);
    drag = null;
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);

  /** Fetches every picture, nearest room first, and draws the whole building once so nothing is new on the way */
  const prepare = () => {
    stops.forEach((s) => s.pieces.forEach((p) => works.get(p.id)?.()));
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.frustumCulled) culled.push(o);
      o.frustumCulled = false;
    });
    renderer.render(scene, camera);
    culled.forEach((o) => (o.frustumCulled = true));
  };
  prepare();

  return {
    go,
    /** Nearly there, so a held arrow can carry on without breaking step */
    near: () => left() < 5 && Math.abs(to.yaw - view.yaw) < 0.35,
    resize,
    /** The view after a drag, kept without moving */
    settle: (yaw: number) => (here = { ...here, yaw }),
    dispose: () => {
      gone = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}

export type MuseumScene = ReturnType<typeof createScene>;
