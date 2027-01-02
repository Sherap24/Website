import * as THREE from 'three';
import { INK, type Kit } from './kit';
import { TABLE, UP } from './plan';
import { PUZZLES } from './puzzles';

/** What the panel beside the board needs to know: see Chess.tsx */
export type Match = { puzzle: number; /** 0 and 1: White to make that move. 2: mate. */ step: 0 | 1 | 2; picked: string | null; says: string; busy: boolean };
/** Something on a wall or a table that takes a pointer, in shares of its width and height from the top left */
export type Hands = { down: (u: number, v: number) => boolean; move?: (u: number, v: number) => void; up?: (u: number, v: number) => void };

const S = TABLE.board / 8.7;
const FILES = 'abcdefgh';
/** Where a square is, from the middle of the board, with White nearest to you */
const spot = (sq: string): [number, number] => [(FILES.indexOf(sq[0]) - 3.5) * S, (4.5 - Number(sq[1])) * S];

/* ── Six shapes, turned on a lathe, in squares ── */

const SHAPES: Record<string, [r: number, y: number][]> = {
  p: [[0.3, 0], [0.31, 0.08], [0.22, 0.14], [0.13, 0.3], [0.11, 0.52], [0.2, 0.56], [0.12, 0.6], [0.17, 0.7], [0.185, 0.8], [0.15, 0.91], [0, 0.97]],
  r: [[0.34, 0], [0.35, 0.1], [0.25, 0.17], [0.19, 0.3], [0.18, 0.72], [0.27, 0.8], [0.27, 1.02], [0.18, 1.02], [0.18, 0.92], [0, 0.92]],
  b: [[0.34, 0], [0.35, 0.1], [0.24, 0.17], [0.14, 0.36], [0.12, 0.8], [0.23, 0.85], [0.13, 0.9], [0.19, 1.04], [0.18, 1.16], [0.09, 1.32], [0.05, 1.36], [0.06, 1.42], [0, 1.46]],
  q: [[0.37, 0], [0.38, 0.11], [0.27, 0.19], [0.16, 0.42], [0.13, 1.02], [0.26, 1.08], [0.15, 1.13], [0.19, 1.28], [0.28, 1.5], [0.2, 1.46], [0.12, 1.52], [0.08, 1.55], [0.09, 1.63], [0, 1.69]],
  k: [[0.37, 0], [0.38, 0.11], [0.27, 0.19], [0.17, 0.42], [0.14, 1.1], [0.27, 1.16], [0.16, 1.21], [0.2, 1.36], [0.25, 1.56], [0.12, 1.64], [0, 1.66]],
  n: [[0.34, 0], [0.35, 0.1], [0.25, 0.18], [0.22, 0.28], [0, 0.3]],
};
const HORSE: [number, number][] = [[-0.2, 0.26], [-0.25, 0.55], [-0.2, 0.9], [-0.05, 1.12], [0.02, 1.27], [0.09, 1.13], [0.2, 1.02], [0.36, 0.78], [0.35, 0.67], [0.27, 0.64], [0.14, 0.72], [0.08, 0.68], [0.19, 0.46], [0.22, 0.26]];
const round = (points: [number, number][], scale: number) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r * scale, y * scale)), 28);
const box = (w: number, h: number, d: number, y: number, scale: number) => new THREE.BoxGeometry(w * scale, h * scale, d * scale).translate(0, y * scale, 0);
export const shapeOf = (kind: string, scale: number) => {
  const parts: THREE.BufferGeometry[] = [round(SHAPES[kind], scale)];
  if (kind === 'n') {
    const s = new THREE.Shape(HORSE.map(([x, y]) => new THREE.Vector2(x * scale, y * scale)));
    parts.push(new THREE.ExtrudeGeometry(s, { depth: 0.16 * scale, bevelEnabled: true, bevelSize: 0.05 * scale, bevelThickness: 0.06 * scale, bevelSegments: 3 }).translate(0, 0, -0.08 * scale).rotateY(Math.PI / 2.6));
  }
  if (kind === 'k') parts.push(box(0.07, 0.3, 0.07, 1.78, scale), box(0.22, 0.07, 0.07, 1.8, scale));
  if (kind === 'q') for (let i = 0; i < 8; i++) parts.push(new THREE.SphereGeometry(0.045 * scale, 8, 6).translate(Math.cos((i * Math.PI) / 4) * 0.265 * scale, 1.52 * scale, Math.sin((i * Math.PI) / 4) * 0.265 * scale));
  return parts;
};

const SKIN = {
  vertexShader: 'varying vec3 n; varying vec3 look; void main() { vec4 p = modelMatrix * vec4(position, 1.0); n = mat3(modelMatrix) * normal; look = cameraPosition - p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: /* glsl */ `
    uniform vec3 lamps[4];
    uniform int lamp;
    uniform vec3 tone;
    uniform float polish;
    uniform float glow;
    varying vec3 n;
    varying vec3 look;
    void main() {
      vec3 d = normalize(n);
      vec3 v = normalize(look);
      vec3 from = normalize(vec3(-0.3, 0.9, 0.45));
      vec3 light = (lamp == 2 ? lamps[2] : lamps[3]) * 0.42;
      float face = max(0.0, dot(d, from));
      float shine = pow(max(0.0, dot(d, normalize(from + v))), 36.0);
      float rim = pow(1.0 - max(0.0, dot(d, v)), 3.0);
      vec3 color = light * (tone * (0.26 + 0.85 * face) + polish * shine) + rim * (lamps[0] * 0.07 + lamps[1] * 0.05) + tone * glow;
      gl_FragColor = vec4(1.0 - exp(-1.5 * color), 1.0);
      #include <colorspace_fragment>
    }`,
};

export function createChess(
  kit: Kit,
  g: THREE.Object3D,
  lamps: THREE.Color[],
  dim: (m: THREE.MeshBasicMaterial, lamp: number) => void,
  tell: (m: Match) => void,
  hear: (what: 'knock' | 'vanish' | 'mate' | 'nope') => void,
) {
  const { keep, draw, flat, mesh, plane, plain } = kit;
  const skin = (tone: string, lamp: number, polish: number, glow = 0) =>
    keep(new THREE.ShaderMaterial({ ...SKIN, side: THREE.DoubleSide, uniforms: { lamps: { value: lamps }, lamp: { value: lamp }, tone: { value: new THREE.Color(tone) }, polish: { value: polish }, glow: { value: glow } } }));
  const ivory = skin('#f4dfb6', 2, 0.35);
  const ebony = skin('#3a2c46', 2, 0.55);
  const gold = skin('#f0a92c', 2, 0.9, 0.05);
  const pewter = skin('#8d83a3', 3, 0.5);
  const gilded = skin('#f0a92c', 3, 1, 0.1);

  const [tx, ty, tz] = TABLE.at;
  const table = new THREE.Group();
  table.position.set(tx, ty, tz);
  g.add(table);
  const HIGH = 0.03;

  /* ── The board ── */

  const top = draw(1024, 1024, (c) => {
    c.fillStyle = '#5a2d1c';
    c.fillRect(0, 0, 1024, 1024);
    const s = 1024 / 8.7;
    const o = 0.35 * s;
    for (let r = 0; r < 8; r++)
      for (let f = 0; f < 8; f++) {
        c.fillStyle = (r + f) % 2 ? '#5f8f4e' : '#f1ead2';
        c.fillRect(o + f * s, o + r * s, s + 0.5, s + 0.5);
      }
    c.fillStyle = '#f5d9a8';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    plain(c, 30, 700);
    for (let i = 0; i < 8; i++) {
      c.fillText(FILES[i], o + (i + 0.5) * s, 1024 - o / 2);
      c.fillText(String(8 - i), o / 2, o + (i + 0.5) * s);
    }
  });
  const face = flat('#fff', top);
  const edge = flat('#4a2416');
  dim(face, 2);
  dim(edge, 2);
  mesh(table, new THREE.BoxGeometry(TABLE.board, HIGH, TABLE.board), edge, 0, HIGH / 2, 0);
  const surface = mesh(table, plane(TABLE.board, TABLE.board), face, 0, HIGH + 0.001, 0);
  surface.rotation.x = -Math.PI / 2;

  const mark = (color: string, geo: THREE.BufferGeometry, opacity: number) => {
    const o = mesh(table, geo, flat(color, undefined, { transparent: true, opacity, depthWrite: false }), 0, HIGH + 0.003, 0);
    o.rotation.x = -Math.PI / 2;
    o.visible = false;
    o.raycast = () => {};
    return o;
  };
  const chosen = mark(INK.orange, plane(S, S), 0.75);
  const came = [0, 1].map(() => mark('#ffd54a', plane(S, S), 0.45));
  const dots = Array.from({ length: 28 }, () => mark(INK.pine, new THREE.CircleGeometry(S * 0.17, 20), 0.75));
  const put = (o: THREE.Object3D, sq: string) => {
    const [x, z] = spot(sq);
    o.position.x = x;
    o.position.z = z;
    o.visible = true;
  };

  /* ── The men ── */

  const shapes = Object.fromEntries(Object.keys(SHAPES).map((k) => [k, shapeOf(k, S).map(keep)]));
  const stand = (kind: string, m: THREE.Material, scale = 1, into: THREE.Object3D = table) => {
    const o = new THREE.Group();
    for (const geo of shapes[kind]) {
      const part = new THREE.Mesh(geo, m);
      part.raycast = () => {};
      o.add(part);
    }
    o.scale.setScalar(scale);
    into.add(o);
    return o;
  };
  type Man = { o: THREE.Group; kind: string; white: boolean };
  let men = new Map<string, Man>();

  /* ── What happens over time: a list of small moves, each with its start and its length ── */

  type Act = { from: number; long: number; run: (t: number) => void; begun?: () => void };
  let acts: Act[] = [];
  let clock = 0;
  const then = (after: number, long: number, run: (t: number) => void, begun?: () => void) => acts.push({ from: clock + after, long, run, begun });
  const ease = (t: number) => t * t * (3 - 2 * t);
  const slide = (man: Man, from: string, to: string, after: number, long = 0.55) => {
    const [ax, az] = spot(from);
    const [bx, bz] = spot(to);
    then(after, long, (t) => {
      const k = ease(t);
      man.o.position.set(ax + (bx - ax) * k, HIGH + Math.sin(Math.PI * k) * (man.kind === 'n' ? 0.16 : 0.05), az + (bz - az) * k);
      if (t === 1) hear('knock');
    });
  };

  /* ── A burst of sparks ── */

  const SPARKS = 70;
  const spark = (() => {
    const geo = keep(new THREE.BufferGeometry());
    geo.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: SPARKS * 3 }, (_, i) => ((i * 0.618034 + (i % 3) * 0.31) % 1) * 2 - 1), 3));
    const m = keep(
      new THREE.ShaderMaterial({
        uniforms: { t: { value: 1 }, tone: { value: new THREE.Color('#ffc65c') } },
        vertexShader: 'uniform float t; varying float a; void main() { vec3 p = normalize(position) * (0.1 + 0.34 * length(position)) * (1.0 - pow(1.0 - t, 3.0)); p.y += 0.1 * t - 0.25 * t * t; a = 1.0 - t; vec4 v = modelViewMatrix * vec4(p, 1.0); gl_PointSize = 26.0 * (0.4 + fract(position.x * 7.0)) / max(0.5, -v.z); gl_Position = projectionMatrix * v; }',
        fragmentShader: 'uniform vec3 tone; varying float a; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(tone * a * smoothstep(0.5, 0.05, d), 1.0); }',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const o = new THREE.Points(geo, m);
    o.visible = false;
    o.frustumCulled = false;
    o.raycast = () => {};
    table.add(o);
    return (after: number, at: () => THREE.Vector3) =>
      then(after, 0.9, (t) => {
        m.uniforms.t.value = t;
        o.visible = t < 1;
      }, () => o.position.copy(at()));
  })();

  /* ── The hat, the trophies and the statue ── */

  const HAT = new THREE.Vector3(0.8, 0.2, -0.1);
  const out = stand('q', gold, 1.15);
  out.position.copy(HAT);
  out.visible = false;
  const won = [0, 1, 2].map((i) => {
    const ring = mesh(table, new THREE.RingGeometry(0.036, 0.046, 32), flat('#e7b85a', undefined, { side: THREE.DoubleSide }), -0.78, 0.004, (i - 1) * 0.2);
    ring.rotation.x = -Math.PI / 2;
    dim(ring.material as THREE.MeshBasicMaterial, 2);
    const q = stand('q', gold, 0.95);
    q.position.set(-0.78, 0, (i - 1) * 0.2);
    q.visible = false;
    return q;
  });
  const statue = new THREE.Group();
  statue.position.set(2.05, UP + 0.5, -26.1);
  g.add(statue);
  const royal = shapeOf('q', 0.74).map((geo) => mesh(statue, geo, pewter));

  /* ── The game ── */

  let now: Match = { puzzle: 0, step: 0, picked: null, says: '', busy: false };
  let quick = false;
  const say = (change: Partial<Match>) => {
    now = { ...now, ...change };
    tell(now);
  };
  const pick = (sq: string | null) => {
    chosen.visible = false;
    dots.forEach((d) => (d.visible = false));
    if (sq) {
      put(chosen, sq);
      moves().filter((m) => m.uci.startsWith(sq)).forEach((m, i) => dots[i] && put(dots[i], m.uci.slice(2)));
    }
    if (sq !== now.picked) say({ picked: sq });
  };
  const moves = () => (now.step > 1 ? [] : PUZZLES[now.puzzle].legal[now.step as 0 | 1].split(' ').map((m) => ({ san: m.slice(0, m.lastIndexOf(':')), uci: m.slice(m.lastIndexOf(':') + 1) })));
  const setUp = (puzzle: number) => {
    acts = [];
    men.forEach((m) => table.remove(m.o));
    men = new Map();
    for (const word of PUZZLES[puzzle].men.split(' ')) {
      const white = word[0] !== word[0].toLowerCase();
      const kind = word[0].toLowerCase();
      const o = stand(kind, white ? ivory : ebony);
      if (kind === 'n' && !white) o.rotation.y = Math.PI;
      const [x, z] = spot(word.slice(1));
      o.position.set(x, HIGH, z);
      men.set(word.slice(1), { o, kind, white });
    }
    out.visible = false;
    came.forEach((c) => (c.visible = false));
    now = { puzzle, step: 0, picked: null, says: 'White to move. Mate in two.', busy: false };
    pick(null);
    tell(now);
  };
  /** Carries a move out on the board, and returns how long it takes */
  const play = (uci: string, after: number) => {
    const [from, to] = [uci.slice(0, 2), uci.slice(2, 4)];
    const man = men.get(from)!;
    const taken = men.get(to);
    men.delete(from);
    men.set(to, man);
    slide(man, from, to, after);
    then(after, 0.01, () => {}, () => came.forEach((c, i) => put(c, i ? to : from)));
    if (taken) {
      const queen = taken.kind === 'q';
      then(after + 0.38, 0.3, (t) => {
        taken.o.scale.setScalar(Math.max(0.001, 1 - t));
        if (t === 1) taken.o.visible = false;
      });
      if (queen) {
        spark(after + 0.4, () => taken.o.position.clone().setY(0.12));
        then(after + 0.4, 0.01, () => {}, () => hear('vanish'));
      }
    }
    return 0.6;
  };
  const attempt = (uci: string): void => {
    const move = moves().find((m) => m.uci === uci);
    if (!move || now.busy) return;
    const { line, says } = PUZZLES[now.puzzle];
    const right = line[now.step * 2];
    pick(null);
    if (uci !== right) {
      const man = men.get(uci.slice(0, 2))!;
      const there = men.get(uci.slice(2, 4));
      slide(man, uci.slice(0, 2), uci.slice(2, 4), 0, 0.35);
      if (there) then(0.2, 0.01, () => {}, () => (there.o.visible = false));
      slide(man, uci.slice(2, 4), uci.slice(0, 2), 0.75, 0.35);
      then(0.75, 0.01, () => {}, () => {
        hear('nope');
        if (there) there.o.visible = true;
      });
      say({ busy: true });
      then(1.12, 0.01, () => {}, () => say({ busy: false, says: now.step ? `${move.san} is legal, but the king gets away.` : `${move.san} is legal, but it isn't mate in two. Think of something rude to do with your queen.` }));
    } else if (now.step === 0) {
      let t = play(uci, 0);
      say({ busy: true, says: `${says[0]}! Black has only one answer.` });
      t += play(line[1], t + 0.5) + 0.5;
      then(t + 0.1, 0.01, () => {}, () => say({ busy: false, step: 1, says: `${says[1]}, and your queen is gone. Now finish it.` }));
    } else {
      const t = play(uci, 0);
      say({ busy: true });
      const king = [...men.values()].find((m) => m.kind === 'k' && !m.white)!;
      then(t, 0.6, (k) => (king.o.rotation.z = -1.35 * ease(k) * ease(k)));
      const puzzle = now.puzzle;
      then(t + 0.5, 0.9, (k) => (out.position.y = HAT.y - 0.14 + 0.24 * ease(k)), () => {
        out.visible = true;
        hear('mate');
      });
      spark(t + 0.6, () => HAT.clone().add(new THREE.Vector3(0, 0.18, 0)));
      then(t + 0.55, 0.01, () => {}, () => {
        won[puzzle].visible = true;
        say({ busy: false, step: 2, says: `${says[2]} Checkmate. And there is your queen.` });
      });
    }
    if (quick) tick(9);
  };
  function tick(dt: number) {
    clock += dt;
    if (acts.length) {
      // An act may add more acts, or clear them all
      for (const a of [...acts].sort((x, y) => x.from - y.from)) {
        if (!acts.includes(a) || clock < a.from) continue;
        a.begun?.();
        a.begun = undefined;
        const t = Math.min(1, (clock - a.from) / a.long);
        a.run(t);
        if (t === 1) acts = acts.filter((x) => x !== a);
      }
    }
    return acts.length > 0;
  }
  setUp(0);

  const hands: Hands = {
    down: (u, v) => {
      if (now.busy || now.step > 1) return false;
      const [f, r] = [Math.floor(u * 8.7 - 0.35), 7 - Math.floor(v * 8.7 - 0.35)];
      if (f < 0 || f > 7 || r < 0 || r > 7) return pick(null), true;
      const sq = `${FILES[f]}${r + 1}`;
      if (now.picked && moves().some((m) => m.uci === now.picked + sq)) return attempt(now.picked + sq), true;
      pick(men.get(sq)?.white && sq !== now.picked ? sq : null);
      return true;
    },
  };

  return {
    surface,
    hands,
    tick,
    quick: (on: boolean) => (quick = on),
    now: () => now,
    setUp,
    /** A move in words: Qg8, Qg8+, c4g8 or c4-g8 */
    type: (words: string) => {
      const plainly = (s: string) => s.replace(/[x+#=!?\-\s]/g, '').toLowerCase();
      const want = plainly(words);
      const all = moves();
      const move = all.find((m) => m.uci === want) ?? all.find((m) => plainly(m.san) === want);
      if (move) attempt(move.uci);
      else if (!now.busy) say({ says: `White can't play "${words.trim().slice(0, 12)}" here. Try something like Qe8 or e3e8.` });
      return Boolean(move);
    },
    show: () => now.step < 2 && attempt(PUZZLES[now.puzzle].line[now.step * 2]),
    /** Puzzles solved on an earlier visit */
    trophies: (solved: string[]) => {
      PUZZLES.forEach((p, i) => (won[i].visible = solved.includes(p.id)));
      for (const o of royal) o.material = solved.length === PUZZLES.length ? gilded : pewter;
    },
  };
}
export type Chess = ReturnType<typeof createChess>;
