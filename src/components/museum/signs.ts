import * as THREE from 'three';
import { INK, type Kit } from './kit';
import { UP, stops } from './plan';

/**
 * The signs, the way a library does them: raised letters name the room you are in, a plate with an arrow hangs in
 * each doorway and names where it leads, and a board by the desk and another at the top of the stairs list it all.
 */

type Mark = 'up' | 'left' | 'right' | 'down' | 'stairs' | 'here' | null;

/** Arrows and the stair sign, drawn in a square of side `s` with its middle at x, y */
const mark = (c: CanvasRenderingContext2D, kind: Mark, x: number, y: number, s: number) => {
  if (!kind) return;
  c.save();
  c.translate(x, y);
  if (kind === 'here') {
    c.fillStyle = INK.orange;
    c.beginPath();
    c.arc(0, 0, s * 0.34, 0, 7);
    c.fill();
    return c.restore();
  }
  c.strokeStyle = c.fillStyle;
  c.lineWidth = s * 0.17;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.scale(0.8, 0.8);
  c.beginPath();
  if (kind === 'stairs') {
    c.moveTo(-s * 0.5, s * 0.45);
    for (const [px, py] of [[-0.5, 0.45], [-0.17, 0.45], [-0.17, 0.12], [0.17, 0.12], [0.17, -0.2], [0.5, -0.2], [0.5, -0.5]]) c.lineTo(px * s, py * s);
  } else {
    c.rotate({ up: 0, left: -Math.PI / 2, right: Math.PI / 2, down: Math.PI }[kind]);
    c.moveTo(0, s * 0.5);
    c.lineTo(0, -s * 0.45);
    c.moveTo(-s * 0.38, -s * 0.08);
    c.lineTo(0, -s * 0.46);
    c.lineTo(s * 0.38, -s * 0.08);
  }
  c.stroke();
  c.restore();
};

export function hangSigns(kit: Kit, into: (set: string) => THREE.Object3D, targets: THREE.Object3D[]) {
  const { draw, flat, mesh, plane, ghost, wide, plain } = kit;

  /* ── Plates in the doorways ── */

  const plate = (words: string, kind: Mark, w: number, h: number) =>
    draw(Math.round(w * 460), Math.round(h * 460), (c) => {
      const { width, height } = c.canvas;
      c.fillStyle = INK.pine;
      c.fillRect(0, 0, width, height);
      c.fillStyle = INK.paper;
      c.textBaseline = 'middle';
      const box = height * 0.56;
      let px = height * 0.56;
      do plain(c, (px -= 2), 700);
      while (c.measureText(words).width + box * 1.45 > width - height * 0.5);
      const left = (width - c.measureText(words).width - box * 1.45) / 2;
      mark(c, kind, left + box / 2, height / 2, box);
      c.fillText(words, left + box * 1.45, height / 2 + px * 0.06);
    });
  const rod = flat(INK.pine);
  type Side = [words: string, kind: Mark];
  const inArch = (set: string, door: string, x: number, y: number, z: number, faces: number, w: number, h: number, near: Side, far: Side, rods = 0.5) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = faces;
    mesh(g, new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.03), flat(INK.paper));
    mesh(g, plane(w, h), flat('#fff', plate(...near, w, h)), 0, 0, 0.017);
    mesh(g, plane(w, h), flat('#fff', plate(...far, w, h)), 0, 0, -0.017, Math.PI);
    if (rods) for (const s of [-1, 1]) mesh(g, new THREE.BoxGeometry(0.016, rods, 0.016), rod, s * w * 0.32, h / 2 + rods / 2);
    g.userData.pick = door;
    into(set).add(g);
    targets.push(g);
    return g;
  };
  const E = Math.PI / 2;
  inArch('hall', 'door:hall:research', -5.6, 2.79, -10.2, 0, 1.42, 0.3, ['Research', 'up'], ['Hall', 'up'], 0.3);
  inArch('hall', 'door:hall:projects', 5.6, 2.79, -10.2, 0, 1.42, 0.3, ['Projects', 'up'], ['Hall', 'up'], 0.3);
  inArch('hall', 'door:hall:trophies', 0, 4.95, -10.2, 0, 1.9, 0.42, ['Floor 2', 'stairs'], ['Floor 1', 'stairs'], 2.7);
  inArch('stairs', 'door:hall:trophies', 0, UP + 2.55, -16.1, 0, 1.5, 0.32, ['Trophies', 'up'], ['Floor 1', 'stairs'], 1.1);
  inArch('stairs', 'door:trophies:work', -3.6, UP + 2.36, -18.6, E, 1.36, 0.27, ['Work and campus', 'up'], ['Trophies', 'up'], 0.5);
  inArch('stairs', 'door:trophies:off', 3.6, UP + 2.36, -18.6, -E, 1.36, 0.27, ['Off hours', 'up'], ['Trophies', 'up'], 0.5);
  inArch('stairs', 'door:trophies:degrees', 0, UP + 2.5, -21.2, 0, 1.45, 0.3, ['Two degrees', 'up'], ['Trophies', 'up'], 0.6);
  inArch('research', 'door:research:projects', -2.235, 2.78, -17.5, -E, 1.2, 0.27, ['Projects', 'up'], ['Projects', 'up'], 0);
  inArch('projects', 'door:research:projects', 2.235, 2.78, -17.5, E, 1.2, 0.27, ['Research', 'up'], ['Research', 'up'], 0);
  const wayOut = inArch('front', 'door:hall:garden', 0, 2.95, -0.1, Math.PI, 1.5, 0.32, ['Garden', 'up'], ['Hall', 'up'], 0.5);

  /* ── The two boards ── */

  type Row = { words: string; kind?: Mark; to?: string; head?: true };
  const board = (set: string, x: number, y: number, z: number, w: number, h: number, rows: Row[]) => {
    const px = 340;
    const unit = (h * px) / (rows.length + 0.7 + 0.35 * (rows.filter((r) => r.head).length - 1));
    let at = unit * 0.35;
    const tops = rows.map((r, i) => {
      if (r.head && i) at += unit * 0.35;
      const top = at;
      at += unit;
      return top;
    });
    const face = draw(Math.round(w * px), Math.round(h * px), (c) => {
      c.fillStyle = INK.pine;
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
      c.textBaseline = 'middle';
      rows.forEach((r, i) => {
        const mid = tops[i] + unit / 2;
        c.fillStyle = r.head ? INK.pink : INK.paper;
        const left = unit * 0.5;
        if (r.head) wide(c, unit * 0.5);
        else plain(c, unit * 0.62, 600);
        if (r.head) {
          c.fillText(r.words, left, mid + 2);
          if (r.kind) {
            const after = left + c.measureText(r.words).width + unit * 0.55;
            mark(c, r.kind, after, mid, unit * 0.62);
            plain(c, unit * 0.44, 500);
            c.fillText(r.kind === 'here' ? 'You are here' : r.to ? '' : 'Behind you', after + unit * 0.55, mid + 2);
          }
          return;
        }
        mark(c, r.kind ?? null, left + unit * 0.3, mid, unit * 0.6);
        c.fillText(r.words, left + unit * 0.95, mid + 2);
      });
    });
    const g = new THREE.Group();
    g.position.set(x, y, z);
    mesh(g, new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.05), flat(INK.paper));
    mesh(g, plane(w, h), flat('#fff', face), 0, 0, 0.028);
    rows.forEach((r, i) => {
      if (!r.to) return;
      const hit = mesh(g, plane(w, unit / px), ghost(), 0, h / 2 - (tops[i] + unit / 2) / px, 0.05);
      hit.userData.pick = `go:${r.to}`;
      targets.push(hit);
    });
    into(set).add(g);
  };
  const row = (to: string, kind?: Mark): Row => ({ words: stops[to].name, to, kind });
  board('hall', -3.15, 3.72, -9.97, 2, 2.2, [
    { words: 'Floor 2', head: true, kind: 'stairs', to: 'trophies' },
    row('trophies'), row('work'), row('off'), row('degrees'),
    { words: 'Floor 1', head: true, kind: 'here' },
    row('research', 'left'), row('projects', 'right'),
    { words: 'Garden, behind you', to: 'garden', kind: 'down' },
  ]);
  board('stairs', 2.3, UP + 2.1, -20.94, 1.66, 2.06, [
    { words: 'Floor 2', head: true, kind: 'here' },
    row('degrees', 'up'), row('work', 'left'), row('off', 'right'),
    { words: 'Floor 1', head: true, kind: 'stairs' },
    row('hall'), row('research'), row('projects'), row('garden'),
  ]);

  // The one house rule
  const rule = draw(760, 200, (c) => {
    c.fillStyle = INK.pink;
    c.fillRect(0, 0, 760, 200);
    c.fillStyle = INK.pine;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    plain(c, 62);
    c.fillText('Please touch the exhibits', 380, 104, 700);
  });
  mesh(into('projects'), plane(0.95, 0.25), flat('#fff', rule), 8.15, 1.5, -19.18);

  /* ── Two clocks over the striker ── */

  const clocks = [
    { x: 2.55, name: 'Your time', zone: undefined },
    { x: 3.72, name: 'Kathmandu', zone: 'Asia/Kathmandu' },
  ].map(({ x, name, zone }) => {
    const face = draw(320, 320, () => {});
    const c = (face.image as HTMLCanvasElement).getContext('2d')!;
    mesh(into('hall'), new THREE.CircleGeometry(0.4, 48), flat('#fff', face), x, 4.98, -9.965);
    const words = draw(420, 90, (k) => {
      k.fillStyle = INK.pine;
      k.textAlign = 'center';
      k.textBaseline = 'middle';
      plain(k, 58, 600);
      k.fillText(name, 210, 48);
    });
    mesh(into('hall'), plane(0.98, 0.21), flat('#fff', words, { transparent: true, depthWrite: false }), x, 4.42, -9.985);
    return (now: Date) => {
      const [h, m] = new Intl.DateTimeFormat('en-GB', { hour: 'numeric', minute: 'numeric', timeZone: zone }).format(now).split(':').map(Number);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = INK.paper;
      c.fillRect(0, 0, 320, 320);
      c.translate(160, 160);
      c.lineCap = 'round';
      c.strokeStyle = INK.pine;
      for (let k = 0; k < 12; k++) {
        c.lineWidth = k % 3 ? 5 : 11;
        c.beginPath();
        c.moveTo(0, -140);
        c.lineTo(0, k % 3 ? -128 : -118);
        c.stroke();
        c.rotate(Math.PI / 6);
      }
      const hand = (turn: number, long: number, thick: number, color: string) => {
        c.save();
        c.rotate(turn * Math.PI * 2);
        c.strokeStyle = color;
        c.lineWidth = thick;
        c.beginPath();
        c.moveTo(0, 18);
        c.lineTo(0, -long);
        c.stroke();
        c.restore();
      };
      hand((h % 12) / 12 + m / 720, 72, 16, INK.pine);
      hand(m / 60, 108, 10, INK.orange);
      face.needsUpdate = true;
    };
  });
  let minute = -1;
  /** True when the hands moved */
  const tell = () => {
    const now = new Date();
    if (now.getMinutes() === minute) return false;
    minute = now.getMinutes();
    clocks.forEach((set) => set(now));
    return true;
  };
  tell();

  return { tell, wayOut };
}
