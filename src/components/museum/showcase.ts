import * as THREE from 'three';
import { ballSkin, gild } from './ball';
import { INK, type Kit } from './kit';
import { LOCKS } from './lock';

/** The glass case on the front desk, standing on its piece's spot and facing you. What opens it is in lock.ts. */
const SIDE = 0.36;
const R = 0.115;
const TABLE = 1.18;

export function createShowcase(kit: Kit, g: THREE.Group, height: number, shade: THREE.Texture) {
  const { keep, flat, mesh, plane } = kit;
  const low = TABLE - height;
  const foot = low + 0.1;

  const under = mesh(g, plane(0.85, 0.7), flat('#fff', shade, { transparent: true, depthWrite: false }), 0, low + 0.006, 0);
  under.rotation.x = -Math.PI / 2;
  mesh(g, new THREE.BoxGeometry(SIDE + 0.05, 0.1, SIDE + 0.05), [INK.pine, INK.pine, '#1b6650', INK.pine, '#0c3f30', INK.pine].map((c) => flat(c)) as unknown as THREE.Material, 0, low + 0.05, 0);

  /* ── Four dials on the foot ── */

  const el = document.createElement('canvas');
  el.width = 720;
  el.height = 160;
  const dials = keep(new THREE.CanvasTexture(el));
  dials.colorSpace = THREE.SRGBColorSpace;
  dials.anisotropy = 8;
  const numbers = (got: string[]) => {
    const c = el.getContext('2d')!;
    c.fillStyle = INK.pine;
    c.fillRect(0, 0, 720, 160);
    LOCKS.forEach((l, i) => {
      const done = got.includes(l.id);
      c.fillStyle = done ? INK.gold : INK.paper;
      c.beginPath();
      c.roundRect(14 + i * 176, 18, 164, 124, 18);
      c.fill();
      c.fillStyle = INK.pine;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      kit.wide(c, 92);
      c.fillText(done ? l.answer : '??', 96 + i * 176, 86);
    });
    dials.needsUpdate = true;
  };
  mesh(g, plane(0.36, 0.08), flat('#fff', dials), 0, low + 0.05, SIDE / 2 + 0.027);

  /* ── The glass, hinged at the back ── */

  const lid = new THREE.Group();
  lid.position.set(0, foot, -SIDE / 2);
  g.add(lid);
  const pane = flat('#eef8ff', undefined, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const glint = flat('#ffffff', undefined, { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide });
  const h = SIDE / 2;
  for (const [x, z, turn] of [[0, 0, 0], [0, SIDE, 0], [-h, h, Math.PI / 2], [h, h, Math.PI / 2]] as const) mesh(lid, plane(SIDE, SIDE), pane, x, h, z, turn);
  mesh(lid, plane(SIDE, SIDE), pane, 0, SIDE, h).rotation.x = -Math.PI / 2;
  const streak = new THREE.Shape([[-0.13, -0.15], [-0.07, -0.15], [0.06, 0.15], [0, 0.15]].map(([x, y]) => new THREE.Vector2(x, y)));
  mesh(lid, new THREE.ShapeGeometry(streak), glint, -0.02, h, SIDE + 0.002);
  const edge = flat(INK.pine);
  const bar = (w: number, t: number, d: number, x: number, y: number, z: number) => mesh(lid, new THREE.BoxGeometry(w, t, d), edge, x, y, z);
  const T = 0.012;
  for (const x of [-h, h]) for (const z of [0, SIDE]) bar(T, SIDE, T, x, h, z);
  for (const y of [0, SIDE]) {
    for (const z of [0, SIDE]) bar(SIDE + T, T, T, 0, y, z);
    for (const x of [-h, h]) bar(T, T, SIDE, x, y, h);
  }

  /* ── The gold ball, and a handful of paper ── */

  const skin = ballSkin(kit);
  gild(skin, true);
  const ball = new THREE.Mesh(keep(new THREE.SphereGeometry(R, 36, 24)), skin);
  const home = foot + R + 0.03;
  ball.position.y = home;
  g.add(ball);
  mesh(g, new THREE.CylinderGeometry(0.05, 0.07, 0.035, 24), flat(INK.pink), 0, foot + 0.017, 0);

  const MANY = 44;
  const paper = new THREE.InstancedMesh(keep(plane(0.035, 0.022)), flat('#fff', undefined, { side: THREE.DoubleSide }), MANY);
  const tones = [INK.orange, INK.pink, INK.gold, INK.pine, '#ffffff'];
  for (let i = 0; i < MANY; i++) paper.setColorAt(i, new THREE.Color(tones[i % tones.length]));
  paper.visible = false;
  paper.raycast = () => {};
  paper.frustumCulled = false;
  g.add(paper);
  const bit = new THREE.Object3D();
  const scatter = (t: number) => {
    for (let i = 0; i < MANY; i++) {
      const a = i * 2.399963;
      const out = 0.35 + ((i * 7) % 11) * 0.06;
      bit.position.set(Math.cos(a) * out * t, home + (1.35 + ((i * 5) % 9) * 0.1) * t - 1.5 * t * t, Math.sin(a) * out * t * 0.8 + 0.1);
      bit.rotation.set(t * (3 + (i % 5)), t * (2 + (i % 7)), i);
      bit.scale.setScalar(Math.max(0.001, Math.min(1, (1.9 - t) * 3)));
      bit.updateMatrix();
      paper.setMatrixAt(i, bit.matrix);
    }
    paper.instanceMatrix.needsUpdate = true;
  };

  let at = -1; // seconds since it was opened, or not
  const ease = (t: number) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
  const END = 1.9;
  const pose = () => {
    lid.rotation.x = -1.95 * ease(at / 0.7);
    const up = ease((at - 0.35) / 0.9);
    ball.position.y = home + 0.3 * up;
    const go = Math.max(0, Math.min(1, (at - 1.35) / 0.4));
    ball.scale.setScalar(Math.max(0.001, 1 - go * go));
    ball.visible = go < 1;
    paper.visible = at > 0.3 && at < END;
    if (paper.visible) scatter((at - 0.3) * 1.15);
  };

  return {
    numbers,
    open: (quick: boolean) => {
      at = quick ? END : 0;
      pose();
    },
    shut: () => {
      at = -1;
      lid.rotation.x = 0;
      ball.position.y = home;
      ball.scale.setScalar(1);
      ball.visible = true;
      paper.visible = false;
    },
    /** True while something is still moving */
    tick: (dt: number, clock: number) => {
      ball.rotation.y = clock * 0.5 + Math.max(0, at) * 5;
      if (at < 0 || at >= END) return false;
      at = Math.min(END, at + dt);
      pose();
      return true;
    },
  };
}
