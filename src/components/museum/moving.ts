import * as THREE from 'three';
import { INK, type Kit } from './kit';

/**
 * Pictures that come to life once when you step up to them, the way their covers do elsewhere on the site. Each
 * ends on the still that hangs there, so nothing is lost if it never plays.
 */
export type Moving = { texture: THREE.Texture; /** Paints the next frame. False when it is over. */ tick: (seconds: number) => boolean; stop: () => void };

const load = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = fail;
    i.src = `/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;
  });
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.max(0, Math.min(1, t));

type Scene = { size: [number, number]; base?: string; end: string; seconds: number; paint: (c: CanvasRenderingContext2D, t: number) => void };

/** The shot in the 1760 by 990 picture: out of the hands, over the top, and stopped above the rim */
const shot: Scene = {
  size: [1760, 990],
  base: '/projects/basketball-all-net-ai/court.jpg',
  end: '/projects/basketball-all-net-ai/rooftop.jpg',
  seconds: 1.5,
  paint: (c, t) => {
    const arc = (x: number) => 0.002312 * (x - 705) ** 2 - 1.6724 * (x - 705) + 350;
    const x = 705 + 601 * t;
    c.fillStyle = '#fff';
    for (let k = 753; k < x - 20; k += 24.5) (c.beginPath(), c.arc(k, arc(k), 4.5, 0, 7), c.fill());
    c.fillStyle = '#ff8a3c';
    c.strokeStyle = '#16265c';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(x, arc(x), 29, 0, 7);
    c.fill();
    c.stroke();
  },
};

/** Four goals, one pass each, across the 1590 by 766 picture */
const runs = [[1640, 236, 1240, 150, 800, 100, -60, 52], [1640, 420, 1200, 270, 760, 190, -60, 132], [1640, 150, 1200, 190, 760, 170, -60, 212], [1640, 330, 1240, 220, 800, 130, -60, 14]];
const match: Scene = {
  size: [1590, 766],
  base: '/projects/notadegen/pitch.jpg',
  end: '/projects/notadegen/keeper.jpg',
  seconds: 2.6,
  paint: (c, t) => {
    const on = (r: number[], u: number) => [0, 1].map((k) => (1 - u) ** 3 * r[k] + 3 * (1 - u) ** 2 * u * r[2 + k] + 3 * (1 - u) * u * u * r[4 + k] + u ** 3 * r[6 + k]);
    runs.forEach((r, i) => {
      const u = (t * 2.6 - i * 0.45) / 1.15;
      if (u <= 0 || u >= 1.25) return;
      c.strokeStyle = 'rgba(255,255,255,0.8)';
      c.lineWidth = 5;
      c.beginPath();
      for (let k = 0; k <= 10; k++) {
        const [x, y] = on(r, clamp(u - 0.25 + k * 0.025));
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
      const [x, y] = on(r, clamp(u));
      c.fillStyle = '#fff';
      c.strokeStyle = INK.pine;
      c.lineWidth = 4;
      c.beginPath();
      c.arc(x, y, 20, 0, 7);
      c.fill();
      c.stroke();
    });
  },
};

/**
 * A made-up index for the 1800 by 900 frame: what it did so far, then seventy ways its year could go, as a Monte
 * Carlo stress test would draw them. Always the same chance, so it ends on the still in public/museum/photos.
 */
export const paths: Scene = {
  size: [1800, 900],
  end: '/museum/photos/index-paths.png',
  seconds: 3.2,
  paint: (c, t) => {
    let seed = 2024;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const bell = () => Math.sqrt(-2 * Math.log(chance())) * Math.cos(2 * Math.PI * chance());
    const [TODAY, END, PAST, AHEAD] = [560, 1740, 70, 120];
    const line = (values: number[], x0: number, x1: number, upTo: number) => {
      const n = (values.length - 1) * clamp(upTo);
      c.beginPath();
      for (let i = 0; i <= n; i++) c.lineTo(x0 + ((x1 - x0) * i) / (values.length - 1), values[i]);
      c.stroke();
      return Math.floor(n);
    };
    c.fillStyle = INK.paper;
    c.fillRect(0, 0, 1800, 900);
    c.strokeStyle = 'rgba(15,74,56,0.14)';
    c.lineWidth = 3;
    for (let y = 150; y < 900; y += 150) (c.beginPath(), c.moveTo(60, y), c.lineTo(1740, y), c.stroke());
    const past = [610];
    for (let i = 1; i < PAST; i++) past.push(past[i - 1] - 1.7 + bell() * 15);
    const now = past[PAST - 1];
    const futures = Array.from({ length: 70 }, () => {
      const f = [now];
      for (let i = 1; i < AHEAD; i++) f.push(f[i - 1] - 0.7 + bell() * 15.5);
      return f;
    });
    const at = (share: number) => Array.from({ length: AHEAD }, (_, i) => futures.map((f) => f[i]).sort((a, b) => a - b)[Math.round(share * 69)]);
    const then = clamp((t - 0.22) / 0.78);
    c.lineJoin = c.lineCap = 'round';
    c.lineWidth = 3;
    futures.forEach((f, i) => {
      c.strokeStyle = i % 3 ? 'rgba(15,74,56,0.3)' : 'rgba(226,120,158,0.6)';
      if (then) line(f, TODAY, END, then * 1.25 - (i % 7) * 0.04);
    });
    c.setLineDash([14, 14]);
    c.strokeStyle = 'rgba(15,74,56,0.55)';
    c.lineWidth = 4;
    c.beginPath();
    c.moveTo(TODAY, 70);
    c.lineTo(TODAY, 830);
    if (then) c.stroke();
    c.setLineDash([]);
    c.strokeStyle = INK.pine;
    c.lineWidth = 10;
    line(past, 60, TODAY, t / 0.22);
    const middle = at(0.5);
    c.strokeStyle = INK.orange;
    c.lineWidth = 12;
    if (then) {
      const i = line(middle, TODAY, END, then);
      c.fillStyle = INK.orange;
      c.beginPath();
      c.arc(TODAY + ((END - TODAY) * i) / (AHEAD - 1), middle[i], 18, 0, 7);
      c.fill();
    }
  },
};

export async function bringToLife(kind: 'shot' | 'match' | 'clones' | 'paths', still: string, kit: Kit): Promise<Moving> {
  if (kind === 'clones') {
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.src = '/projects/jutsunami/clones-rasengan.mp4';
    await video.play();
    const texture = kit.keep(new THREE.VideoTexture(video));
    texture.colorSpace = THREE.SRGBColorSpace;
    // The clip is 4:3 and its frame on the wall is 16:9
    texture.repeat.y = 0.75;
    texture.offset.y = 0.125;
    return { texture, tick: () => !video.ended && !video.error, stop: () => video.pause() };
  }
  const s = { shot, match, paths }[kind];
  const [base, end] = await Promise.all([s.base ? load(s.base) : null, load(still)]);
  const el = document.createElement('canvas');
  el.width = 1200;
  el.height = Math.round((1200 * s.size[1]) / s.size[0]);
  const c = el.getContext('2d')!;
  const texture = kit.keep(new THREE.CanvasTexture(el));
  texture.colorSpace = THREE.SRGBColorSpace;
  let at = 0;
  const tick = (dt: number) => {
    at += dt;
    const k = el.width / s.size[0];
    c.setTransform(k, 0, 0, k, 0, 0);
    c.globalAlpha = 1;
    if (base) c.drawImage(base, 0, 0, ...s.size);
    s.paint(c, kind === 'shot' ? 1 - (1 - clamp(at / s.seconds)) ** 1.6 : clamp(at / s.seconds));
    c.globalAlpha = ease(clamp((at - s.seconds) / 0.5));
    if (c.globalAlpha) c.drawImage(end, 0, 0, ...s.size);
    texture.needsUpdate = true;
    return at < s.seconds + 0.5;
  };
  tick(0);
  return { texture, tick, stop: () => {} };
}
