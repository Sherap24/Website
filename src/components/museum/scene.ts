import * as THREE from 'three';
import { createBall, softShade, type Side } from './ball';
import { createChess, type Chess, type Hands, type Match } from './chess';
import { createCurtain } from './curtain';
import { createDarkRoom } from './darkroom';
import { INVITE, attract, prepare, startGame, type Game, type GameState, type Heard } from './games';
import { INK, createKit } from './kit';
import { bringToLife, type Moving } from './moving';
import { bitmap, hung, light, part, type Part } from './parts';
import { COLUMNS, CELL, PICTURES, thumbs as fetchThumbs } from './pictures';
import { CURTAIN, EYE, GOAL, UP, areas, lanterns, oak, stops, type Piece, type Point, type Stop } from './plan';
import { createShowcase } from './showcase';
import { hangSigns } from './signs';
import { Path, chase, corners } from './walk';
import { createWizard } from './wizard';

export type Pose = { at: string; yaw: number; piece?: string };
/** How much of the stage the panels cover, so the work can be centred in the rest */
export type Cover = { right: number; bottom: number };
/** `back` walks away from a room without turning round first */
export type Gait = 'walk' | 'back' | 'cut';

type Options = {
  sans: string;
  serif: string;
  /** A work, a doorway, a sign, the ball or the guide was clicked */
  onPick: (what: string) => void;
  /** Someone dragged the view round to this yaw */
  onTurn: (yaw: number) => void;
  /** Where the visitor is, every frame, for the map */
  onMove: (x: number, y: number, z: number, yaw: number) => void;
  onStep: () => void;
  /** A game on a wall has news. Null if it could not be fetched. */
  onGame: (piece: string, state: GameState | null) => void;
  /** The phone took the graphics memory back. Nothing here can be drawn any more: make a new one. */
  onLost: () => void;
  onChess: (match: Match) => void;
  onHear: (what: Heard) => void;
};

const nearest = (to: number, from: number) => from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Which parts of the building can be seen from each stop, the one you stand in first */
const SEES: Record<string, string[]> = {
  front: ['front', 'hall', 'stairs', 'research', 'projects'],
  garden: ['front', 'hall', 'stairs', 'research', 'projects'],
  hall: ['hall', 'stairs', 'research', 'projects', 'degrees', 'front'],
  research: ['research', 'hall', 'stairs', 'projects', 'work', 'front'],
  projects: ['projects', 'hall', 'stairs', 'research', 'off', 'front'],
  trophies: ['stairs', 'hall', 'degrees', 'work', 'off', 'front', 'research', 'projects'],
  work: ['work', 'stairs', 'off', 'hall', 'research', 'degrees', 'front'],
  off: ['off', 'stairs', 'work', 'hall', 'projects', 'degrees', 'front'],
  degrees: ['degrees', 'stairs', 'hall', 'work', 'off', 'front'],
};
const setOf = (stop: string) => (stop === 'trophies' ? 'stairs' : stop === 'garden' ? 'front' : stop);
/** What the front door needs, and what can follow while you look at it */
const FIRST = ['front', 'hall', 'stairs', 'research', 'projects'];
const SECOND = ['degrees', 'work', 'off'];
const gentle = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOW = ['front', 'hall', 'stairs', 'research', 'projects'];
const HIGH = ['stairs', 'work', 'off', 'degrees'];
/** Panelling dark enough to need light lettering */
const DARK = new Set(['research', 'trophies', 'degrees']);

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
    uniform float sun;
    varying vec3 spot;
    varying vec2 lit;
    void main() {
      vec4 base = texture2D(paint, (spot.xz - tile.xy) / tile.zw);
      if (base.a < 0.02) discard;
      vec3 color = base.rgb * texture2D(light, lit).rgb * sun;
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
export async function createScene(canvas: HTMLCanvasElement, { sans, serif, onPick, onTurn, onMove, onStep, onGame, onChess, onHear, onLost }: Options) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const small = window.matchMedia('(pointer: coarse)').matches && Math.min(window.screen.width, window.screen.height) < 700;
  type Loaded = { name: string; shape: Part; lit: THREE.Texture; under: THREE.Texture };
  const fetchSet = async (name: string): Promise<Loaded> => {
    const [shape, lit, under] = await Promise.all([part(name), light(name, small), light(`${name}-floor`)]);
    return { name, shape, lit, under };
  };
  let first: Loaded[];
  let boards: THREE.Texture;
  let grass: THREE.Texture;
  let thumbs: HTMLImageElement | null;
  try {
    [first, boards, grass, thumbs] = await Promise.all([Promise.all(FIRST.map(fetchSet)), light('oak'), light('grass'), fetchThumbs().catch(() => null)]);
  } catch (e) {
    renderer.dispose();
    throw e;
  }

  const kit = createKit({ sans, serif });
  /** Nothing behind the front door competes with opening it: the rest is asked for when you walk in, or after a moment */
  let enter = () => {};
  const later = new Promise<void>((go) => (enter = go));
  const { trash, keep, draw, flat, mesh, plane, over, ghost, wide, plain, wrap } = kit;
  const scene = new THREE.Scene();
  /** Everything the floor mirrors */
  const world = new THREE.Group();
  scene.add(world);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 160);
  camera.rotation.order = 'YXZ';
  const targets: THREE.Object3D[] = [];

  /** One group for each part of the building, so what can't be seen isn't drawn */
  const sets = new Map<string, { stands: THREE.Group; lies: THREE.Group }>();
  const set = (name: string) => {
    let s = sets.get(name);
    if (!s) {
      s = { stands: new THREE.Group(), lies: new THREE.Group() };
      world.add(s.stands);
      scene.add(s.lies);
      sets.set(name, s);
    }
    return s;
  };
  const into = (name: string) => set(name).stands;

  for (const t of [boards, grass]) {
    keep(t);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  }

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

  const sun = { value: 1 };
  const breeze = { value: 0 };
  const sunlit: THREE.MeshBasicMaterial[] = [];
  const mirror = keep(new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }));
  const shared = { mirror: { value: mirror.texture }, screen: { value: new THREE.Vector2(1, 1) }, haze: { value: new THREE.Color('#dfe9e4') }, sun };
  const gloss = { low: { value: 0 }, high: { value: 0 }, none: { value: 0 } };
  /** `bounds` is the ground the light picture covers, `tile` one repeat of the paint. Both are x, z, width, depth. */
  const floor = (paint: THREE.Texture, lit: THREE.Texture, bounds: number[], tile: number[], shine: keyof typeof gloss, extra: THREE.ShaderMaterialParameters = {}) =>
    keep(
      new THREE.ShaderMaterial({
        ...FLOOR,
        ...extra,
        uniforms: {
          ...shared,
          gloss: gloss[shine],
          far: { value: shine === 'none' ? 0.9 : 0 },
          paint: { value: paint },
          light: { value: lit },
          bounds: { value: new THREE.Vector4(...bounds) },
          tile: { value: new THREE.Vector4(...tile) },
        },
      }),
    );
  const ground = (name: string, m: THREE.Material, w: number, d: number, x: number, y: number, z: number, round = false) => {
    const o = mesh(set(name).lies, round ? new THREE.CircleGeometry(w / 2, 72) : plane(w, d), m, x, y, z);
    o.rotation.x = -Math.PI / 2;
    return o;
  };
  const extent = (name: string) => {
    const { parts } = oak[name];
    const [x0, x1] = [Math.min(...parts.map((p) => p[0])), Math.max(...parts.map((p) => p[1]))];
    const [z0, z1] = [Math.max(...parts.map((p) => p[2])), Math.min(...parts.map((p) => p[3]))];
    return [x0, z0, x1 - x0, z1 - z0];
  };
  const sways = (m: THREE.MeshBasicMaterial) => {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze;
      shader.vertexShader = `uniform float breeze;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 at = position * 0.002;
        transformed += 500.0 * vec3(sin(breeze * 1.1 + at.y * 2.0 + at.z), 0.5 * sin(breeze * 1.7 + at.x * 3.0), cos(breeze * 0.9 + at.x * 2.0)) * 0.016;`,
      );
    };
    return m;
  };
  let doorLight: THREE.Texture;
  const gloom = createDarkRoom(kit, into('degrees'), targets, breeze, shared, gloss.high);
  const curtain = createCurtain(kit, into('stairs'), breeze, sun);
  const build = ({ name, shape, lit, under }: Loaded) => {
    keep(lit);
    keep(under);
    if (name === 'degrees') {
      gloom.build(shape, lit);
      const [x0, x1, z0, z1] = oak.degrees.parts[0];
      ground(name, gloom.ground(under), x1 - x0, z0 - z1, (x0 + x1) / 2, oak.degrees.y, (z0 + z1) / 2);
      return;
    }
    const inside = name !== 'front';
    const walls = keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lit, lightMapIntensity: Math.PI, dithering: true }));
    // Canvases get a little more than the wall, the way a picture light would do it
    const canvases = keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: lit, lightMapIntensity: Math.PI * (inside ? 1.22 : 1) }));
    const props = keep(new THREE.MeshBasicMaterial({ vertexColors: true }));
    const leaves = sways(keep(new THREE.MeshBasicMaterial({ vertexColors: true })));
    sunlit.push(walls, canvases, props, leaves);
    for (const [key, geo] of Object.entries(shape.groups)) {
      if (key.startsWith('door')) continue;
      const o = mesh(into(name), geo, { props, leaves, canvas: canvases }[key] ?? walls, 0, 0, shape.z);
      o.scale.setScalar(shape.step);
    }
    if (!inside) return void (doorLight = lit);
    const { y, parts } = oak[name];
    const m = floor(boards, under, extent(name), [0, 0, 2.8, 2.8], y ? 'high' : 'low');
    for (const [x0, x1, z0, z1] of parts) ground(name, m, x1 - x0, z0 - z1, (x0 + x1) / 2, y, (z0 + z1) / 2);
  };
  first.forEach(build);
  const of = (name: string) => first.find((l) => l.name === name)!;

  /* ── Doorways you can click ── */

  const gate = (name: string, door: string, w: number, h: number, x: number, y: number, z: number, turn = 0) => {
    const o = mesh(into(name), plane(w, h), ghost(), x, y + h / 2, z, turn);
    o.userData.pick = `door:${door}`;
    targets.push(o);
  };
  gate('hall', 'hall:research', 2.2, 3.2, -5.6, 0, -10.2);
  gate('hall', 'hall:projects', 2.2, 3.2, 5.6, 0, -10.2);
  gate('research', 'research:projects', 1.6, 2.4, -2.2, 0, -17.5, Math.PI / 2);
  gate('projects', 'research:projects', 1.6, 2.4, 2.2, 0, -17.5, Math.PI / 2);
  gate('stairs', 'trophies:work', 1.8, 2.9, -3.6, UP, -18.6, Math.PI / 2);
  gate('stairs', 'trophies:off', 1.8, 2.9, 3.6, UP, -18.6, Math.PI / 2);
  gate('stairs', 'trophies:degrees', CURTAIN.width, 3.1, 0, UP, CURTAIN.at[2] + 0.12);
  gate('degrees', 'trophies:degrees', 2, 3.1, 0, UP, -21.3);
  gate('front', 'hall:garden', 3, 3.6, 0, 0, 0.3);
  // The stairs, going up and looking down
  const climb = mesh(into('stairs'), plane(3.2, 9.8), ghost(), 0, UP / 2, -11.6);
  climb.rotation.x = -Math.PI / 2 + Math.atan2(UP, 8.8);
  climb.userData.pick = 'door:hall:trophies';
  targets.push(climb);

  const signs = hangSigns(kit, into, targets);
  const wizard = createWizard(kit, targets, softShade(kit));
  // On the side of the stairs, where he can keep an eye on everyone, and by the games
  wizard.stand(into('hall'), 1.06, 1.13, -9.15, -0.12, 1.25);
  wizard.stand(into('projects'), 3.05, 0, -18.75, 0.42);

  /* ── Sunbeams ── */

  // The sun comes in from behind you and a little to the left: this far along and across for each metre it falls
  const [ALONG, ACROSS] = [0.878, 0.306];
  const beam = keep(
    new THREE.ShaderMaterial({ ...SHAFT, uniforms: { strength: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
  );
  for (const [name, { x: [x0, x1], z: [z0, z1], top, floor: low, wall }] of Object.entries(lanterns)) {
    const spots: number[] = [];
    const uvs: number[] = [];
    const end = Math.max(wall + 0.1, z1 - (top - low) * ALONG);
    const n = Math.round((z0 - end) / 0.9);
    for (let k = 1; k < n; k++) {
      const z = z0 + ((end - z0) * k) / n;
      const lo = Math.max(low, top - (z0 - z) / ALONG);
      const hi = top - Math.max(0, z1 - z) / ALONG;
      if (hi - lo < 0.2) continue;
      const at = (y: number, u: number) => [x0 + (x1 - x0) * u + (top - y) * ACROSS, y, z, u, (y - low) / (top - low)];
      const [a, b, c, d] = [at(hi, 0), at(hi, 1), at(lo, 1), at(lo, 0)];
      for (const [x, y, zz, u, v] of [a, d, c, a, c, b]) (spots.push(x, y, zz), uvs.push(u, v));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    const o = mesh(into(setOf(name)), g, beam);
    o.raycast = () => {};
    o.renderOrder = 5;
  }

  /** Dust, turning in the beam of the room you are in */
  const dust = (() => {
    const g = keep(new THREE.BufferGeometry());
    const n = small ? 60 : 110;
    g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: n * 3 }, () => Math.random()), 3));
    const m = keep(
      new THREE.ShaderMaterial({
        uniforms: { time: breeze, from: { value: new THREE.Vector3() }, size: { value: new THREE.Vector3() }, top: { value: 0 }, px: { value: 1 }, sun },
        vertexShader: /* glsl */ `
          uniform float time; uniform vec3 from; uniform vec3 size; uniform float top; uniform float px;
          varying float a;
          void main() {
            vec3 p = fract(position + vec3(0.011, -0.009, 0.007) * time * (0.5 + position.zxy) + 0.02 * sin(time * 0.35 + position.yzx * 20.0));
            vec3 at = from + p * size;
            float fall = top - at.y;
            at.x += fall * ${ACROSS};
            at.z -= fall * ${ALONG};
            vec4 v = modelViewMatrix * vec4(at, 1.0);
            a = smoothstep(0.0, 0.1, p.y) * smoothstep(1.0, 0.9, p.y) * (0.5 + 0.5 * sin(time * 0.8 + position.x * 40.0)) * smoothstep(0.7, 1.8, -v.z);
            gl_PointSize = px * (0.5 + position.x) * 9.0 / max(1.0, -v.z);
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(1.0, 0.95, 0.85) * a * smoothstep(0.5, 0.1, d) * 0.55, 1.0); }',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const o = new THREE.Points(g, m);
    o.frustumCulled = false;
    o.raycast = () => {};
    o.renderOrder = 6;
    scene.add(o);
    return {
      goTo: (stop: string) => {
        const l = lanterns[stop];
        o.visible = Boolean(l);
        if (!l) return;
        const [x0, x1] = l.x;
        const [z0, z1] = l.z;
        m.uniforms.from.value.set(x0, l.floor, z1);
        m.uniforms.size.value.set(x1 - x0, l.top - l.floor, z0 - z1);
        m.uniforms.top.value = l.top;
      },
      scale: (px: number) => (m.uniforms.px.value = px),
    };
  })();

  /* ── The hall: a pitch on the floor, and the guide behind the front desk ── */

  ground('hall', floor(pitchOn(null), of('hall').under, extent('hall'), [-2.1, -6.3, 4.2, 4.2], 'low', { transparent: true }), 4.16, 4.16, 0, 0.006, -4.2, true);

  // Pictures are decoded off the main thread, then handed to the graphics card one at a time while you stand
  // still, so none of that work lands in the middle of a walk.
  const ready: (() => void)[] = [];
  /** A small, soft version of a picture that hangs in its frame from the start */
  const thumb = (src: string) => {
    const i = PICTURES.indexOf(src);
    if (!thumbs || i < 0) return null;
    const sheet = thumbs;
    return draw(CELL, CELL, (c) => c.drawImage(sheet, (i % COLUMNS) * CELL, Math.floor(i / COLUMNS) * CELL, CELL, CELL, 0, 0, CELL, CELL));
  };
  const photo = (src: string, own: boolean, then: (t: THREE.Texture) => void) => {
    (own ? hung : bitmap)(src).then(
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
      () => {}, // The soft one stays up, and its panel still opens
    );
  };

  // Half as large again as life, so the face carries across the room
  const [deskX, deskZ, deskTurn] = [-3.1, -8.5, 0.32];
  const guide = mesh(into('hall'), plane(0.98, 1.22), flat('#fff', undefined, { transparent: true, opacity: 0 }), deskX, 1.72, deskZ - 0.1, deskTurn);
  const sign = draw(640, 260, (c) => {
    c.fillStyle = INK.pink;
    c.fillRect(0, 0, 640, 260);
    wide(c, 116);
    c.fillStyle = INK.pine;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('Ask me', 320, 138);
  });
  const card = mesh(into('hall'), plane(0.6, 0.245), flat('#fff', sign, { side: THREE.DoubleSide }), deskX + 0.85, 1.3, deskZ + 0.55, 0.4);
  card.rotation.x = -0.12;
  const desk = mesh(into('hall'), new THREE.CylinderGeometry(1.13, 1.05, 1.2, 24), ghost(), deskX, 0.6, deskZ);
  for (const o of [guide, card, desk]) {
    o.userData.pick = 'guide';
    targets.push(o);
  }
  photo('/museum/guide.webp', false, (t) => {
    guide.material = flat('#f6efe9', t, { transparent: true, alphaTest: 0.02 });
  });

  /* ── The works. Their frames are part of the building. ── */

  /** The picture on a wall, for the ones that move */
  const pictures = new Map<string, { o: THREE.Mesh; still: THREE.Material }>();
  let showcase: ReturnType<typeof createShowcase> | undefined;
  let chess: Chess | undefined;
  /** The games on the walls: one starts when you first step up to it, and keeps its score */
  const games = new Map<string, { game: Game; paint: THREE.Material }>();
  const hang = (p: Piece, stop: Stop) => {
    const [w, h] = p.size;
    const g = new THREE.Group();
    g.position.set(...p.at);
    g.rotation.y = p.faces;
    g.userData.pick = p.id;
    into(setOf(stop.id)).add(g);
    targets.push(g);
    const { exhibit: e } = p;
    if (p.id === 'case') {
      mesh(g, new THREE.BoxGeometry(0.5, 0.52, 0.5), ghost());
      showcase = createShowcase(kit, g, p.at[1], softShade(kit));
      return;
    }
    if (p.id === 'chess') {
      g.position.set(0, 0, 0);
      g.rotation.y = 0;
      chess = createChess(kit, g, gloom.lamps, gloom.dim, onChess, onHear);
      chess.quick(gentle());
      // From across the room the whole table is the exhibit
      mesh(g, new THREE.BoxGeometry(1.9, 0.5, 1.1), ghost(), p.at[0], p.at[1] + 0.1, p.at[2]);
      return;
    }
    if (p.id === 'cards') return;
    if (p.id === 'guitar') return void mesh(g, plane(w, h), ghost(), 0, 0, 0.3);
    if (p.id === 'striker') {
      // A statue on a plinth, in front of its own pitch
      mesh(g, new THREE.CircleGeometry(1.2, 72), over(pitch), 0, 0.35, -0.498);
      const figure = mesh(g, plane(w, h), flat('#fff', undefined, { transparent: true, opacity: 0 }));
      mesh(g, plane(1.5, 0.6), ghost(), 0, -1.35, 0.44);
      photo('/asahi-striker.webp', false, (t) => (figure.material = flat('#f6efe9', t, { transparent: true, alphaTest: 0.05 })));
      return;
    }
    if (e.kind === 'plaque') {
      const words = draw(1024, Math.round((1024 * h) / w), (c) => {
        const { width: cw, height: ch } = c.canvas;
        c.fillStyle = INK.paper;
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        let px = 200;
        do wide(c, (px -= 6));
        while (c.measureText(e.words).width > cw - 130);
        c.fillText(e.words, cw / 2, ch / 2 + 6);
      });
      mesh(g, plane(w, h), flat('#fff', words, { transparent: true, depthWrite: false }), 0, 0, 0.09);
    } else {
      const soon = thumb(e.src);
      const o = mesh(g, plane(w, h), soon ? over(soon) : ghost(), 0, 0, 0.074);
      const hanging = { o, still: o.material as THREE.Material };
      pictures.set(p.id, hanging);
      const put = (t: THREE.Texture) => {
        const last = hanging.still;
        hanging.still = over(t);
        // Unless a game has started on it in the meantime
        if (o.material === last) o.material = hanging.still;
      };
      if (e.plays)
        later.then(() => attract(e.plays!, e.src, kit)).then(
          (t) => {
            if (gone) return;
            ready.push(() => (renderer.initTexture(t), put(t)));
            wake();
          },
          () => {},
        );
      else void (soon ? later.then(() => gone || photo(e.src, true, put)) : photo(e.src, true, put));
    }
    // The table stands in front of the portrait's label, and the sign over it says enough
    if (p.id === 'degrees-0') return;
    // Words go on the panelling, pictures above it
    const lw = Math.max(1.15, Math.min(w, 2.4));
    const label = draw(Math.round(lw * 420), 176, (c) => {
      const max = c.canvas.width - 12;
      c.fillStyle = stop.id === 'degrees' ? INK.paper : DARK.has(stop.id) ? INK.pink : INK.pine;
      c.textAlign = 'center';
      let px = 62;
      do plain(c, (px -= 2));
      while (px > 34 && c.measureText(e.title).width > max);
      c.fillText(e.title, c.canvas.width / 2, 74, max);
      plain(c, Math.min(px, 48), 500);
      const below = e.kind === 'picture' && e.plays ? `Touch to play: ${INVITE[e.plays].toLowerCase()}` : e.date;
      if (below) c.fillText(below, c.canvas.width / 2, 138, max);
    });
    const low = stop.at[1] - p.at[1] + (stop.id === 'hall' ? 0.95 : 0.5);
    const deep = p.id === 'projects-0' ? -0.18 : 0.05;
    const printed = flat('#fff', label, { transparent: true, depthWrite: false });
    mesh(g, plane(lw, (lw * 176) / (lw * 420)), printed, 0, low, deep);
    if (stop.id === 'degrees') gloom.dim(printed, 3);
  };

  /* ── Prayer flags: strung high, plain cloth, in the order they always hang ── */

  const flags = (() => {
    const colors = ['#2f6db5', '#f7f4ee', '#d8392f', '#2f8f5b', '#f2c230'].map((c) => new THREE.Color(c));
    const spots: number[] = [];
    const paint: number[] = [];
    const loose: number[] = [];
    const [W, H] = [0.26, 0.3];
    const line: number[] = [];
    const strings: [Point, Point, number][] = [
      [[3.85, UP + 3.86, -20.6], [10.15, UP + 3.86, -22.1], 0.42],
      [[3.85, UP + 3.86, -22.1], [10.15, UP + 3.86, -20.9], 0.42],
      // Along the window wall, so they are the first thing you see
      [[10.06, UP + 3.68, -22.5], [10.06, UP + 3.68, -16.3], 0.12],
    ];
    for (const [a, b, sag] of strings) {
      const n = 21;
      const at = (t: number) => [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? sag * 4 * t * (1 - t) : 0));
      for (let k = 0; k < 40; k++) line.push(...at(k / 40), ...at((k + 1) / 40));
      for (let i = 0; i < n; i++) {
        const [l, r] = [at((i + 0.5) / n - W / 2 / 6.5), at((i + 0.5) / n + W / 2 / 6.5)];
        const c = colors[i % 5];
        for (let row = 0; row < 3; row++) {
          const v = (q: number[], d: number) => [q[0], q[1] - (H * d) / 3, q[2], d / 3];
          for (const [x, y, z, f] of [v(l, row), v(l, row + 1), v(r, row + 1), v(l, row), v(r, row + 1), v(r, row)]) {
            spots.push(x, y, z);
            loose.push(f);
            const k = 0.94 - 0.1 * f;
            paint.push(c.r * k, c.g * k, c.b * k);
          }
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(paint, 3));
    g.setAttribute('loose', new THREE.Float32BufferAttribute(loose, 1));
    const m = keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    m.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = breeze;
      shader.vertexShader = `uniform float breeze;\nattribute float loose;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed.z += loose * (0.07 * sin(breeze * 1.9 + position.x * 2.4) + 0.03 * sin(breeze * 3.7 + position.x * 7.0));
        transformed.x -= loose * 0.04 * (1.0 + sin(breeze * 1.6 + position.z * 2.1));
        transformed.y += loose * loose * 0.03 * (1.0 + sin(breeze * 1.9 + position.x * 2.4));`,
      );
    };
    sunlit.push(m);
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute(line, 3));
    return () => {
      const o = mesh(into('off'), g, m);
      o.raycast = () => {};
      const string = new THREE.LineSegments(keep(s), keep(new THREE.LineBasicMaterial({ color: '#8a7f78' })));
      string.raycast = () => {};
      into('off').add(string);
    };
  })();
  flags();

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
  const dome = mesh(world, new THREE.SphereGeometry(120, 64, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), flat('#fff', sky, { side: THREE.BackSide, depthWrite: false }));
  dome.renderOrder = -1;
  dome.raycast = () => {};

  const yard = of('front').under;
  const garden = [-26, 18, 52, -30];
  ground('front', floor(grass, yard, garden, [0, 0, 5, 5], 'none'), 200, 100, 0, -0.03, -8);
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
  ground('front', floor(stone, yard, garden, [0, 0, 1.8, 1.8], 'none'), 3.6, 40, 0, -0.012, 22.6);

  mesh(into('front'), new THREE.CircleGeometry(0.8, 72), over(pitch), 0, 8.2, 1.525);

  /** Two leaves that swing in, from the inner side of the wall */
  const DOOR = 3;
  const SHUT = -0.17;
  const leaf = (dir: 1 | -1) => {
    const { shape } = of('front');
    const g = new THREE.Group();
    const hinge = (-dir * DOOR) / 2;
    g.position.set(hinge, 0, SHUT);
    const slab = mesh(
      g,
      shape.groups[dir > 0 ? 'door-left' : 'door-right'],
      keep(new THREE.MeshBasicMaterial({ vertexColors: true, lightMap: doorLight, lightMapIntensity: Math.PI, side: THREE.DoubleSide })),
      -hinge, 0, -SHUT,
    );
    slab.scale.setScalar(shape.step);
    mesh(g, new THREE.SphereGeometry(0.06, 20, 14), flat('#fff1e2'), dir * (DOOR / 2 - 0.1), 1.1, 0.12);
    g.userData.pick = 'door:hall:garden';
    into('front').add(g);
    targets.push(g);
    return g;
  };
  const leaves = [leaf(1), leaf(-1)];

  const ball = createBall(kit, into, targets, photo);
  targets.push(...ball.thirds);

  /* ── Arrows on the floor, one for every way out of where you stand ── */

  const chevron = new THREE.Shape([[0, 0.34], [0.4, -0.02], [0.4, -0.26], [0, 0.1], [-0.4, -0.26], [-0.4, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)));
  const chevronGeo = keep(new THREE.ShapeGeometry(chevron));
  const discGeo = keep(new THREE.CircleGeometry(0.62, 40));
  const arrows = Array.from({ length: 4 }, () => {
    const g = new THREE.Group();
    const face = new THREE.Mesh(chevronGeo, flat(INK.paper));
    const disc = new THREE.Mesh(discGeo, flat(INK.pine));
    face.position.set(0, -0.04, 0.012);
    g.add(disc, face);
    g.rotation.order = 'YXZ';
    scene.add(g);
    targets.push(g);
    return g;
  });
  const pointWays = (id: string) => {
    const stop = stops[id];
    const at = stand(stop);
    const ways = stop.views.flatMap((v) => (v.way ? [v.way] : []));
    arrows.forEach((g, i) => {
      const way = id === 'front' ? undefined : ways[i];
      g.visible = Boolean(way);
      if (!way) return;
      // Far enough along the way that a laptop screen shows all of it, and always before the stairs
      const walk = new Path([at, ...way.path, stand(stops[way.to])]);
      const climb = id === 'hall' && way.to === 'trophies' && way.path[0];
      const far = climb ? at[2] - climb[2] - 0.35 : Math.min(walk.length, 3.9);
      const [x, , z] = walk.at(far);
      const [dx, , dz] = walk.heading(far);
      g.position.set(x, at[1] + 0.02, z);
      g.rotation.set(-Math.PI / 2, Math.atan2(-dx, -dz), 0);
      g.userData.pick = `go:${way.to}`;
    });
  };

  /* ── Moving ── */

  // You are a distance along a path. That distance, like every other part of the view, chases a goal, and the goal
  // chases where you are headed. Speed carries over from one press to the next, so a new direction bends the walk.
  const view = { s: 0, yaw: 0, pitch: 0.12, right: 0, bottom: 0, doors: 0, marks: 0 };
  type Now = typeof view;
  const keys = Object.keys(view) as (keyof Now)[];
  const still = (): Now => ({ s: 0, yaw: 0, pitch: 0, right: 0, bottom: 0, doors: 0, marks: 0 });
  const pace: Now = { s: 0.3, yaw: 0.24, pitch: 0.24, right: 0.24, bottom: 0.24, doors: 0.26, marks: 0.12 };
  /** Close enough to call it done. The covers are in pixels. */
  const close: Now = { s: 0.002, yaw: 0.0005, pitch: 0.0005, right: 0.5, bottom: 0.5, doors: 0.002, marks: 0.01 };
  const WALK = 8; // metres a second at most
  const goal = { ...view };
  const speed = still();
  const goalSpeed = still();
  let to: Now = { ...view };
  let path = new Path([stops.front.at]);
  /** What is left of a sideways push when the path changes under your feet */
  const drift = { x: 0, y: 0, z: 0 };
  const driftSpeed = { x: 0, y: 0, z: 0 };
  /** Between stops you look where you are going, until this close to the end */
  let lookAhead = 0;
  let between = false;
  let feet: Point = [...stops.front.at];
  let arrived: (() => void) | null = null;
  let turning = pace.yaw;
  let moving = false;
  let last = 0;
  let frame = 0;
  let gone = false;
  let size = { w: 1, h: 1 };
  let here: Pose = { at: 'front', yaw: 0 };
  const tall = () => size.w < size.h;
  const stand = (s: Stop) => (tall() && s.tall) || s.at;

  const step = (dt: number) => {
    let busy = false;
    const ahead = path.length - goal.s;
    const walking = between && ahead > 0.02;
    const top = Math.min(11, Math.max(WALK, path.length / 3));
    for (const key of keys) {
      let target = to[key];
      if (key === 'yaw' && walking && lookAhead && ahead > lookAhead) {
        const [x, , z] = path.heading(goal.s + 1.1);
        if (x || z) target = nearest(Math.atan2(-x, -z), view.yaw);
      }
      if (key === 'pitch' && walking) target += path.heading(goal.s + 0.5)[1] * (lookAhead ? 0.4 : -0.3);
      if (key === 'marks' && between && ahead > 1.5) target = 0;
      const time = key === 'yaw' || key === 'pitch' ? turning : pace[key];
      chase(goal, goalSpeed, key, target, time, dt, key === 's' ? top : Infinity);
      chase(view, speed, key, goal[key], time, dt);
      if (Math.abs(view[key] - target) < close[key] && Math.abs(speed[key]) < close[key] * 8) {
        view[key] = goal[key] = target;
        speed[key] = goalSpeed[key] = 0;
        if (target !== to[key]) busy = true;
      } else busy = true;
    }
    for (const k of ['x', 'y', 'z'] as const) {
      chase(drift, driftSpeed, k, 0, 0.3, dt);
      if (Math.abs(drift[k]) + Math.abs(driftSpeed[k]) > 0.002) busy = true;
      else drift[k] = driftSpeed[k] = 0;
    }
    const [x, y, z] = path.at(view.s);
    feet = [x + drift.x, y + drift.y, z + drift.z];
    if (!busy) between = false;
    return busy;
  };
  /** How far there is still to walk, in metres */
  const left = () => path.length - view.s;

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

  /* ── Life: what goes on by itself while someone is there to see it ── */

  let alive = false;
  let onScreen = true;
  let touched = 0;
  let calm = 0; // 0 to 1, how much of the life there is
  let drawn = 0;
  let clock = 0;
  const REST = 25_000;
  const playing: { piece: string; film: Moving }[] = [];
  const live = (dt: number, now: number) => {
    const want = alive && onScreen && now - touched < REST ? 1 : 0;
    calm += Math.max(-dt / 1.5, Math.min(dt / 1.5, want - calm));
    clock += dt * calm;
    breeze.value = clock;
    // A cloud goes over every forty seconds or so
    const cloud = smooth(0.35, 0.85, Math.sin(clock * 0.157 - 1.2));
    sun.value = 1 - 0.1 * cloud;
    for (const m of sunlit) m.color.setScalar(sun.value);
    return calm > 0;
  };

  const wake = () => {
    if (!frame && !gone) frame = requestAnimationFrame(tick);
  };
  const stir = () => {
    touched = performance.now();
    wake();
  };
  let stride = 0;
  const tick = (now: number) => {
    frame = 0;
    const since = now - last;
    const ms = moving ? since : 1000 / 60;
    // Left to itself the building is drawn at half the rate
    if (!moving && calm > 0 && since < 30 && !ready.length) return wake();
    last = now;
    if (moving) watchPace(ms);
    const dt = Math.min(moving ? ms : since, 50) / 1000;
    const was = feet;
    const walking = step(dt);
    const rolling = ball.tick(dt);
    for (const p of [...playing]) {
      if (p.film.tick(dt)) continue;
      endFilm(p.piece);
    }
    const living = live(dt, now);
    const opening = showcase?.tick(dt, clock) ?? false;
    const show1 = [curtain.tick(dt, parted), gloom.tick(dt), wizard.tick(dt), chess?.tick(dt) ?? false, games.get(here.piece ?? '')?.game.tick(dt) ?? false];
    if (curtain.open.value > 0.55) behind?.();
    if (veil() !== veiled) show(seen);
    moving = walking || rolling || opening || playing.length > 0 || show1.includes(true);
    stride += Math.hypot(feet[0] - was[0], feet[2] - was[2]);
    if (stride > 1.5) {
      stride = 0;
      if (between) onStep();
    }
    if (ready.length && left() < 0.05) {
      try {
        ready.shift()!();
      } catch {
        // One picture less. Everything else goes on.
      }
    }
    signs.tell();
    camera.position.set(feet[0], feet[1] + EYE + lift, feet[2]);
    camera.rotation.set(view.pitch, view.yaw, 0);
    camera.setViewOffset(size.w, size.h, view.right / 2, view.bottom / 2, size.w, size.h);
    leaves[0].rotation.y = view.doors * 1.75;
    leaves[1].rotation.y = -view.doors * 1.75;
    signs.wayOut.visible = view.doors > 0.9;
    signs.wayBack.visible = feet[2] < CURTAIN.at[2] - 0.5;
    for (const a of arrows) a.scale.setScalar(Math.max(0.001, view.marks) * 0.85);
    onMove(feet[0], feet[1], feet[2], view.yaw);
    paint();
    if (hover && !walking) {
      const what = pickAt(hover);
      canvas.style.cursor = what ? 'pointer' : free() ? 'grab' : '';
      hover = null;
    }
    if (!walking && arrived) {
      const done = arrived;
      arrived = null;
      done();
    }
    if (moving || ready.length || living) wake();
  };
  /** Eye height above or below the usual, to stand square to a work */
  let lift = 0;

  /* The curtain: open while someone walks through it, and shut behind them. Shut, neither side draws the other. */
  let parted = false;
  let behind: (() => void) | null = null;
  const inside = () => feet[2] < CURTAIN.at[2] && feet[1] > UP / 2 && Math.abs(feet[0]) < 3.2;
  const veil = () => (curtain.open.value > 0 ? 'open' : inside() ? 'inside' : 'outside');
  let veiled = '';
  const show = (names: Iterable<string>, all = false) => {
    const want = new Set(names);
    veiled = veil();
    const hidden = (name: string) => !all && (veiled === 'outside' ? name === 'degrees' : veiled === 'inside' && name !== 'degrees' && name !== 'stairs');
    for (const [name, s] of sets) if (name !== 'ball') s.stands.visible = s.lies.visible = want.has(name) && !hidden(name);
  };
  let seen: string[] = [];
  const paint = (all = false) => {
    dome.position.set(feet[0], 0, feet[2]);
    // The beams fade as you turn side on to them
    beam.uniforms.strength.value = 0.03 * Math.cos(view.yaw) ** 2 * (sun.value * 5 - 4);
    drawn++;
    const levels = all ? [0, UP] : [feet[1] > UP / 2 ? UP : 0];
    for (const level of levels) {
      // A floor shines while you stand on it, and not on the stairs or out in the garden
      const near = (1 - smooth(0.1, 1.2, Math.abs(feet[1] - level))) * Math.max(0, Math.min(1, (3 - feet[2]) / 4));
      gloss.low.value = level ? 0 : near;
      gloss.high.value = level ? near : 0;
      if (!near && !all) continue;
      // Nothing much moves when you stand still, so the mirror can rest too
      if (!moving && !all && drawn % 4) continue;
      const lying = scene.children.filter((o) => o !== world && o.visible);
      const standing = all ? [...sets.keys()] : seen;
      show(standing.filter((n) => (level ? HIGH : LOW).includes(n)), all);
      lying.forEach((o) => (o.visible = false));
      world.scale.y = -1;
      world.position.y = 2 * level;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      world.scale.y = 1;
      world.position.y = 0;
      lying.forEach((o) => (o.visible = true));
      show(standing, all);
    }
    renderer.render(scene, camera);
  };
  const fit = () => {
    renderer.getDrawingBufferSize(shared.screen.value);
    mirror.setSize(Math.ceil(shared.screen.value.x / 3), Math.ceil(shared.screen.value.y / 3));
    dust.scale(shared.screen.value.y / 700);
    gloom.scale(shared.screen.value.y / 700);
  };

  /** Where a pose puts you, and how you look from there */
  const place = ({ at, yaw, piece }: Pose, cover: Cover): { spot: Point; lift: number; now: Now } => {
    const stop = stops[at];
    const work = piece ? stop.pieces.find((p) => p.id === piece) : undefined;
    if (work) {
      const [w, h] = work.size;
      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const freeH = Math.max(0.3, 1 - cover.bottom / size.h);
      const freeW = Math.max(0.3, 1 - cover.right / size.w);
      const room = areas[at];
      const deep = Math.abs(Math.sin(work.faces)) > 0.5 ? room.x[1] - room.x[0] : room.z[0] - room.z[1];
      // A phone needs the board as big as it will go, for fingers
      const [roomH, roomW] = work.down && tall() ? [-0.1, 0] : [0.7, 0.3];
      const away = Math.min(7, deep - 0.5, 1.14 * Math.max((h + roomH) / (2 * half * freeH), (w + roomW) / (2 * half * (size.w / size.h) * freeW)));
      const [x, y, z] = work.at;
      if (work.down) {
        // On a table: from in front of it, looking down
        const flat = away * Math.cos(work.down);
        return {
          spot: [x + Math.sin(work.faces) * flat, stop.at[1], z + Math.cos(work.faces) * flat],
          lift: y + away * Math.sin(work.down) - stop.at[1] - EYE,
          now: { s: 0, yaw: work.faces, pitch: -work.down, ...cover, doors: 1, marks: 0 },
        };
      }
      return {
        spot: [x + Math.sin(work.faces) * away, stop.at[1], z + Math.cos(work.faces) * away],
        lift: y - 0.12 - stop.at[1] - EYE,
        now: { s: 0, yaw: work.faces, pitch: 0, ...cover, doors: 1, marks: 0 },
      };
    }
    const front = at === 'front';
    return {
      spot: stand(stop),
      lift: 0,
      now: { s: 0, yaw, pitch: front ? 0.13 : 0, right: front && size.w >= 900 ? size.w * -0.3 : 0, bottom: front ? (tall() ? size.h * 0.36 : 0) : tall() ? size.h * 0.45 : size.h < 480 ? size.h * 0.3 : size.w < 1100 ? size.h * 0.25 : 0, doors: front ? 0 : 1, marks: front ? 0 : 1 },
    };
  };

  let liftTo = 0;
  const settleLift = (v: number) => {
    // Folded into the drift, so the eye rises and falls with everything else
    drift.y += lift - v;
    lift = liftTo = v;
  };

  let latest = 0;
  /** Goes there: on foot, backwards, or straight away. Done when you have arrived. */
  const go = async (pose: Pose, cover: Cover, gait: Gait) => {
    if (pose.at !== 'front') enter();
    if (SECOND.some((n) => SEES[pose.at].includes(n) && setOf(pose.at) === n)) await rest;
    const mine = ++latest;
    // Through the curtain: it has to open first
    const through = gait !== 'cut' && pose.at !== here.at && (pose.at === 'degrees') !== (here.at === 'degrees') && !gentle();
    parted = through;
    if (gait === 'cut') curtain.open.value = 0;
    if (through) {
      stir();
      await new Promise<void>((open) => (behind = open));
      behind = null;
    }
    if (gone || mine !== latest) return;
    if (pose.at === 'degrees') gloom.lights(true, gentle());
    const next = place(pose, cover);
    const leaving = pose.at !== here.at;
    const old = path;
    const [hx, hy, hz] = old.heading(view.s);
    const pull = speed.s;
    const velocity = [hx * pull + driftSpeed.x, hy * pull + driftSpeed.y, hz * pull + driftSpeed.z];
    let way: Point[];
    if (leaving && gait !== 'cut') {
      const turnings = corners(here.at, pose.at);
      const full = new Path([stand(stops[here.at]), ...turnings, next.spot]);
      const on = full.find(feet);
      if (on !== null) way = [feet, ...full.after(on + 0.2)];
      else if (between && left() > 0.5) way = [feet, ...old.after(view.s).slice(0, -2), ...turnings, next.spot];
      else way = [feet, ...turnings, next.spot];
    } else way = gait === 'cut' ? [next.spot] : [feet, next.spot];
    path = new Path(way);
    between = leaving && gait !== 'cut';
    // Whatever speed the new path can use carries on along it, and the rest dies away
    const [dx, dy, dz] = path.heading(0);
    const along = Math.max(0, velocity[0] * dx + velocity[1] * dy + velocity[2] * dz);
    view.s = goal.s = 0;
    speed.s = goalSpeed.s = along;
    Object.assign(driftSpeed, { x: velocity[0] - dx * along, y: velocity[1] - dy * along, z: velocity[2] - dz * along });
    drift.x = drift.y = drift.z = 0;
    settleLift(next.lift);
    to = { ...next.now, s: path.length, yaw: nearest(next.now.yaw, view.yaw) };
    const only = stops[here.at].views.find((v) => v.way?.to === pose.at)?.way;
    lookAhead = gait === 'back' || !between ? 0 : only?.early ? 5 : 2.6;
    if (gait === 'back') lookAhead = 0;
    seen = [...new Set([...SEES[pose.at], ...(gait === 'cut' ? [] : [...SEES[here.at], ...between ? SEES.trophies : []])])];
    if (leaving) {
      view.marks = goal.marks = 0;
      dust.goTo(pose.at);
    }
    here = pose;
    for (const [id, { game }] of games) {
      const p = pictures.get(id);
      if (p && id !== pose.piece) p.o.material = p.still;
      else if (p && game) p.o.material = games.get(id)!.paint;
    }
    canvas.style.touchAction = pose.piece && games.get(pose.piece)?.game.drags ? 'none' : '';
    pointWays(pose.at);
    ball.thirds.forEach((t) => (t.userData.pick = pose.at === 'garden' ? t.userData.aim : ''));
    show(seen);
    turning = pace.yaw;
    if (gait === 'cut') jump();
    arrived?.();
    return new Promise<void>((done) => {
      arrived = () => {
        seen = SEES[here.at];
        parted = false;
        if (here.at !== 'degrees') gloom.lights(false);
        show(seen);
        done();
      };
      stir();
    });
  };
  const jump = () => {
    Object.assign(view, to);
    Object.assign(goal, to);
    Object.assign(speed, still());
    Object.assign(goalSpeed, still());
    for (const k of ['x', 'y', 'z'] as const) drift[k] = driftSpeed[k] = 0;
    feet = path.at(path.length);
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
    const next = place(here, cover);
    const yaw = here.piece ? nearest(next.now.yaw, view.yaw) : to.yaw;
    pointWays(here.at);
    if (between) Object.assign(to, { ...next.now, s: to.s, yaw });
    else {
      path = new Path([next.spot]);
      to = { ...next.now, s: 0, yaw };
      lift = liftTo = next.lift;
      jump();
    }
    wake();
  };

  /* ── Pictures that move ── */

  const endFilm = (piece: string) => {
    const i = playing.findIndex((p) => p.piece === piece);
    if (i < 0) return;
    playing[i].film.stop();
    playing.splice(i, 1);
    const p = pictures.get(piece);
    if (p) p.o.material = p.still;
  };
  const animate = async (piece: string) => {
    const work = stops[here.at].pieces.find((p) => p.id === piece)?.exhibit;
    if (work?.kind !== 'picture' || !work.moves || playing.some((p) => p.piece === piece)) return;
    try {
      const film = await bringToLife(work.moves, work.src, kit);
      const p = pictures.get(piece);
      if (gone || !p || here.piece !== piece) return film.stop();
      p.o.material = over(film.texture);
      playing.push({ piece, film });
      wake();
    } catch {
      // The still is the picture
    }
  };

  const starting = new Set<string>();
  /** Starts the game on a picture, or carries on with it */
  const begin = async (piece: string) => {
    const work = stops[here.at].pieces.find((p) => p.id === piece)?.exhibit;
    if (work?.kind !== 'picture' || !work.plays || games.has(piece) || starting.has(piece)) return;
    starting.add(piece);
    try {
      const game = await startGame(work.plays, kit, (s) => onGame(piece, s), onHear, gentle());
      const p = pictures.get(piece);
      if (gone || !p || games.has(piece)) return;
      games.set(piece, { game, paint: over(game.texture) });
      if (here.piece !== piece) return;
      p.o.material = games.get(piece)!.paint;
      canvas.style.touchAction = game.drags ? 'none' : '';
      wake();
    } catch {
      if (!gone) onGame(piece, null);
    } finally {
      starting.delete(piece);
    }
  };

  /* ── Pointer: drag to look round, click to choose ── */

  const ray = new THREE.Raycaster();
  const pickAt = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const shown = (o: THREE.Object3D | null): boolean => !o || (o.visible && shown(o.parent));
    const hits = ray.intersectObjects(scene.children, true).filter((h) => {
      const m = (h.object as THREE.Mesh).material as THREE.Material;
      return (m.visible || targets.includes(h.object) || targets.includes(h.object.parent!)) && shown(h.object);
    });
    for (let o: THREE.Object3D | null = hits[0]?.object ?? null; o; o = o.parent) {
      const what = o.userData.pick as string | undefined;
      if (!what) continue;
      if (!what.startsWith('door:')) return what;
      // A doorway leads to whichever side you are not on
      const [, a, b] = what.split(':');
      return `go:${here.at === a || (a === 'hall' && here.at === 'front') ? (here.at === 'front' ? 'hall' : b) : a}`;
    }
    return null;
  };
  /** `flick` is how fast the view was being pulled round, in radians a second */
  let drag: { x: number; y: number; yaw: number; pitch: number; at: number; flick: number; moved: boolean } | null = null;
  let hover: PointerEvent | null = null;
  const free = () => here.at !== 'front' && !here.piece;
  /** The board or the game you are standing at, and where on it the pointer is */
  const handsAt = (e: PointerEvent, anywhere = false): { hands: Hands; u: number; v: number } | null => {
    const game = here.piece ? games.get(here.piece) : undefined;
    const o = here.piece === 'chess' ? chess?.surface : game && pictures.get(here.piece!)?.o;
    const hands = here.piece === 'chess' ? chess?.hands : game?.game.hands;
    if (!o || !hands) return null;
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera);
    const local = ray.ray.clone().applyMatrix4(o.matrixWorld.clone().invert());
    const far = -local.origin.z / local.direction.z;
    if (!(far > 0)) return null;
    const at = local.at(far, new THREE.Vector3());
    const { width, height } = (o.geometry as THREE.PlaneGeometry).parameters;
    const [u, v] = [at.x / width + 0.5, 0.5 - at.y / height];
    return anywhere || (u >= 0 && u <= 1 && v >= 0 && v <= 1) ? { hands, u, v } : null;
  };
  let grip: Hands | null = null;
  const down = (e: PointerEvent) => {
    if (e.button) return;
    stir();
    const touch = left() < 0.05 ? handsAt(e) : null;
    if (touch?.hands.down(touch.u, touch.v)) {
      grip = touch.hands;
      canvas.setPointerCapture(e.pointerId);
      return;
    }
    drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, at: e.timeStamp, flick: 0, moved: false };
  };
  const move = (e: PointerEvent) => {
    if (grip) {
      const at = handsAt(e, true);
      if (at) grip.move?.(at.u, at.v);
      return stir();
    }
    if (!drag) {
      if (e.pointerType !== 'mouse') return;
      hover = e;
      return stir();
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
    if (grip) {
      grip.up?.(0, 0);
      grip = null;
      return stir();
    }
    if (drag?.moved) release(e);
    else if (drag && left() < 0.5) {
      const what = pickAt(e);
      if (what) onPick(what);
    }
    drag = null;
  };
  const cancel = (e: PointerEvent) => {
    if (grip) return up(e);
    release(e);
    drag = null;
  };
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', cancel);
  /** Waits until someone is looking, because a hidden page may not be given the memory */
  const lost = (e: Event) => {
    e.preventDefault();
    gone = true;
    cancelAnimationFrame(frame);
    const again = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', again);
      onLost();
    };
    document.addEventListener('visibilitychange', again);
    again();
  };
  canvas.addEventListener('webglcontextlost', lost);
  const watch = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting;
    if (onScreen) wake();
  });
  watch.observe(canvas);

  /** Draws the whole building once, so nothing is new on the way */
  const warm = () => {
    const culled: THREE.Object3D[] = [];
    scene.traverse((o) => {
      if (o.frustumCulled) culled.push(o);
      o.frustumCulled = false;
    });
    fit();
    show(sets.keys(), true);
    paint(true);
    culled.forEach((o) => (o.frustumCulled = true));
    show(seen);
  };
  const hangIn = (names: string[]) => Object.values(stops).forEach((s) => names.includes(setOf(s.id)) && s.pieces.forEach((p) => hang(p, s)));
  ball.thirds.forEach((t) => (t.userData.aim = t.userData.pick));
  hangIn(FIRST);
  seen = SEES.front;
  warm();
  // Someone saving data decides first
  if (!(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) setTimeout(enter, 2000);
  const rest = later.then(() => (gone ? [] : Promise.all(SECOND.map(fetchSet)))).then((more) => {
    if (gone) return more.forEach((m) => (m.lit.dispose(), m.under.dispose()));
    more.forEach(build);
    hangIn(SECOND);
    if (!between) warm();
    wake();
    prepare();
  });
  rest.catch(() => {});

  return {
    go,
    /** Nearly there, so a held arrow can carry on without breaking step */
    near: () => left() < 5 && Math.abs(to.yaw - view.yaw) < 0.5,
    resize,
    /** The view after a drag, kept without moving */
    settle: (yaw: number) => (here = { ...here, yaw }),
    /** The far rooms failed to load if this rejects */
    rest,
    animate,
    begin,
    act: (piece: string, what: string, n?: number) => (games.get(piece)?.game.act(what, n), stir()),
    /** The table in Two degrees: undefined until its room is there */
    chess: () => {
      stir();
      return chess;
    },
    poke: (which: number) => (wizard.poke(which, gentle()), stir()),
    flip: (card: number, first: boolean) => (gloom.flip(card, first, gentle()), stir()),
    live: (on: boolean) => {
      alive = on;
      stir();
    },
    /** The glass case: how far you are with its numbers, and opening it */
    showcase: {
      numbers: (got: string[]) => (showcase?.numbers(got), wake()),
      open: (quick: boolean) => (showcase?.open(quick), stir()),
    },
    ball: {
      gold: (on: boolean) => (ball.gold(on), wake()),
      rest: (id: string) => (ball.rest(id), wake()),
      drop: () => (wake(), ball.drop()),
      kick: (from: string, next: string, piece: string | undefined, hit: () => void) => {
        const done = ball.kick(from, next, piece ? stops[from].pieces.find((p) => p.id === piece) : undefined, hit);
        stir();
        return done;
      },
      shoot: (side: Side, quick: boolean) => {
        const done = ball.shoot(side, quick);
        stir();
        return done;
      },
      play: (on: boolean, kicks: number) => (ball.play(on, kicks), stir()),
      colour: (n: number) => (ball.colour(n), wake()),
    },
    dispose: () => {
      gone = true;
      cancelAnimationFrame(frame);
      watch.disconnect();
      playing.forEach((p) => p.film.stop());
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', cancel);
      canvas.removeEventListener('webglcontextlost', lost);
      trash.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}

export type MuseumScene = Awaited<ReturnType<typeof createScene>>;
