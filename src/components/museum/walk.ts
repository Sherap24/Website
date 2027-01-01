import { crossing, route, stops, type Point } from './plan';

/** One step of a critically damped spring: `now` heads for `target` in about `time` seconds, at `top` speed at most. */
export function chase<K extends string>(now: Record<K, number>, v: Record<K, number>, key: K, target: number, time: number, dt: number, top = Infinity) {
  const w = 2 / time;
  const most = top * time;
  const off = Math.max(-most, Math.min(most, now[key] - target));
  const aim = now[key] - off;
  const push = v[key] + w * off;
  const fade = Math.exp(-w * dt);
  now[key] = aim + (off + push * dt) * fade;
  v[key] = (v[key] - w * push * dt) * fade;
}

const mix = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A walk over the floor, with its corners rounded off */
export class Path {
  readonly spots: Point[];
  readonly along: number[] = [0];
  readonly length: number;

  constructor(readonly corners: Point[]) {
    const pts = corners.filter((p, i) => !i || apart(p, corners[i - 1]) > 0.02);
    const out: Point[] = [pts[0]];
    const line = (to: Point) => {
      const from = out[out.length - 1];
      const n = Math.ceil(apart(from, to) / 0.25);
      for (let k = 1; k <= n; k++) out.push(mix(from, to, k / n));
    };
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const r = Math.min(1, apart(a, b) * 0.45, apart(b, c) * 0.45);
      const from = mix(b, a, r / apart(a, b));
      const to = mix(b, c, r / apart(b, c));
      line(from);
      for (let k = 1; k <= 8; k++) out.push(mix(mix(from, b, k / 8), mix(b, to, k / 8), k / 8));
    }
    if (pts.length > 1) line(pts[pts.length - 1]);
    this.spots = out;
    for (let i = 1; i < out.length; i++) this.along.push(this.along[i - 1] + apart(out[i - 1], out[i]));
    this.length = this.along[this.along.length - 1];
  }

  private index(s: number) {
    let [lo, hi] = [0, this.along.length - 1];
    while (lo < hi - 1) {
      const m = (lo + hi) >> 1;
      if (this.along[m] <= s) lo = m;
      else hi = m;
    }
    return lo;
  }
  at(s: number): Point {
    if (this.spots.length < 2) return this.spots[0];
    const i = this.index(s);
    return mix(this.spots[i], this.spots[i + 1], Math.max(0, Math.min(1, (s - this.along[i]) / (this.along[i + 1] - this.along[i]))));
  }
  /** Which way it leads at `s`, as a length-one step */
  heading(s: number): Point {
    if (this.spots.length < 2) return [0, 0, 0];
    const i = this.index(s);
    const [a, b] = [this.spots[i], this.spots[i + 1]];
    const d = apart(a, b) || 1;
    return [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d];
  }
  /** The part still ahead */
  after(s: number): Point[] {
    const i = this.index(s);
    return this.spots.slice(i + 1);
  }
  /** Where along it a spot lies, if it lies on it */
  find(p: Point): number | null {
    let best = 0.5;
    let found: number | null = null;
    for (let i = 0; i < this.spots.length; i++) {
      const d = apart(p, this.spots[i]);
      if (d < best) [best, found] = [d, this.along[i]];
    }
    return found;
  }
}

/** Every corner between two stops, without the stops themselves */
export function corners(from: string, to: string): Point[] {
  const r = route(from, to);
  return r.ways.flatMap((way, i) => (i < r.ways.length - 1 ? [...way.path, crossing[r.stops[i + 1]] ?? stops[r.stops[i + 1]].at] : way.path));
}
