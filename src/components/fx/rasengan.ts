/**
 * The Rasengan, drawn with WebGL on one full-window canvas: it gathers while held, flies to its target and
 * explodes. Positions are CSS pixels from the top left of the window. Nothing runs while it is idle.
 */

export type Point = { x: number; y: number };
export type Blast = Point & { power: number };

/** Sent on window when one goes off, so the page can react to it. */
export const BLAST_EVENT = 'rasengan-blast';

/** How long to hold before it is worth throwing, and when it stops growing. */
export const READY_MS = 850;
const FULL_MS = 2600;
const FLIGHT_MS = 430;
const FIZZLE_MS = 260;
const BLAST_MS = 1900;
const SPARKS = 180;

const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;       // window, CSS px
uniform float density;   // canvas px per CSS px
uniform float time;
uniform vec2 orb;        // centre
uniform float radius;
uniform float energy;    // 0 forming, 1 ready, up to 1.5
uniform vec2 tail;       // from the orb back along its flight
uniform float dim;
uniform vec2 dimAt;
uniform float blast;     // seconds since impact, below 0 before it
uniform vec2 blastAt;
uniform float reach;

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
float ridge(float n, float sharp) { return pow(1.0 - abs(2.0 * n - 1.0), sharp); }
mat3 spin(vec3 a, float t) {
  float s = sin(t), c = cos(t), k = 1.0 - c;
  return mat3(
    a.x * a.x * k + c, a.x * a.y * k + a.z * s, a.x * a.z * k - a.y * s,
    a.x * a.y * k - a.z * s, a.y * a.y * k + c, a.y * a.z * k + a.x * s,
    a.x * a.z * k + a.y * s, a.y * a.z * k - a.x * s, a.z * a.z * k + c);
}

// Colours are premultiplied, so light can be laid over what is already there
void over(inout vec4 base, vec3 colour, float alpha) {
  alpha = clamp(alpha, 0.0, 1.0);
  base = vec4(colour * alpha, alpha) + base * (1.0 - alpha);
}

// Threads of chakra wound round the sphere on three tilted axes
float threads(vec3 n) {
  float sum = 0.0;
  vec3 a = spin(normalize(vec3(0.35, 1.0, 0.2)), time * 9.0) * n;
  vec3 b = spin(normalize(vec3(1.0, -0.45, 0.3)), time * -7.0) * n;
  vec3 c = spin(normalize(vec3(-0.6, 0.5, 1.0)), time * 11.0) * n;
  float wa = noise(a * 2.3 + time), wb = noise(b * 2.1 - time);
  sum += ridge(noise(vec3(a.x * 1.4, dot(a, normalize(vec3(0.35, 1.0, 0.2))) * 7.5 + wa * 1.8, a.z * 1.4)), 5.0);
  sum += ridge(noise(vec3(b.x * 1.4, dot(b, normalize(vec3(1.0, -0.45, 0.3))) * 7.0 + wb * 1.8, b.z * 1.4) + 7.0), 6.0) * 0.8;
  sum += ridge(noise(vec3(c.x * 1.6, dot(c, normalize(vec3(-0.6, 0.5, 1.0))) * 9.0 + wa * 1.5, c.z * 1.6) + 19.0), 8.0) * 0.7;
  return sum;
}

void drawOrb(inout vec4 px, vec2 at) {
  vec2 p = (at - orb) / radius;

  // The streak it leaves in flight
  float len = length(tail) / radius;
  if (len > 0.05) {
    vec2 back = normalize(tail);
    float along = clamp(dot(p, back), 0.0, len);
    float side = length(p - back * along);
    float left = 1.0 - along / len;
    float rough = noise(vec3(along * 1.6 - time * 26.0, dot(p, vec2(-back.y, back.x)) * 5.0, 3.0));
    float streak = smoothstep(0.95 * left + 0.05, 0.0, side) * left * (0.45 + 0.75 * rough);
    over(px, mix(vec3(0.15, 0.5, 1.0), vec3(0.85, 0.97, 1.0), streak), streak);
  }

  float r = length(p);
  if (r > 3.4) return;

  float glow = exp(-max(r - 0.85, 0.0) * 2.3) * smoothstep(3.4, 1.6, r);
  over(px, vec3(0.16, 0.52, 1.0), glow * 0.62 * min(energy + 0.2, 1.2));

  // Wind torn off the surface
  if (r > 0.75 && r < 2.3) {
    float a = atan(p.y, p.x) + 2.4 * log(r) - time * 9.0;
    float w = noise(vec3(vec2(cos(a), sin(a)) * 2.4, r * 4.5 - time * 3.0));
    float wisp = ridge(w, 7.0) * smoothstep(1.35 + 0.6 * energy, 1.0, r) * smoothstep(0.8, 1.0, r);
    over(px, vec3(0.82, 0.95, 1.0), wisp * 0.9 * energy);
  }

  if (r < 1.0) {
    float z = sqrt(1.0 - r * r);
    float front = threads(vec3(p, z));
    float behind = threads(vec3(p, -z) * 0.96);
    float core = exp(-r * r * (6.5 - 1.5 * energy));
    float rim = pow(1.0 - z, 2.2);
    vec3 c = mix(vec3(0.03, 0.26, 0.86), vec3(0.16, 0.62, 1.0), 0.25 + 0.75 * z);
    c = mix(c, vec3(0.45, 0.85, 1.0), clamp(behind * 0.4, 0.0, 1.0));
    c = mix(c, vec3(0.94, 0.99, 1.0), clamp(front * 0.75, 0.0, 1.0));
    c += vec3(0.5, 0.85, 1.0) * rim * 0.75;
    c = mix(c, vec3(1.0), clamp(core * 1.35, 0.0, 1.0));
    over(px, min(c, 1.0), 0.96 * smoothstep(1.0, 0.97, r));
  }
}

void drawBlast(inout vec4 px, vec2 at) {
  vec2 q = (at - blastAt) / reach;
  float r = length(q);
  float a = atan(q.y, q.x);
  float t = blast;

  // Fireball: a wound-up cloud that opens out and is eaten away
  float ball = 0.12 + 0.88 * (1.0 - exp(-t * 6.5));
  if (r < ball * 1.4) {
    float s = r / ball;
    float turn = a + 3.6 * s - t * 3.0;
    vec3 dir = vec3(vec2(cos(turn), sin(turn)) * (1.2 + s), s * 2.6 - t * 3.5);
    float n = noise(dir * 1.7) * 0.55 + noise(dir * 3.9 + 5.0) * 0.3 + noise(dir * 8.5 + 9.0) * 0.15;
    float body = smoothstep(1.05, 0.6, s + (n - 0.5) * 1.1);
    float gone = t * 1.05 + 0.12 * (1.0 - s);
    float left = body * smoothstep(gone, gone + 0.22, n + 0.12);
    float heat = clamp((n - gone) * 2.4 + (1.0 - s) * 0.5, 0.0, 1.0);
    vec3 c = mix(vec3(0.05, 0.25, 0.85), vec3(0.3, 0.76, 1.0), smoothstep(0.0, 0.5, heat));
    c = mix(c, vec3(0.97, 1.0, 1.0), smoothstep(0.45, 0.95, heat));
    over(px, c, left * 0.95);
  }

  // Rays, only at the start
  float ray = pow(noise(vec3(vec2(cos(a), sin(a)) * 7.0, 2.0)), 3.0) * 2.6;
  over(px, vec3(0.85, 0.96, 1.0), ray * exp(-t * 7.0) * smoothstep(1.9, 0.1, r));

  // Shock waves
  float front = (1.0 - exp(-t * 3.4)) * 2.1;
  float wide = 0.022 + 0.06 * t;
  float d = (r - front) / wide;
  over(px, vec3(0.88, 0.98, 1.0), exp(-d * d) * exp(-t * 2.6));
  float inner = (r - front * 0.72) / (wide * 2.2);
  over(px, vec3(0.35, 0.75, 1.0), exp(-inner * inner) * 0.55 * exp(-t * 3.4));

  // One flash
  over(px, vec3(1.0), exp(-t * 15.0) * exp(-r * r * 1.6));
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y * density - gl_FragCoord.y) / density;
  vec4 px = vec4(0.0);
  float near = exp(-pow(length(at - dimAt) / (0.62 * max(size.x, size.y)), 2.0));
  over(px, vec3(0.02, 0.09, 0.14), dim * mix(0.55, 1.0, near));
  if (radius > 0.5) drawOrb(px, at);
  if (blast >= 0.0) drawBlast(px, at);
  gl_FragColor = px;
}`;

const SPARK_VERTEX = `
attribute vec2 corner;
attribute vec4 seed;
uniform vec2 size;
uniform float time;
uniform vec2 orb;
uniform float radius;
uniform float energy;
uniform float blast;
uniform vec2 blastAt;
uniform float reach;
varying float shine;
varying vec2 at;
varying float tint;
void main() {
  float a = seed.x * 6.2832;
  vec2 pos, dir;
  float len, wide;
  if (blast >= 0.0) {
    float speed = mix(0.35, 1.7, seed.y * seed.y);
    float slow = exp(-blast * 3.2);
    a += (1.0 - slow) * 0.7;
    dir = vec2(cos(a), sin(a));
    pos = blastAt + dir * reach * speed * (1.0 - slow) + vec2(0.0, 0.5 * reach * blast * blast * seed.w);
    len = 3.0 + reach * speed * slow * 0.16;
    wide = mix(1.5, 4.5, seed.w);
    shine = 1.0 - smoothstep(0.35 + seed.z * 0.7, 0.55 + seed.z * 1.1, blast);
  } else {
    // Drawn in along a spiral while it charges
    float p = fract(seed.z + time * mix(0.9, 1.7, seed.y));
    float out_ = mix(4.2, 0.9, p * p);
    a += p * 3.4;
    dir = normalize(vec2(-cos(a), -sin(a)) + 0.9 * vec2(-sin(a), cos(a)));
    pos = orb + vec2(cos(a), sin(a)) * out_ * radius;
    len = radius * mix(0.08, 0.34, p);
    wide = mix(1.0, 2.4, seed.w);
    shine = sin(3.1416 * p) * min(energy * 1.4, 1.0) * step(seed.w, 0.65);
  }
  at = corner;
  tint = seed.w;
  vec2 where = pos + dir * corner.x * len + vec2(-dir.y, dir.x) * corner.y * wide;
  gl_Position = vec4(where.x / size.x * 2.0 - 1.0, 1.0 - where.y / size.y * 2.0, 0.0, 1.0);
}`;

const SPARK_FRAGMENT = `
precision mediump float;
varying float shine;
varying vec2 at;
varying float tint;
void main() {
  float alpha = shine * (1.0 - at.y * at.y) * (1.0 - at.x * at.x);
  gl_FragColor = vec4(mix(vec3(0.5, 0.85, 1.0), vec3(1.0), step(0.4, tint)) * alpha, alpha);
}`;

const CORNERS = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];

function createPainter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) return null;

  const program = (vertex: string, fragment: string) => {
    const p = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const places = new Map<string, WebGLUniformLocation | null>();
    const set = (name: string, ...v: number[]) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name));
      if (v.length === 2) gl.uniform2f(places.get(name)!, v[0], v[1]);
      else gl.uniform1f(places.get(name)!, v[0]);
    };
    return { p, set };
  };

  const scene = program(VERTEX, FRAGMENT);
  const sparks = program(SPARK_VERTEX, SPARK_FRAGMENT);
  if (!scene || !sparks) return null;

  const buffer = (data: number[]) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    return b;
  };
  const quad = buffer(CORNERS);
  const sparkData = buffer(
    Array.from({ length: SPARKS }, () => {
      const seed = [Math.random(), Math.random(), Math.random(), Math.random()];
      return Array.from({ length: 6 }, (_, i) => [CORNERS[i * 2], CORNERS[i * 2 + 1], ...seed]).flat();
    }).flat(),
  );
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  return (look: Look) => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    // The blast fills the window and is soft anyway, so it is drawn with fewer pixels
    const most = look.blast >= 0 ? 0.9e6 : 2.6e6;
    const density = Math.min(window.devicePixelRatio, 2, Math.sqrt(most / (width * height)));
    const w = Math.round(width * density);
    const h = Math.round(height * density);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    for (const { p, set } of [scene, sparks]) {
      gl.useProgram(p);
      set('size', width, height);
      set('time', look.time);
      set('orb', look.orb.x, look.orb.y);
      set('radius', look.radius);
      set('energy', look.energy);
      set('blast', look.blast);
      set('blastAt', look.orb.x, look.orb.y);
      set('reach', look.reach);
      const corner = gl.getAttribLocation(p, 'corner');
      gl.enableVertexAttribArray(corner);
      if (p === scene.p) {
        set('density', h / height);
        set('tail', look.tail.x, look.tail.y);
        set('dim', look.dim);
        set('dimAt', look.orb.x, look.orb.y);
        gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      } else if (look.sparks) {
        const seed = gl.getAttribLocation(p, 'seed');
        gl.enableVertexAttribArray(seed);
        gl.bindBuffer(gl.ARRAY_BUFFER, sparkData);
        gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 24, 0);
        gl.vertexAttribPointer(seed, 4, gl.FLOAT, false, 24, 8);
        gl.drawArrays(gl.TRIANGLES, 0, SPARKS * 6);
      }
    }
  };
}

type Look = {
  time: number;
  orb: Point;
  radius: number;
  energy: number;
  tail: Point;
  dim: number;
  blast: number;
  reach: number;
  sparks: boolean;
};

type Phase =
  | { name: 'idle' }
  | { name: 'charge'; since: number; from: () => Point; auto: boolean }
  | { name: 'fizzle'; since: number; at: Point; energy: number }
  | { name: 'fly'; since: number; from: Point; to: Point; energy: number }
  | { name: 'blast'; since: number; at: Point; energy: number };

const clamp01 = (n: number) => Math.min(Math.max(n, 0), 1);

/** The big name on the home page if it is in view, otherwise the middle of the window. */
function target(): Point {
  const box = document.querySelector('[data-rasengan-target]')?.getBoundingClientRect();
  if (box && box.top > -box.height / 3 && box.bottom < window.innerHeight * 1.1)
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
}

export type Rasengan = ReturnType<typeof createRasengan>;

export function createRasengan(canvas: HTMLCanvasElement, onBlast: (blast: Blast) => void) {
  let paint: ReturnType<typeof createPainter> | undefined;
  let phase: Phase = { name: 'idle' };
  let frame = 0;
  const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const energyAt = (held: number) =>
    held < READY_MS ? clamp01(held / READY_MS) : 1 + 0.5 * clamp01((held - READY_MS) / (FULL_MS - READY_MS));

  const size = (energy: number) => {
    const full = Math.min(Math.max(Math.min(window.innerWidth, window.innerHeight) * 0.115, 56), 104);
    // Grows fast, then swells while it is overcharged
    return full * (energy < 1 ? 1 - (1 - energy) ** 2.5 : 1 + (energy - 1) * 0.6);
  };

  const enter = (next: Phase) => {
    phase = next;
    cancelAnimationFrame(frame);
    if (next.name === 'idle') {
      canvas.hidden = true;
      return;
    }
    if (paint === undefined) paint = createPainter(canvas);
    canvas.hidden = false;
    frame = requestAnimationFrame(tick);
  };

  const explode = (at: Point, energy: number, now: number) => {
    enter({ name: 'blast', since: now, at, energy });
    onBlast({ ...at, power: energy });
  };

  function tick(now: number) {
    const still = calm();
    const look: Look = {
      time: (now / 1000) % 600,
      orb: { x: 0, y: 0 },
      radius: 0,
      energy: 0,
      tail: { x: 0, y: 0 },
      dim: 0,
      blast: -1,
      reach: 1,
      sparks: !still,
    };
    if (still) look.time *= 0.06;

    if (phase.name === 'charge') {
      const held = Math.max(now - phase.since, 0);
      if (phase.auto && held > READY_MS + 250) {
        throwIt(now);
        return;
      }
      look.energy = energyAt(held);
      look.radius = size(look.energy);
      look.orb = phase.from();
      if (!still && look.energy >= 1) {
        // Ready: a kick in size, then it strains against the hand
        const since = (held - READY_MS) / 1000;
        look.radius *= 1 + 0.22 * Math.exp(-since * 9) + 0.02 * Math.sin(now / 28);
        const shake = 3 * (look.energy - 1);
        look.orb = { x: look.orb.x + shake * Math.sin(now / 17), y: look.orb.y + shake * Math.cos(now / 13) };
      }
      look.dim = 0.62 * clamp01(look.energy);
    } else if (phase.name === 'fizzle') {
      const t = (now - phase.since) / FIZZLE_MS;
      if (t >= 1) return enter({ name: 'idle' });
      look.orb = phase.at;
      look.energy = phase.energy * (1 - t);
      look.radius = size(phase.energy) * (1 - t * t);
      look.dim = 0.62 * look.energy;
      look.sparks = false;
    } else if (phase.name === 'fly') {
      const t = clamp01((now - phase.since) / FLIGHT_MS);
      const { from, to, energy } = phase;
      if (t >= 1) return explode(to, energy, now);
      // Drawn back a little, then thrown on a bend
      const along = (u: number) => {
        const e = u * u * (2.4 * u - 1.4);
        const bend = Math.sin(Math.PI * clamp01(e)) * 0.16;
        return {
          x: from.x + (to.x - from.x) * e - (to.y - from.y) * bend,
          y: from.y + (to.y - from.y) * e + (to.x - from.x) * bend,
        };
      };
      look.orb = along(t);
      const before = along(Math.max(t - 0.2, 0));
      const speed = clamp01((t - 0.45) * 3);
      look.tail = { x: (before.x - look.orb.x) * speed, y: (before.y - look.orb.y) * speed };
      look.energy = energy;
      look.radius = size(energy) * (1 + 0.25 * t);
      look.dim = 0.62;
      look.sparks = false;
    } else if (phase.name === 'blast') {
      const t = now - phase.since;
      if (t > BLAST_MS) return enter({ name: 'idle' });
      look.orb = phase.at;
      look.dim = 0.62 * (1 - clamp01((t - 1100) / (BLAST_MS - 1100)));
      if (still) {
        // No explosion: the sphere simply fades away
        look.energy = 1 - clamp01(t / BLAST_MS);
        look.radius = size(1) * Math.sqrt(look.energy);
      } else {
        look.blast = Math.max(t, 0) / 1000;
        look.reach = Math.hypot(window.innerWidth, window.innerHeight) * (0.27 + 0.12 * (phase.energy - 1) * 2);
      }
    }

    paint?.(look);
    frame = requestAnimationFrame(tick);
  }

  function throwIt(now: number) {
    if (phase.name !== 'charge') return;
    const energy = energyAt(now - phase.since);
    const from = phase.from();
    if (calm()) explode(from, energy, now);
    else enter({ name: 'fly', since: now, from, to: target(), energy });
  }

  const onLost = (e: Event) => {
    e.preventDefault();
    paint = null;
  };
  const onRestored = () => {
    paint = undefined;
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    /** Start gathering at a point, which may move while it is held. */
    charge(from: () => Point) {
      enter({ name: 'charge', since: performance.now(), from, auto: false });
    },
    /** Let go: throws it if it is ready, otherwise it fizzles out. */
    release() {
      if (phase.name !== 'charge' || phase.auto) return;
      const now = performance.now();
      if (now - phase.since >= READY_MS) throwIt(now);
      else this.drop();
    },
    drop() {
      if (phase.name !== 'charge' || phase.auto) return;
      const now = performance.now();
      enter({ name: 'fizzle', since: now, at: phase.from(), energy: energyAt(now - phase.since) });
    },
    /** The whole thing by itself, for people who typed the word or can't hold. */
    perform(from: Point = target()) {
      enter({ name: 'charge', since: performance.now(), from: () => from, auto: true });
    },
    destroy() {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    },
  };
}
