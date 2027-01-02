import * as THREE from 'three';
import { INK, type Kit } from './kit';
import { GOAL, stops, type Piece, type Point } from './plan';
import { Path, corners } from './walk';

/**
 * The ball you pass from room to room, and the goal it is going to. Nothing here is simulated: each kick follows a
 * line worked out beforehand, so it always ends up where it should.
 */
const R = 0.19;

/** Where it waits: a few steps ahead of where you stop, just left of the way on */
const REST: Record<string, Point> = Object.fromEntries(
  Object.values(stops).map((s) => {
    // Where the room is deep enough, out of the way of what the guide says on a phone
    // In Two degrees the magician's table is in the way
    const ahead = s.id === 'degrees' ? 1.5 : s.id === 'research' || s.id === 'projects' ? 3.7 : 3.1;
    const side = s.id === 'degrees' ? -1.75 : -0.66;
    const [x, y, z] = s.at;
    return [s.id, [x - Math.sin(s.front) * ahead + Math.cos(s.front) * side, y, z - Math.cos(s.front) * ahead - Math.sin(s.front) * side]];
  }),
);
REST.garden = GOAL.spot;

export type Side = 'left' | 'middle' | 'right';
/** Where each side is, from the middle of the goal. You look east, so left is towards the building. */
const AIM: Record<Side, number> = { left: -1.75, middle: 0, right: 1.75 };
export const KICKS = 3;
const KEEPER = { width: 0.9, height: 1.6, reach: 0.62, slide: 1.75, speeds: [1.6, 2.2, 2.8] };
const FLIGHT = 0.6;

/** The soft shadow under something that stands on a floor or a table */
export const softShade = (kit: Kit) =>
  kit.draw(128, 128, (c) => {
    const s = c.createRadialGradient(64, 64, 4, 64, 64, 62);
    s.addColorStop(0, 'rgba(40,24,12,0.55)');
    s.addColorStop(1, 'rgba(40,24,12,0)');
    c.fillStyle = s;
    c.fillRect(0, 0, 128, 128);
  });

/** A football: white, with twelve patches that can each take a colour. `gold` makes it the one from the case. */
export function ballSkin(kit: Kit) {
  const patches: THREE.Vector3[] = [];
  const g = (1 + Math.sqrt(5)) / 2;
  for (const a of [-1, 1]) for (const b of [-g, g]) patches.push(new THREE.Vector3(0, a, b), new THREE.Vector3(a, b, 0), new THREE.Vector3(b, 0, a));
  patches.forEach((p) => p.normalize());
  return kit.keep(
    new THREE.ShaderMaterial({
      uniforms: { spots: { value: patches }, paint: { value: patches.map(() => new THREE.Color(INK.pine)) }, turn: { value: new THREE.Matrix3() }, leather: { value: new THREE.Color().setRGB(0.95, 0.92, 0.89) }, shine: { value: 0 } },
      vertexShader: 'uniform mat3 turn; varying vec3 n; varying vec3 up; void main() { n = normal; up = turn * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        uniform vec3 spots[12];
        uniform vec3 paint[12];
        uniform vec3 leather;
        uniform float shine;
        varying vec3 n;
        varying vec3 up;
        void main() {
          vec3 d = normalize(n);
          float near = -1.0;
          float next = -1.0;
          vec3 color = vec3(0.0);
          for (int i = 0; i < 12; i++) {
            float k = dot(d, spots[i]);
            if (k > near) { next = near; near = k; color = paint[i]; } else if (k > next) next = k;
          }
          float e = fwidth(near) * 1.2;
          float patch_ = smoothstep(0.925 - e, 0.925 + e, near);
          float seam = smoothstep(0.03, 0.018, near - next) * (1.0 - patch_);
          vec3 c = mix(leather, color, patch_);
          c = mix(c, vec3(0.45, 0.45, 0.42), seam * 0.6);
          c *= 0.62 + 0.38 * smoothstep(-0.7, 0.8, normalize(up).y);
          // Polished gold catches the skylight
          vec3 u = normalize(up);
          c += shine * (vec3(0.9, 0.75, 0.45) * pow(max(dot(u, normalize(vec3(-0.35, 0.8, 0.5))), 0.0), 28.0) + vec3(0.25, 0.14, 0.02) * smoothstep(0.1, -0.7, u.y));
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
}
export const gild = (skin: THREE.ShaderMaterial, on: boolean) => {
  if (on) skin.uniforms.leather.value.set('#f0b63c');
  else skin.uniforms.leather.value.setRGB(0.95, 0.92, 0.89);
  skin.uniforms.shine.value = on ? 1 : 0;
};

export function createBall(kit: Kit, into: (set: string) => THREE.Object3D, targets: THREE.Object3D[], photo: (src: string, own: boolean, then: (t: THREE.Texture) => void) => void) {
  const { keep, flat, mesh, plane, ghost, draw } = kit;

  const skin = ballSkin(kit);
  const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(R, 40, 28)), skin);
  const shade = softShade(kit);
  const shadow = new THREE.Mesh(keep(plane(R * 3.2, R * 3.2)), flat('#fff', shade, { transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  // Easier to hit than it looks
  const hand = new THREE.Mesh(keep(new THREE.SphereGeometry(R * 1.9, 12, 8)), ghost());
  hand.userData.pick = 'ball';
  targets.push(hand);
  const ring = mesh(new THREE.Group(), new THREE.RingGeometry(0.86, 1, 48), flat(INK.orange, undefined, { transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  const top = into('ball');
  top.add(ball, shadow, hand, ring);
  ring.visible = false;

  const axis = new THREE.Vector3();
  let floor = 0;
  const put = (x: number, y: number, z: number, under = floor) => {
    const [dx, dz] = [x - ball.position.x, z - ball.position.z];
    const far = Math.hypot(dx, dz);
    if (far > 1e-5 && far < 2) {
      axis.set(dz / far, 0, -dx / far);
      ball.rotateOnWorldAxis(axis, far / R);
    }
    ball.position.set(x, y + R, z);
    hand.position.copy(ball.position);
    shadow.position.set(x, under + 0.022, z);
    const high = y - under;
    shadow.scale.setScalar(1 + high * 0.5);
    (shadow.material as THREE.MeshBasicMaterial).opacity = 1 / (1 + high * 1.6);
    ball.updateMatrixWorld();
    skin.uniforms.turn.value.setFromMatrix4(ball.matrixWorld);
  };

  /* ── What it is doing ── */

  type Play = { at: number; paint: (t: number) => boolean; done: () => void };
  let play: Play | null = null;
  const run = (paint: Play['paint']) =>
    new Promise<void>((done) => {
      play?.done();
      play = { at: 0, paint, done };
    });
  const rest = (id: string) => {
    const [x, y, z] = REST[id];
    floor = y;
    put(x, y, z);
  };

  /** Rolls off the striker's plinth and comes to rest in front of you. The museum's way of saying hello. */
  const drop = () => {
    const [x, y, z] = REST.hall;
    const from: Point = [2.45, 0.9, -7.9];
    const land: Point = [1.5, 0, -7.1];
    return run((t) => {
      floor = 0;
      if (t < 0.45) {
        const k = t / 0.45;
        put(from[0] + (land[0] - from[0]) * k, from[1] * (1 - k * k), from[2] + (land[2] - from[2]) * k);
        return true;
      }
      const k = Math.min(1, (t - 0.45) / 1.5);
      const roll = 1 - (1 - k) ** 2;
      const hop = Math.abs(Math.sin(Math.min(1, k * 1.6) * Math.PI * 2)) * 0.34 * Math.max(0, 1 - k * 1.6) ** 1.3;
      put(land[0] + (x - land[0]) * roll, y + hop, land[2] + (z - land[2]) * roll);
      return k < 1;
    });
  };

  /** Off the wall under a work, then away through the door. `hit` is called as it touches the wall. */
  const kick = (from: string, to: string, work: Piece | undefined, hit: () => void) => {
    const start = REST[from];
    const out = new Path([start, ...corners(from, to), REST[to]]);
    if (!work) {
      hit();
      return run((t) => {
        const s = out.length * (1 - (1 - Math.min(1, t / 1.5)) ** 2);
        const [x, y, z] = out.at(s);
        floor = y;
        put(x, y, z);
        return t < 1.5;
      });
    }
    const wall: Point = [work.at[0] + Math.sin(work.faces) * 0.28, start[1] + 0.45, work.at[2] + Math.cos(work.faces) * 0.28];
    let touched = false;
    const roll = Math.max(1.3, out.length / 11);
    return run((t) => {
      floor = start[1];
      if (t < 0.34) {
        const k = t / 0.34;
        put(start[0] + (wall[0] - start[0]) * k, start[1] + (wall[1] - start[1]) * k + Math.sin(k * Math.PI) * 0.25, start[2] + (wall[2] - start[2]) * k);
        return true;
      }
      if (!touched) {
        touched = true;
        hit();
        ring.position.set(wall[0] - Math.sin(work.faces) * 0.16, wall[1] + R, wall[2] - Math.cos(work.faces) * 0.16);
        ring.rotation.y = work.faces;
        ring.visible = true;
      }
      const since = t - 0.34;
      const fade = Math.min(1, since / 0.55);
      ring.scale.setScalar(0.2 + 0.75 * (1 - (1 - fade) ** 3));
      (ring.material as THREE.MeshBasicMaterial).opacity = 1 - fade;
      ring.visible = fade < 1;
      // Back to where it was in three hops, then off
      if (since < 0.5) {
        const k = since / 0.5;
        const hop = Math.abs(Math.cos(k * Math.PI * 1.5)) * (1 - k);
        put(wall[0] + (start[0] - wall[0]) * k, start[1] + 0.45 * hop, wall[2] + (start[2] - wall[2]) * k);
        return true;
      }
      const u = Math.min(1, (since - 0.5) / roll);
      const [x, y, z] = out.at(out.length * (u < 0.15 ? (u * u) / 0.3 : u - 0.075) * (1 / 0.925));
      floor = y;
      put(x, y, z);
      return u < 1;
    });
  };

  /* ── The goal ── */

  const yard = into('front');
  const [gx, , gz] = GOAL.at;
  const white = flat('#fdf6ef');
  const post = (x: number, y: number, z: number, lx: number, ly: number, lz: number) => mesh(yard, new THREE.BoxGeometry(lx, ly, lz), white, x, y, z);
  const [w, h] = [GOAL.width / 2, GOAL.height];
  for (const s of [-1, 1]) {
    post(gx, h / 2, gz + s * w, 0.1, h, 0.1);
    post(gx + 1.1, h * 0.36, gz + s * w, 0.05, h * 0.72, 0.05);
    const slope = post(gx + 0.55, h * 0.86, gz + s * w, Math.hypot(1.1, h * 0.28), 0.05, 0.05);
    slope.rotation.z = -Math.atan2(h * 0.28, 1.1);
  }
  post(gx, h, gz, 0.1, 0.1, GOAL.width + 0.1);
  const mesh_ = draw(64, 64, (c) => {
    c.strokeStyle = '#fff';
    c.lineWidth = 5;
    c.strokeRect(0, 0, 64, 64);
  });
  mesh_.wrapS = mesh_.wrapT = THREE.RepeatWrapping;
  mesh_.repeat.set(30, 9);
  const netting = flat('#fff', mesh_, { transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false });
  const net = mesh(yard, new THREE.PlaneGeometry(GOAL.width, h * 0.72, 20, 6), netting, gx + 1.1, h * 0.36, gz, -Math.PI / 2);
  // From the crossbar down to the top of the back net
  const roof = mesh(yard, plane(Math.hypot(1.1, h * 0.28), GOAL.width), netting, gx + 0.55, h * 0.86, gz);
  roof.rotation.set(-Math.PI / 2, 0, -Math.atan2(h * 0.28, 1.1), 'ZXY');
  // Lines on the grass
  const chalk = (x: number, z: number, lx: number, lz: number) => {
    const o = mesh(yard, plane(lx, lz), white, x, -0.008, z);
    o.rotation.x = -Math.PI / 2;
  };
  chalk(gx, gz, 0.1, 9.4);
  chalk(gx - 5, gz, 0.1, 8.2);
  for (const s of [-1, 1]) chalk(gx - 2.5, gz + s * 4.1, 5, 0.1);
  const dot = mesh(yard, new THREE.CircleGeometry(0.13, 24), white, GOAL.spot[0], -0.007, GOAL.spot[2]);
  dot.rotation.x = -Math.PI / 2;

  const keeper = new THREE.Group();
  keeper.position.set(gx - 0.35, 0, gz);
  keeper.rotation.y = -Math.PI / 2;
  yard.add(keeper);
  const board = new THREE.Group();
  keeper.add(board);
  const figure = mesh(board, plane(KEEPER.width, KEEPER.height), flat('#fff', undefined, { transparent: true, opacity: 0 }), 0, 0.24 + KEEPER.height / 2, 0);
  photo('/museum/keeper.webp', false, (t) => (figure.material = flat('#fff', t, { transparent: true, alphaTest: 0.35, side: THREE.DoubleSide })));
  mesh(keeper, new THREE.BoxGeometry(0.86, 0.2, 0.34), flat(INK.orange), 0, 0.14, 0);
  for (const s of [-1, 1]) {
    const wheel = mesh(keeper, new THREE.CylinderGeometry(0.09, 0.09, 0.05, 20), flat(INK.pine), s * 0.28, 0.08, 0.18);
    wheel.rotation.x = Math.PI / 2;
  }
  mesh(yard, new THREE.BoxGeometry(0.06, 0.04, 4.6), flat(INK.pine), gx - 0.35, 0.01, gz);
  const thirds = (Object.keys(AIM) as Side[]).map((side) => {
    const o = mesh(yard, plane(GOAL.width / 3, h), ghost(), gx - 0.5, h / 2, gz + (AIM[side] / 1.75) * (GOAL.width / 3), -Math.PI / 2);
    o.userData.pick = `aim:${side}`;
    return o;
  });

  let sliding = false;
  let clock = 0;
  let round = 0;
  let wobble = 0;
  let bulge: { at: number; z: number } | null = null;
  /** Back and forth at a steady speed, for all to see */
  const keeperAt = (t: number) => {
    const span = KEEPER.slide * 4;
    const d = (t * KEEPER.speeds[Math.min(round, KICKS - 1)]) % span;
    return d < KEEPER.slide ? d : d < KEEPER.slide * 3 ? KEEPER.slide * 2 - d : d - span;
  };
  /** True if it will go in. It takes FLIGHT seconds to find out. */
  const shoot = (side: Side, quick: boolean) => {
    const aim = AIM[side];
    // Without the sliding there is nothing to time, so where he ends up is the luck of the draw
    const there = quick ? (Math.random() * 2 - 1) * KEEPER.slide : keeperAt(clock + FLIGHT);
    const saved = Math.abs(there - aim) < KEEPER.reach;
    const [sx, , sz] = GOAL.spot;
    const end: Point = saved ? [gx - 0.55, 0.75, gz + there * 0.6 + aim * 0.4] : [gx + 0.95, 0.85, gz + aim];
    floor = 0;
    if (quick) {
      keeper.position.z = gz + there;
      put(end[0], 0, end[2]);
      return !saved;
    }
    let met = false;
    void run((t) => {
      if (t < FLIGHT) {
        const k = t / FLIGHT;
        put(sx + (end[0] - sx) * k, end[1] * k + Math.sin(k * Math.PI) * 0.5, sz + (end[2] - sz) * k);
        return true;
      }
      if (!met) {
        met = true;
        if (saved) wobble = 1;
        else bulge = { at: 0, z: aim };
      }
      const k = Math.min(1, (t - FLIGHT) / 0.9);
      const fall = Math.abs(Math.cos(k * Math.PI * 2.5)) * (1 - k) ** 1.5 * end[1];
      put(end[0] - (saved ? 3.2 : 0.35) * (1 - (1 - k) ** 2), fall, end[2] + (saved ? aim * 0.5 * k : 0));
      return k < 1;
    });
    return !saved;
  };

  const front = net.geometry.attributes.position as THREE.BufferAttribute;
  const flatNet = Float32Array.from(front.array);
  /** Moves whatever is moving. False when it has all come to rest. */
  const tick = (dt: number) => {
    let busy = false;
    if (play) {
      const now = play;
      now.at += dt;
      busy = true;
      if (!now.paint(now.at)) {
        if (play === now) play = null;
        now.done();
      }
    }
    if (sliding) {
      clock += dt;
      busy = true;
      keeper.position.z = gz + keeperAt(clock);
    }
    if (wobble > 0) {
      wobble = Math.max(0, wobble - dt * 0.8);
      board.rotation.x = Math.sin(wobble * 22) * wobble * wobble * 0.5;
      busy = true;
    }
    if (bulge) {
      bulge.at += dt;
      const k = Math.exp(-bulge.at * 4) * Math.cos(bulge.at * 14) * 0.5;
      for (let i = 0; i < front.count; i++) {
        const d = Math.hypot(flatNet[i * 3] - bulge.z, flatNet[i * 3 + 1]);
        front.setZ(i, -k * Math.exp(-d * d * 1.2));
      }
      front.needsUpdate = true;
      if (bulge.at > 1.4) bulge = null;
      busy = true;
    }
    return busy;
  };

  return {
    rest: (id: string) => (play?.done(), (play = null), rest(id)),
    drop,
    kick,
    shoot,
    /** The keeper slides, faster each round */
    play: (on: boolean, kicks = 0) => {
      sliding = on;
      round = kicks;
    },
    /** One pair of patches for every room it has been through */
    gold: (on: boolean) => gild(skin, on),
    colour: (passed: number) => {
      const tones = [INK.orange, INK.pink, INK.gold, '#3f8652', '#4a86a8', INK.orange];
      skin.uniforms.paint.value.forEach((c: THREE.Color, i: number) => c.set((i >> 1) < passed ? tones[i >> 1] : INK.pine));
    },
    thirds,
    tick,
  };
}
