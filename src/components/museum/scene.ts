import * as THREE from 'three';
import { bitmap, light, part, type Part } from './parts';
import { EYE, ROOM, stops, type Piece } from './plan';

const INK = { pine: '#0f4a38', pink: '#f4b6cd', paper: '#fff7f4', orange: '#ff6a3d' };
const TEXT = { white: INK.pine, pink: INK.pine, pine: '#f6c3d5' };
const WALLS = { white: INK.paper, pink: INK.pink, pine: INK.pine };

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

const FLOOR = {
  vertexShader: /* glsl */ `
    uniform vec4 bounds;
    varying vec3 spot;
    varying vec2 lit;
    void main() {
      vec4 p = modelMatrix * vec4(position, 1.0);
      spot = p.xyz;
      lit = (p.xz - bounds.xy) / bounds.zw;
      gl_Position = projectionMatrix * viewMatrix * p;
    }`,
  // Paint times baked light, plus a soft mirror image that grows as you look along the floor
  fragmentShader: /* glsl */ `
    uniform sampler2D paint;
    uniform sampler2D light;
    uniform sampler2D mirror;
    uniform vec4 tile;
    uniform vec2 screen;
    uniform float gloss;
    uniform vec3 haze;
    uniform float far;
    varying vec3 spot;
    varying vec2 lit;
    void main() {
      vec4 base = texture2D(paint, (spot.xz - tile.xy) / tile.zw);
      if (base.a < 0.02) discard;
      vec3 color = base.rgb * texture2D(light, lit).rgb;
      vec3 look = cameraPosition - spot;
      float away = length(look);
      if (gloss > 0.0) {
        vec2 at = gl_FragCoord.xy / screen;
        vec2 r = vec2(0.0035, 0.011) * (0.4 + 2.0 / (1.0 + away * 0.35));
        vec3 seen = texture2D(mirror, at, 1.0).rgb * 0.28;
        seen += (texture2D(mirror, at + vec2(r.x, r.y), 1.5).rgb + texture2D(mirror, at + vec2(-r.x, r.y), 1.5).rgb) * 0.18;
        seen += (texture2D(mirror, at + vec2(r.x, -r.y), 1.5).rgb + texture2D(mirror, at - r, 1.5).rgb) * 0.18;
        float graze = pow(1.0 - clamp(look.y / away, 0.0, 1.0), 4.0);
        color = mix(color, seen, gloss * (0.05 + 0.4 * graze));
      }
      color = mix(color, haze, far * smoothstep(14.0, 60.0, away));
      gl_FragColor = vec4(color, base.a);
      #include <colorspace_fragment>
    }`,
};

/** Sun hanging in the air under a skylight */
const SHAFT = {
  vertexShader: /* glsl */ `
    varying vec2 at;
    varying float away;
    void main() {
      at = uv;
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      away = -p.z;
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: /* glsl */ `
    uniform float strength;
    varying vec2 at;
    varying float away;
    void main() {
      float side = smoothstep(0.0, 0.28, at.x) * smoothstep(1.0, 0.72, at.x);
      float a = strength * side * (0.25 + 0.75 * at.y) * smoothstep(0.0, 0.12, at.y) * smoothstep(1.2, 3.5, away);
      gl_FragColor = vec4(vec3(1.0, 0.93, 0.82) * a, 1.0);
    }`,
};

/** Draws the museum and moves through it. Frames are only drawn when something changes. */
export async function createScene(canvas: HTMLCanvasElement, { sans, serif, onPick, onTurn }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const names = [...stops.map((_, i) => `room-${i}`), 'front'];
  const small = window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) < 700;
  let loaded: [Part[], THREE.Texture[], THREE.Texture[], THREE.Texture, THREE.Texture];
  try {
    loaded = await Promise.all([
      Promise.all(names.map(part)),
      Promise.all(names.map((n) => light(n, small))),
      Promise.all(names.map((n) => light(`${n}-floor`))),
      light('oak'),
      light('grass'),
    ]);
  } catch (e) {
    renderer.dispose();
    throw e;
  }
  const [parts, lights, floorLights, oak, grass] = loaded;

  const scene = new THREE.Scene();
  /** Everything the floor mirrors */
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 160);
  camera.rotation.order = 'YXZ';

  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (trash.push(x), x);
  const targets: THREE.Object3D[] = [];
  [...lights, ...floorLights, oak, grass].forEach(keep);
  for (const t of [oak, grass]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
  }
  oak.anisotropy = grass.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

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
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, turn = 0, into: THREE.Object3D = world) => {
    const o = new THREE.Mesh(keep(g), m);
    o.position.set(x, y, z);
    o.rotation.y = turn;
    into.add(o);
    return o;
  };
  const plane = (w: number, h: number) => new THREE.PlaneGeometry(w, h);
  /** Laid over a blank canvas that Blender lit, so a picture takes the light and shade of its spot on the wall */
  const over = (map: THREE.Texture) =>
    flat('#fff', map, { blending: THREE.MultiplyBlending, premultipliedAlpha: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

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

  /** The Playbook's pitch, as paint */
  const pitchOn = (corners: string | null) =>
    draw(1024, 1024, (c) => {
      if (corners) {
        c.fillStyle = corners;
        c.fillRect(0, 0, 1024, 1024);
      }
      c.translate(512, 512);
      c.fillStyle = INK.orange;
      c.beginPath();
      c.arc(0, 0, 510, 0, 7);
      c.fill();
      c.strokeStyle = INK.paper;
      c.lineWidth = 11;
      const ring = (r: number) => (c.beginPath(), c.arc(0, 0, r, 0, 7), c.stroke());
      ring(468);
      ring(180);
      c.beginPath();
      c.moveTo(-468, 0);
      c.lineTo(468, 0);
      for (const s of [1, -1]) {
        c.moveTo(-185, s * 430);
        c.lineTo(-185, s * 305);
        c.lineTo(185, s * 305);
        c.lineTo(185, s * 430);
      }
      c.stroke();
    });
  const pitch = pitchOn(INK.orange);

  /* ── The building ── */

  const { width: W, depth: D, door } = ROOM;
  const mirror = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
  const shared = { mirror: { value: mirror.texture }, screen: { value: new THREE.Vector2(1, 1) }, gloss: { value: 0 }, haze: { value: new THREE.Color('#dfe9e4') } };
  const none = { value: 0 };
  /** `bounds` is the ground the light picture covers, `tile` one repeat of the paint. Both are x, z, width, depth. */
  const floor = (paint: THREE.Texture, lit: THREE.Texture, bounds: number[], tile: number[], inside: boolean, extra: THREE.ShaderMaterialParameters = {}) =>
    keep(
      new THREE.ShaderMaterial({
        ...FLOOR,
        ...extra,
        uniforms: {
          ...shared,
          gloss: inside ? shared.gloss : none,
          far: { value: inside ? 0 : 0.9 },
          paint: { value: paint },
          light: { value: lit },
          bounds: { value: new THREE.Vector4(...bounds) },
          tile: { value: new THREE.Vector4(...tile) },
        },
      }),
    );
  const ground = (m: THREE.Material, w: number, d: number, x: number, y: number, z: number, round = false) => {
    const o = mesh(round ? new THREE.CircleGeometry(w / 2, 72) : plane(w, d), m, x, y, z, 0, scene);
    o.rotation.x = -Math.PI / 2;
    return o;
  };

  parts.forEach(({ z, step, groups }, i) => {
    const lit = keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lights[i], lightMapIntensity: Math.PI, dithering: true }));
    // Canvases get a little more than the wall, the way a picture light would do it
    const canvasLit = keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lights[i], lightMapIntensity: Math.PI * (i < stops.length ? 1.22 : 1) }));
    const props = keep(new THREE.MeshBasicMaterial({ vertexColors: true }));
    for (const [key, geo] of Object.entries(groups)) {
      if (key.startsWith('door')) continue;
      const o = mesh(geo, key === 'props' ? props : key === 'canvas' ? canvasLit : lit, 0, 0, z);
      o.scale.setScalar(step);
    }
  });
  stops.forEach((s, i) => {
    const middle = -(i + 0.5) * D;
    ground(floor(oak, floorLights[i], [-W / 2, -i * D, W, -D], [0, 0, 2.8, 2.8], true), W, D, 0, 0, middle);
    if (i < stops.length - 1) {
      // The doorway can be clicked
      const way = mesh(plane(door, ROOM.spring + door / 2), flat('#fff', undefined, { visible: false }), 0, (ROOM.spring + door / 2) / 2, -(i + 1) * D);
      way.userData.pick = 'on';
      targets.push(way);
    }
    if (!i) return;
    // Under the room's name, on the wall to your left
    const words = draw(1400, 400, (c) => {
      c.fillStyle = TEXT[s.ground];
      c.textBaseline = 'top';
      c.textAlign = 'center';
      c.font = `400 74px ${serif}`;
      wrap(c, s.says, 700, 10, 1360, 96);
    });
    mesh(plane(4.6, 1.314), flat('#fff', words, { transparent: true, depthWrite: false }), -W / 2 + 0.02, 1.72, middle, Math.PI / 2);
  });

  // The sun comes in from behind you and a little to the left: this far along and across for each metre it falls
  const [ALONG, ACROSS] = [0.878, 0.306];
  const beam = keep(
    new THREE.ShaderMaterial({ ...SHAFT, uniforms: { strength: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
  );
  stops.forEach((_, i) => {
    const top = 7.5;
    const spots: number[] = [];
    const uvs: number[] = [];
    for (let n = 1; n <= 9; n++) {
      const z = (n * (D - 0.8)) / 9;
      const low = Math.max(0, top - z / ALONG);
      const shift = (top - low) * ACROSS;
      const [a, b, c, d] = [[-0.72, top, 0, 1], [0.72, top, 1, 1], [0.72 + shift, low, 1, 0], [-0.72 + shift, low, 0, 0]];
      for (const [x, y, u, v] of [a, d, c, a, c, b]) (spots.push(x, y, -i * D - z), uvs.push(u, v));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const o = mesh(g, beam);
    o.raycast = () => {};
    o.renderOrder = 5;
  });

  /* ── The lobby: a pitch on the floor, and the guide behind the front desk ── */

  ground(floor(pitchOn(null), floorLights[0], [-W / 2, 0, W, -D], [-2.3, -8.2, 4.6, 4.6], true, { transparent: true }), 4.56, 4.56, 0, 0.006, -5.9, true);
  const deskAt: [number, number] = [-2.6, -8.3];

  // Pictures are decoded off the main thread, then handed to the graphics card one at a time while you stand
  // still, so none of that work lands in the middle of a walk.
  const ready: (() => void)[] = [];
  const photo = (src: string, width: number, then: (t: THREE.Texture) => void) =>
    bitmap(width ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : src).then(
      (image) => {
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
      },
      () => {}, // The frame stays blank, and its panel still opens
    );

  // Half as large again as life, so the face carries across the room
  const guide = mesh(plane(0.93, 1.16), flat('#fff', undefined, { transparent: true, opacity: 0 }), deskAt[0], 1.7, deskAt[1] - 0.15, 0.55);
  const sign = draw(640, 260, (c) => {
    c.fillStyle = INK.pink;
    c.fillRect(0, 0, 640, 260);
    wide(c, 116);
    c.fillStyle = INK.pine;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Ask me', 320, 138);
  });
  const card = mesh(plane(0.64, 0.26), flat('#fff', sign, { side: THREE.DoubleSide }), deskAt[0] + 0.98, 1.31, deskAt[1] + 0.72, 0.5);
  card.rotation.x = -0.12;
  const desk = mesh(new THREE.CylinderGeometry(1.4, 1.3, 1.2, 24), flat('#fff', undefined, { visible: false }), deskAt[0], 0.6, deskAt[1]);
  for (const o of [guide, card, desk]) {
    o.userData.pick = 'guide';
    targets.push(o);
  }
  photo('/museum/guide.webp', 0, (t) => {
    guide.material = flat('#f6efe9', t, { transparent: true, alphaTest: 0.02 });
  });

  /* ── The works. Their frames are part of the building. ── */

  const buildPiece = (p: Piece, on: 'white' | 'pink' | 'pine') => {
    const [w, h] = p.size;
    const g = new THREE.Group();
    g.position.set(...p.at);
    g.rotation.y = p.faces;
    g.userData.pick = p.id;
    world.add(g);
    targets.push(g);
    const { exhibit: e } = p;
    if (p.id === 'striker') {
      // A statue on a plinth, in front of its own pitch
      mesh(new THREE.CircleGeometry(1.5, 72), over(pitch), 0, 0.5, -0.548, 0, g);
      const figure = mesh(plane(w, h), flat('#fff', undefined, { transparent: true, opacity: 0 }), 0, 0, 0, 0, g);
      mesh(plane(1.6, 0.6), flat('#fff', undefined, { visible: false }), 0, -1.35, 0.48, 0, g);
      photo('/asahi-striker.webp', 0, (t) => (figure.material = flat('#f6efe9', t, { transparent: true, alphaTest: 0.05 })));
      return;
    }
    if (e.kind === 'plaque') {
      const words = draw(1024, Math.round((1024 * h) / w), (c) => {
        const { width: cw, height: ch } = c.canvas;
        c.fillStyle = WALLS[on];
        c.textBaseline = 'middle';
        let px = 200;
        do wide(c, (px -= 6));
        while (c.measureText(e.words).width > cw - 130);
        c.fillText(e.words, 62, ch / 2 + 6);
      });
      mesh(plane(w, h), flat('#fff', words, { transparent: true, depthWrite: false }), 0, 0, 0.09, 0, g);
    } else {
      const blank = mesh(plane(w, h), flat('#fff', undefined, { visible: false }), 0, 0, 0.074, 0, g);
      photo(e.src, 1200, (t) => (blank.material = over(t)));
    }
    // The label under it
    const label = draw(900, 170, (c) => {
      c.fillStyle = TEXT[on];
      c.textAlign = 'center';
      c.font = `700 52px ${sans}`;
      c.fillText(e.title, 450, 62, 880);
      c.font = `500 44px ${sans}`;
      if (e.date) c.fillText(e.date, 450, 124, 880);
    });
    mesh(plane(2.5, 0.47), flat('#fff', label, { transparent: true, depthWrite: false }), 0, -h / 2 - 0.4, 0.02, 0, g);
  };

  /* ── Outside ── */

  const sky = draw(3072, 1024, (c) => {
    const horizon = 931;
    const g = c.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, '#6fb0e6');
    g.addColorStop(0.55, '#a9d3f2');
    g.addColorStop(1, '#f7efe4');
    c.fillStyle = g;
    c.fillRect(0, 0, 3072, 1024);
    let seed = 11;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // Round clouds with flat bottoms, the way you would draw them
    for (let n = 0; n < 17; n++) {
      const x = 130 + (n * 2812) / 16;
      const y = 640 + rand() * 170;
      const size = 15 + rand() * 19;
      const puffs = Array.from({ length: 9 }, (_, k) => {
        const t = (k - 4) / 4;
        return { x: x + t * size * 2.5, r: size * (0.45 + 0.75 * (1 - t * t)) * (0.8 + rand() * 0.4) };
      });
      c.save();
      c.beginPath();
      c.rect(x - size * 5, y - size * 5, size * 10, size * 5);
      c.clip();
      for (const [lift, tone] of [[0, '222,232,240'], [0.22, '255,253,250']] as const)
        for (const p of puffs) {
          const cy = y - p.r * (0.35 + lift);
          const soft = c.createRadialGradient(p.x, cy, p.r * 0.72, p.x, cy, p.r);
          soft.addColorStop(0, `rgba(${tone},0.9)`);
          soft.addColorStop(1, `rgba(${tone},0)`);
          c.fillStyle = soft;
          c.fillRect(p.x - p.r, cy - p.r, p.r * 2, p.r * 2);
        }
      c.restore();
    }
    for (const [color, rise, wave, at] of [['#c9dcd2', 26, 3, 0.4], ['#a9c9a8', 15, 5, 2]] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 1024);
      for (let x = 0; x <= 3072; x += 8) {
        const a = (x / 3072) * Math.PI * 2;
        c.lineTo(x, horizon - 1.8 * rise * (0.62 + 0.38 * Math.sin(a * wave + at) * Math.cos(a * 2 + at)));
      }
      c.lineTo(3072, 1024);
      c.fill();
    }
  });
  const dome = mesh(new THREE.SphereGeometry(120, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), flat('#fff', sky, { side: THREE.BackSide, depthWrite: false }));
  dome.renderOrder = -1;

  const yard = floorLights[floorLights.length - 1];
  const garden = [-26, 18, 52, -30];
  ground(floor(grass, yard, garden, [0, 0, 5, 5], false), 200, 100, 0, -0.03, -8);
  const stone = draw(512, 512, (c) => {
    c.fillStyle = '#cdbfb2';
    c.fillRect(0, 0, 512, 512);
    const tones = ['#f3e8dd', '#eee1d4', '#f6ede4', '#ecdfd3'];
    for (let r = 0; r < 4; r++)
      for (let k = -1; k < 2; k++) {
        c.fillStyle = tones[(r * 2 + k + 3) % 4];
        c.fillRect(k * 256 + (r % 2) * 128 + 2, r * 128 + 2, 252, 124);
      }
  });
  stone.wrapS = stone.wrapT = THREE.RepeatWrapping;
  ground(floor(stone, yard, garden, [0, 0, 1.8, 1.8], false), 3.6, 40, 0, -0.012, 22.6);

  mesh(new THREE.CircleGeometry(0.8, 72), over(pitch), 0, 8.2, 1.525);

  /** Two leaves that swing in, from the inner side of the wall */
  const SHUT = -0.17;
  const leaf = (dir: 1 | -1) => {
    const front = parts[parts.length - 1];
    const g = new THREE.Group();
    const hinge = (-dir * door) / 2;
    g.position.set(hinge, 0, SHUT);
    const slab = mesh(
      front.groups[dir > 0 ? 'door-left' : 'door-right'],
      keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lights[lights.length - 1], lightMapIntensity: Math.PI, side: THREE.DoubleSide })),
      -hinge, 0, -SHUT, 0, g,
    );
    slab.scale.setScalar(front.step);
    mesh(new THREE.SphereGeometry(0.06, 20, 14), flat('#fff1e2'), dir * (door / 2 - 0.1), 1.1, 0.12, 0, g);
    g.userData.pick = 'on';
    world.add(g);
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
    fit();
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
    paint();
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

  const paint = (all = false) => {
    dome.position.set(view.x, 0, view.z);
    // The floor shines once you are near the door, and the beams fade as you turn side on to them
    shared.gloss.value = Math.max(0, Math.min(1, (3 - view.z) / 4));
    beam.uniforms.strength.value = 0.035 * Math.cos(view.yaw) ** 2;
    if (shared.gloss.value || all) {
      world.scale.y = -1;
      for (const o of scene.children) if (o !== world) o.visible = false;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      world.scale.y = 1;
      for (const o of scene.children) o.visible = true;
      arrows.on.visible = here.room >= 0 && here.room < stops.length - 1;
      arrows.back.visible = here.room >= 0;
    }
    renderer.render(scene, camera);
  };
  const fit = () => {
    renderer.getDrawingBufferSize(shared.screen.value);
    mirror.setSize(Math.ceil(shared.screen.value.x / 3), Math.ceil(shared.screen.value.y / 3));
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
    if (room < 0) return { x: 0, y: EYE, z: size.w < size.h ? 17 : 12.5, yaw: 0, pitch: 0.13, right: size.w >= 900 ? size.w * -0.3 : 0, bottom: 0, doors: 0, marks: 0 };
    const [x, z] = stops[room].at;
    // Upright screens see a lot of floor, and the guide's words take the top
    return { x, y: EYE, z, yaw, pitch: size.w < size.h ? 0.15 : 0, right: 0, bottom: 0, doors: 1, marks: 1 };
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
        arrows.on.position.set(0, 0.02, z - 4.4);
        arrows.back.position.set(0, 0.02, z + 3.5);
      }
      here = pose;
      arrows.on.visible = pose.room >= 0 && pose.room < stops.length - 1;
      arrows.back.visible = pose.room >= 0;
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
    fit();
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

  /** Hangs every picture, nearest room first, and draws the whole building once so nothing is new on the way */
  const prepare = () => {
    stops.forEach((s) => s.pieces.forEach((p) => buildPiece(p, s.ground)));
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.frustumCulled) culled.push(o);
      o.frustumCulled = false;
    });
    fit();
    paint(true);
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

export type MuseumScene = Awaited<ReturnType<typeof createScene>>;
