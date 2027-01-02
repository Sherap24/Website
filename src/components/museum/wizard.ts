import * as THREE from 'three';
import { INK, type Kit } from './kit';

/** A cardboard wizard with the one house rule. Touch his sign and it turns round. */
const TALL = 1.55;
const W = 0.9;
const BOARD = 1.06;

export function createWizard(kit: Kit, targets: THREE.Object3D[], shade: THREE.Texture) {
  const { draw, flat, mesh, plane, wide } = kit;
  const figure = draw(640, 1100, (c) => {
    c.lineJoin = c.lineCap = 'round';
    const shape = (fill: string, path: () => void, line = 9) => {
      c.beginPath();
      path();
      c.fillStyle = fill;
      c.fill();
      c.strokeStyle = '#16231d';
      c.lineWidth = line;
      c.stroke();
    };
    // The staff
    c.strokeStyle = '#16231d';
    c.lineWidth = 40;
    c.beginPath();
    c.moveTo(560, 210);
    c.bezierCurveTo(540, 480, 578, 760, 556, 1080);
    c.stroke();
    c.strokeStyle = '#9a5f34';
    c.lineWidth = 23;
    c.stroke();
    shape(INK.gold, () => c.arc(560, 168, 58, 0, 7));
    shape('#fff3cf', () => c.arc(543, 150, 15, 0, 7), 0.01);
    // The robe
    shape(INK.pine, () => {
      c.moveTo(196, 420);
      c.bezierCurveTo(130, 620, 110, 860, 74, 1086);
      c.lineTo(520, 1086);
      c.bezierCurveTo(486, 860, 470, 620, 404, 420);
      c.closePath();
    });
    // An arm to the staff
    shape('#1b6650', () => {
      c.moveTo(392, 452);
      c.bezierCurveTo(470, 470, 520, 500, 566, 520);
      c.lineTo(540, 640);
      c.bezierCurveTo(480, 640, 430, 620, 404, 590);
      c.closePath();
    });
    shape('#e9b48f', () => c.arc(560, 560, 33, 0, 7));
    // Face, beard, nose, brows
    shape('#e9b48f', () => c.ellipse(300, 352, 104, 84, 0, 0, 7));
    shape(INK.paper, () => {
      c.moveTo(196, 352);
      c.bezierCurveTo(176, 470, 210, 640, 300, 772);
      c.bezierCurveTo(396, 640, 424, 470, 404, 352);
      c.bezierCurveTo(376, 412, 346, 420, 300, 412);
      c.bezierCurveTo(254, 420, 224, 412, 196, 352);
    });
    c.lineWidth = 7;
    c.beginPath();
    for (const [x, a, b] of [[250, 470, 590], [300, 490, 680], [350, 470, 590]]) (c.moveTo(x, a), c.quadraticCurveTo(x + 14, (a + b) / 2, x, b));
    c.stroke();
    shape('#dd9d78', () => c.ellipse(300, 378, 26, 34, 0, 0, 7), 7);
    c.fillStyle = '#16231d';
    for (const x of [254, 346]) (c.beginPath(), c.arc(x, 352, 9, 0, 7), c.fill());
    shape(INK.paper, () => c.ellipse(250, 328, 36, 13, 0.24, 0, 7), 6);
    shape(INK.paper, () => c.ellipse(350, 328, 36, 13, -0.24, 0, 7), 6);
    // The hat, with a bend in it
    shape(INK.orange, () => {
      c.moveTo(178, 296);
      c.bezierCurveTo(230, 190, 250, 110, 322, 44);
      c.bezierCurveTo(360, 16, 410, 40, 436, 84);
      c.bezierCurveTo(390, 74, 372, 100, 378, 140);
      c.bezierCurveTo(384, 200, 400, 250, 424, 296);
      c.closePath();
    });
    shape(INK.orange, () => c.ellipse(300, 298, 206, 34, 0, 0, 7));
    c.fillStyle = INK.paper;
    const star = (x: number, y: number, r: number) => {
      c.beginPath();
      for (let i = 0; i < 10; i++) c.lineTo(x + Math.sin((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r), y - Math.cos((i * Math.PI) / 5) * (i % 2 ? r * 0.45 : r));
      c.fill();
    };
    star(292, 226, 26);
    star(340, 130, 18);
    star(366, 246, 15);
  });
  /** Every line as wide as the board allows, so a phone across the hall can read all of it */
  const sign = (lines: string[], most: number) =>
    draw(900, 720, (c) => {
      c.fillStyle = INK.paper;
      c.strokeStyle = '#16231d';
      c.lineWidth = 16;
      c.beginPath();
      c.roundRect(10, 10, 880, 700, 34);
      c.fill();
      c.stroke();
      c.fillStyle = INK.pine;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const sizes = lines.map((l) => {
        let px = most;
        do wide(c, (px -= 2));
        while (c.measureText(l).width > 800);
        return px;
      });
      const gap = (660 - sizes.reduce((a, b) => a + b * 0.78, 0)) / (lines.length + 1);
      let y = 30;
      lines.forEach((l, i) => {
        y += gap + (sizes[i] * 0.78) / 2;
        wide(c, sizes[i]);
        c.fillText(l, 450, y + sizes[i] * 0.05);
        y += (sizes[i] * 0.78) / 2;
      });
    });
  const [rule, after] = [sign(['You shall', 'touch', 'the exhibits'], 200), sign(['See?', 'Nothing', 'broke.'], 200)];
  const cut = { transparent: true, alphaTest: 0.4, side: THREE.DoubleSide } as const;
  const [body, front, back] = [flat('#fff', figure, cut), flat('#fff', rule, cut), flat('#fff', after, cut)];

  const all: { g: THREE.Group; plank: THREE.Group; t: number }[] = [];
  return {
    stand: (into: THREE.Object3D, x: number, y: number, z: number, turn: number, size = 1) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = turn;
      g.scale.setScalar(size);
      g.userData.pick = `wizard:${all.length}`;
      const under = mesh(g, plane(1.05, 0.5), flat('#fff', shade, { transparent: true, depthWrite: false }), 0, 0.006, 0);
      under.rotation.x = -Math.PI / 2;
      mesh(g, plane(W, TALL), body, 0, TALL / 2, 0);
      const plank = new THREE.Group();
      plank.position.set(-0.1, 0.42, 0.05);
      plank.rotation.z = -0.04;
      mesh(plank, plane(BOARD, BOARD * 0.8), front, 0, 0, 0.004);
      mesh(plank, plane(BOARD, BOARD * 0.8), back, 0, 0, -0.004, Math.PI);
      g.add(plank);
      into.add(g);
      targets.push(g);
      all.push({ g, plank, t: 9 });
    },
    poke: (i: number, quick: boolean) => all[i] && (all[i].t = quick ? 0.7 : 0),
    /** Turns the sign, waits, and turns it back */
    tick: (dt: number) => {
      let busy = false;
      for (const w of all) {
        if (w.t > 5.6) continue;
        w.t += dt;
        busy = true;
        const s = (a: number) => {
          const k = Math.max(0, Math.min(1, (w.t - a) / 0.55));
          return k * k * (3 - 2 * k);
        };
        w.plank.rotation.y = Math.PI * (s(0) + s(4.6));
        w.g.rotation.z = w.t > 5.5 ? 0 : 0.07 * Math.sin(w.t * 11) * Math.exp(-w.t * 2.4);
        if (w.t > 5.6) w.plank.rotation.y = 0;
      }
      return busy;
    },
  };
}
