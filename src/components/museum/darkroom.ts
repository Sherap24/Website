import * as THREE from 'three';
import { INK, type Kit } from './kit';
import type { Part } from './parts';
import { CARDS, DARK_ROOM, TABLE, UP, oak } from './plan';

/**
 * Two degrees is a magician's room. Blender baked four lights apart from each other: the strip under the ceiling,
 * the strip along the panelling, the spot on the table and the small spots on the works. They are mixed here, so the
 * strips can change colour and the lights can come on one after another.
 */
const MIX = /* glsl */ `
  uniform vec3 lamps[4];
  vec3 mixed(vec4 share) { return share.x * lamps[0] + share.y * lamps[1] + share.z * lamps[2] + share.w * lamps[3]; }
  vec3 soft(vec3 c) { return 1.0 - exp(-1.35 * c); }`;
/** The four lights lie side by side in one grey picture */
const FOUR = /* glsl */ `
  vec4 four(sampler2D light, vec2 at) {
    at = clamp(at, 0.0005, 0.9995) * 0.5;
    return vec4(texture2D(light, at).r, texture2D(light, at + vec2(0.5, 0.0)).r, texture2D(light, at + vec2(0.0, 0.5)).r, texture2D(light, at + 0.5).r);
  }`;

const WALLS = {
  vertexShader: /* glsl */ `
    attribute vec3 color;
    varying vec3 paint;
    varying vec2 at;
    void main() { paint = color; at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `${MIX}${FOUR}
    uniform sampler2D light;
    varying vec3 paint;
    varying vec2 at;
    void main() {
      gl_FragColor = vec4(soft(paint * mixed(four(light, at))), 1.0);
      #include <colorspace_fragment>
    }`,
};
const PROPS = {
  vertexShader: `${MIX}
    attribute vec3 color;
    attribute vec4 glow;
    varying vec3 seen;
    void main() { seen = color * mixed(glow); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `${MIX}
    varying vec3 seen;
    void main() {
      gl_FragColor = vec4(soft(seen), 1.0);
      #include <colorspace_fragment>
    }`,
};
/** A chessboard, polished until the strips shine in it */
const FLOOR = {
  vertexShader: /* glsl */ `
    uniform vec4 bounds;
    varying vec3 spot;
    varying vec2 at;
    void main() {
      vec4 p = modelMatrix * vec4(position, 1.0);
      spot = p.xyz;
      at = (p.xz - bounds.xy) / bounds.zw;
      gl_Position = projectionMatrix * viewMatrix * p;
    }`,
  fragmentShader: `${MIX}${FOUR}
    uniform sampler2D light;
    uniform sampler2D mirror;
    uniform vec2 screen;
    uniform float gloss;
    varying vec3 spot;
    varying vec2 at;
    void main() {
      vec2 q = spot.xz / 0.8 + vec2(0.0, 0.25);
      vec2 line = min(fract(q), 1.0 - fract(q));
      float pale = mod(floor(q.x) + floor(q.y), 2.0);
      vec3 stone = mix(vec3(0.03, 0.026, 0.05), vec3(0.42, 0.38, 0.5), pale) * smoothstep(0.0, 0.012, min(line.x, line.y));
      vec3 color = soft(stone * mixed(four(light, at)));
      vec3 look = cameraPosition - spot;
      float away = length(look);
      vec2 s = gl_FragCoord.xy / screen;
      vec2 r = vec2(0.002, 0.006);
      vec3 seen = (texture2D(mirror, s, 1.0).rgb * 2.0 + texture2D(mirror, s + r, 1.2).rgb + texture2D(mirror, s - r, 1.2).rgb) * 0.25;
      float graze = pow(1.0 - clamp(look.y / away, 0.0, 1.0), 3.0);
      gl_FragColor = vec4(color + seen * gloss * (0.16 + 0.6 * graze) * mix(1.0, 0.6, pale), 1.0);
      #include <colorspace_fragment>
    }`,
};

export type Mood = { lamps: THREE.Color[] };

export function createDarkRoom(kit: Kit, g: THREE.Group, targets: THREE.Object3D[], breeze: { value: number }, mirror: { mirror: { value: THREE.Texture }; screen: { value: THREE.Vector2 } }, gloss: { value: number }) {
  const { keep, draw, flat, mesh, plane, wide, plain } = kit;
  const lamps = [0, 1, 2, 3].map(() => new THREE.Color(0, 0, 0));
  /** Flat paint that goes dark with one of the lights */
  const dims: { m: THREE.MeshBasicMaterial; lamp: number; full: THREE.Color }[] = [];
  const dim = (m: THREE.MeshBasicMaterial, lamp: number) => void dims.push({ m, lamp, full: m.color.clone() });
  const shared = { lamps: { value: lamps } };

  /* ── What Blender made ── */

  const wall = (light: THREE.Texture) => keep(new THREE.ShaderMaterial({ ...WALLS, uniforms: { ...shared, light: { value: light } } }));
  const props = () => keep(new THREE.ShaderMaterial({ ...PROPS, uniforms: shared }));
  const build = (shape: Part, lit: THREE.Texture) => {
    const [walls, things] = [wall(lit), props()];
    for (const [key, geo] of Object.entries(shape.groups)) {
      const o = mesh(g, geo, key === 'props' ? things : walls, 0, 0, shape.z);
      o.scale.setScalar(shape.step);
    }
  };
  const ground = (light: THREE.Texture) => {
    const [x0, x1, z0, z1] = oak.degrees.parts[0];
    return keep(new THREE.ShaderMaterial({ ...FLOOR, uniforms: { ...shared, ...mirror, gloss, light: { value: light }, bounds: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) } } }));
  };

  /* ── The strips themselves ── */

  const show = { chase: { value: 0 }, clock: breeze };
  const strip = (which: 0 | 1) =>
    keep(
      new THREE.ShaderMaterial({
        uniforms: { ...shared, ...show, which: { value: which } },
        vertexShader: 'attribute float run; varying float at; varying vec2 q; void main() { at = run; q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          uniform vec3 lamps[4];
          uniform float chase;
          uniform float clock;
          uniform int which;
          varying float at;
          varying vec2 q;
          void main() {
            vec3 c = which == 0 ? lamps[0] : lamps[1];
            float top = max(c.r, max(c.g, c.b));
            // Runs round the room as it comes on, then keeps travelling slowly
            float on = smoothstep(0.0, 0.06, chase - at);
            float wave = 0.8 + 0.2 * sin(at * 25.0 - clock * 1.8);
            vec3 hue = c / max(top, 0.001);
            vec3 tube = mix(hue, vec3(1.0), 0.3) * on * wave * smoothstep(0.0, 0.25, top);
            gl_FragColor = vec4(tube + vec3(0.02), 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    );
  const lines = DARK_ROOM.lines;
  const total = lines.reduce((n, [ax, az, bx, bz]) => n + Math.hypot(bx - ax, bz - az), 0);
  ([[DARK_ROOM.top + 0.012, 0.15, 0], [DARK_ROOM.rail + 0.03, 0.082, 1]] as const).forEach(([y, out, which]) => {
    const m = strip(which);
    let sofar = 0;
    for (const [ax, az, bx, bz] of lines) {
      const long = Math.hypot(bx - ax, bz - az);
      const [nx, nz] = [-(bz - az) / long, (bx - ax) / long];
      const geo = new THREE.BoxGeometry(long - out * 2, 0.022, 0.014, 24, 1, 1);
      const x = geo.getAttribute('position');
      geo.setAttribute('run', new THREE.Float32BufferAttribute(Array.from({ length: x.count }, (_, i) => (sofar + long / 2 + x.getX(i)) / total), 1));
      const o = mesh(g, geo, m, (ax + bx) / 2 + nx * out, y, (az + bz) / 2 + nz * out, Math.atan2(nx, nz));
      o.raycast = () => {};
      sofar += long;
    }
  });

  /* ── Neon ── */

  const neon = (w: number, h: number, px: number, paint: (c: CanvasRenderingContext2D, line: (width: number, color: string, blur: number) => void) => void) =>
    draw(Math.round(w * px), Math.round(h * px), (c) => {
      const line = (width: number, color: string, blur: number) => {
        c.lineWidth = width;
        c.strokeStyle = color;
        c.shadowColor = color;
        c.shadowBlur = blur;
      };
      c.lineJoin = c.lineCap = 'round';
      paint(c, line);
    });
  const glowing = (t: THREE.Texture) => flat('#000', t, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const title = neon(3.4, 0.8, 300, (c, line) => {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    wide(c, 118);
    if ('letterSpacing' in c) c.letterSpacing = '4px';
    for (const [width, color, blur] of [[9, '#ff8a1e', 46], [9, '#ffb347', 20], [4, '#fff3d6', 6]] as const) {
      line(width, color, blur);
      c.strokeText('Two degrees', 510, 120);
    }
  });
  const letters = glowing(title);
  mesh(g, plane(3.4, 0.8), letters, 0, UP + 3.28, -27.33).raycast = () => {};

  /* ── Beams from the ceiling, and a few stars ── */

  const beam = (which: 2 | 3, from: THREE.Vector3, to: THREE.Vector3, r: number, strength: number) => {
    const long = from.distanceTo(to);
    const geo = new THREE.CylinderGeometry(0.05, r, long, 40, 1, true);
    const m = keep(
      new THREE.ShaderMaterial({
        uniforms: { ...shared, which: { value: which }, strength: { value: strength } },
        vertexShader: 'varying vec3 n; varying vec3 eye; varying float v; void main() { v = uv.y; vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; eye = -p.xyz; gl_Position = projectionMatrix * p; }',
        fragmentShader: /* glsl */ `
          uniform vec3 lamps[4];
          uniform int which;
          uniform float strength;
          varying vec3 n;
          varying vec3 eye;
          varying float v;
          void main() {
            float face = abs(dot(normalize(n), normalize(eye)));
            vec3 c = which == 2 ? lamps[2] : lamps[3];
            gl_FragColor = vec4(c * strength * pow(face, 2.5) * (0.12 + 0.88 * v * v) * smoothstep(0.0, 0.15, v) * smoothstep(0.4, 1.6, length(eye)), 1.0);
          }`,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    );
    const o = mesh(g, geo, m);
    o.position.copy(from).lerp(to, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
    o.raycast = () => {};
    o.renderOrder = 5;
  };
  const [tx, ty, tz] = TABLE.at;
  beam(2, new THREE.Vector3(tx, UP + 3.98, tz + 0.25), new THREE.Vector3(tx, ty - 0.1, tz), 0.85, 0.1);
  for (const s of [-1, 1]) beam(3, new THREE.Vector3(s * 1.5, UP + 3.98, CARDS[2] + 1.3), new THREE.Vector3(s * 2.05, UP + 0.1, CARDS[2]), 0.75, 0.075);

  const stars = (() => {
    const geo = new THREE.BufferGeometry();
    const n = 90;
    const [spots, size] = [[] as number[], [] as number[]];
    for (let i = 0; i < n; i++) {
      // Spread evenly without looking like a grid
      const [a, b] = [(i * 0.754877) % 1, (i * 0.569841) % 1];
      spots.push(-2.9 + a * 5.8, UP + 3.985, -21.8 - b * 5.2);
      size.push(0.4 + ((i * 37) % 10) / 10);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    geo.setAttribute('big', new THREE.Float32BufferAttribute(size, 1));
    const m = keep(
      new THREE.ShaderMaterial({
        uniforms: { ...shared, ...show, px: { value: 1 } },
        vertexShader: /* glsl */ `
          attribute float big; uniform float clock; uniform float px; uniform vec3 lamps[4]; varying float a;
          void main() {
            vec4 v = modelViewMatrix * vec4(position, 1.0);
            a = (0.55 + 0.45 * sin(clock * (0.6 + big) + position.x * 31.0)) * smoothstep(0.0, 0.3, lamps[0].b);
            gl_PointSize = px * big * 9.0 / max(1.0, -v.z);
            gl_Position = projectionMatrix * v;
          }`,
        fragmentShader: 'varying float a; void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vec3(0.95, 0.93, 1.0) * a * smoothstep(0.5, 0.0, d), 1.0); }',
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    const o = new THREE.Points(keep(geo), m);
    o.raycast = () => {};
    g.add(o);
    return { scale: (px: number) => (m.uniforms.px.value = px) };
  })();

  /* ── Two cards, face down until someone picks one ── */

  const face = (corner: string, middle: string, name: string, tint: string) =>
    draw(480, 672, (c) => {
      c.fillStyle = INK.paper;
      c.beginPath();
      c.roundRect(0, 0, 480, 672, 40);
      c.fill();
      c.strokeStyle = tint;
      c.lineWidth = 6;
      c.beginPath();
      c.roundRect(22, 22, 436, 628, 26);
      c.stroke();
      c.fillStyle = tint;
      c.textBaseline = 'middle';
      const index = () => {
        c.textAlign = 'left';
        wide(c, 64);
        c.fillText(corner, 46, 84);
      };
      index();
      c.save();
      c.translate(480, 672);
      c.rotate(Math.PI);
      index();
      c.restore();
      c.textAlign = 'center';
      wide(c, 190);
      c.fillText(middle, 240, 290);
      c.fillStyle = INK.pine;
      plain(c, 50, 800);
      name.split('\n').forEach((row, i) => c.fillText(row, 240, 440 + i * 56));
    });
  const back = draw(480, 672, (c) => {
    c.fillStyle = INK.paper;
    c.beginPath();
    c.roundRect(0, 0, 480, 672, 40);
    c.fill();
    c.fillStyle = INK.pine;
    c.beginPath();
    c.roundRect(20, 20, 440, 632, 26);
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(244,182,205,0.35)';
    c.lineWidth = 5;
    for (let k = -700; k < 1200; k += 44) {
      c.beginPath();
      c.moveTo(k, 0);
      c.lineTo(k + 672, 672);
      c.moveTo(k + 672, 0);
      c.lineTo(k, 672);
      c.stroke();
    }
    c.restore();
    c.fillStyle = INK.orange;
    c.beginPath();
    c.arc(240, 336, 92, 0, 7);
    c.fill();
    c.fillStyle = INK.paper;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    wide(c, 120);
    c.fillText('?', 240, 344);
  });
  const fronts = [face('AI', '{ }', 'B.S. Computer\nScience (AI)', INK.orange), face('π', '∫dx', 'B.S.\nMathematics', '#2747c9')];
  const [cx, cy, cz] = CARDS;
  const fan = new THREE.Group();
  fan.position.set(cx, cy, cz);
  fan.rotation.y = THREE.MathUtils.degToRad(34);
  g.add(fan);
  const cards = [0, 1].map((i) => {
    const card = new THREE.Group();
    card.position.set(i ? 0.36 : -0.36, 0, 0);
    const lit = { transparent: true, alphaTest: 0.5 } as const;
    const showing = flat('#fff', fronts[i], lit);
    const cover = flat('#fff', back, lit);
    dim(cover, 3);
    dim(showing, 3);
    mesh(card, plane(0.62, 0.868), cover, 0, 0, 0.004);
    mesh(card, plane(0.62, 0.868), showing, 0, 0, -0.004, Math.PI);
    card.userData.pick = `card:${i}`;
    targets.push(card);
    fan.add(card);
    return { card, showing, turn: 0, to: 0 };
  });

  /* ── The light show ── */

  const hue = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);
  let on = false;
  /** Seconds since the curtain let someone in */
  let since = 0;
  const level = [0, 0, 0, 0, 0];
  const ease = (t: number) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };
  const paint = () => {
    const t = breeze.value;
    // Slow and never a flash
    const sway = 0.5 + 0.5 * Math.sin(t * 0.33);
    const pulse = 0.93 + 0.07 * Math.sin(t * 1.7);
    lamps[0].copy(hue('#3a1cff', '#8a1fff', sway)).multiplyScalar(2.4 * level[0] * pulse);
    lamps[1].copy(hue('#1540ff', '#0aa6ff', 0.5 + 0.5 * Math.sin(t * 0.27 + 2))).multiplyScalar(2.1 * level[1]);
    lamps[2].set('#ffe9cf').multiplyScalar(2.6 * level[2]);
    lamps[3].set('#fff1e2').multiplyScalar(2.6 * level[3]);
    letters.color.setScalar(level[4]);
    for (const { m, lamp, full } of dims) m.color.copy(full).multiplyScalar(level[lamp]);
    cards.forEach(({ card }, i) => {
      card.position.y = 0.03 * Math.sin(t * 1.1 + i * 2.1);
      card.rotation.z = (i ? -0.07 : 0.07) + 0.02 * Math.sin(t * 0.8 + i);
    });
  };
  const flipping = (dt: number) => {
    let busy = false;
    cards.forEach((c, i) => {
      if (c.turn === c.to) return;
      c.turn += Math.sign(c.to - c.turn) * Math.min(Math.abs(c.to - c.turn), dt / 0.7);
      busy = true;
      const k = ease(c.turn);
      c.card.rotation.y = Math.PI * k;
      c.card.position.z = 0.28 * Math.sin(Math.PI * k);
      c.card.position.x = i ? 0.36 : -0.36;
    });
    return busy;
  };
  paint();

  return {
    lamps,
    dim,
    build,
    ground,
    scale: stars.scale,
    /** The lights come on one kind after another, or all at once */
    lights: (want: boolean, quick = false) => {
      if (want === on && !quick) return;
      on = want;
      since = quick ? 99 : 0;
    },
    /** Shows a card. The first one picked is always Computer Science, and the other is always Mathematics. */
    flip: (i: number, first: boolean, quick: boolean) => {
      if (first) {
        cards[i].showing.map = fronts[0];
        cards[1 - i].showing.map = fronts[1];
      }
      cards[i].to = 1;
      if (quick) cards[i].turn = 1 - 1e-6;
    },
    gather: () => cards.forEach((c) => (c.to = 0)),
    /** True while something is changing */
    tick: (dt: number) => {
      since += dt;
      let busy = flipping(dt);
      const t = since;
      // The spot first, then the strip runs round the room, then the ceiling, then the rest
      const want = on ? [ease((t - 1.5) / 1.6), ease((t - 0.8) / 1.2), ease((t - 0.25) / 0.25), ease((t - 2) / 1), ease((t - 2.6) / 0.3)] : [0.05, 0.03, 0, 0, 0];
      show.chase.value = on ? Math.max(0, (t - 0.8) / 1.5) : 0;
      want.forEach((w, i) => {
        const was = level[i];
        level[i] = on ? w : was + (w - was) * Math.min(1, dt * 3);
        if (Math.abs(level[i] - was) > 0.002) busy = true;
      });
      if (on && t < 3.2) busy = true;
      paint();
      return busy;
    },
  };
}
export type DarkRoom = ReturnType<typeof createDarkRoom>;
