import * as THREE from 'three';
import type { Hands } from './chess';
import { INK, type Kit } from './kit';
import { picture as load } from './pictures';

/**
 * Three small games, played on the pictures in Projects: shoot at the hoop Airball watches, call matches against
 * NotADegen, and cast what Jutsunami recognizes. Each paints its own canvas. The buttons beside them are in Demo.tsx.
 */
export type Play = 'hoops' | 'match' | 'jutsu';
export type Hoops = { kind: 'hoops'; taken: number; made: number; call: 'in' | 'missed' | 'unsure' | null; flying: boolean };
export type Calls = { kind: 'match'; at: number; you: number; model: number; picked: number | null; over: boolean };
export type Jutsu = { kind: 'jutsu'; cast: string[]; doing: string | null };
export type GameState = Hoops | Calls | Jutsu;
export type Heard = 'knock' | 'vanish' | 'mate' | 'nope' | 'throw' | 'net' | 'rim' | 'whistle' | 'cast';
export type Game = {
  texture: THREE.Texture;
  hands: Hands;
  /** Needs the whole finger, so the page mustn't scroll under it */
  drags: boolean;
  act: (what: string, n?: number) => void;
  /** Paints the next frame. False when nothing is moving. */
  tick: (dt: number) => boolean;
};

const clamp = (t: number) => Math.max(0, Math.min(1, t));
const ease = (t: number) => t * t * (3 - 2 * t);
type Pen = CanvasRenderingContext2D;

const SIZE: Record<Play, [number, number]> = { hoops: [1760, 990], match: [1590, 766], jutsu: [1760, 990] };
export const INVITE: Record<Play, string> = { hoops: 'Shoot a hoop', match: 'Beat my model', jutsu: 'Cast a jutsu' };

const easel = (kit: Kit, play: Play) => {
  const size = SIZE[play];
  const el = document.createElement('canvas');
  el.width = 1200;
  el.height = Math.round((1200 * size[1]) / size[0]);
  const c = el.getContext('2d')!;
  const k = 1200 / size[0];
  c.setTransform(k, 0, 0, k, 0, 0);
  const texture = kit.keep(new THREE.CanvasTexture(el));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { c, size, texture };
};

/** Fetched ahead of time, so a game is there when you step up to it */
export const prepare = () => ['/projects/basketball-all-net-ai/court.jpg', '/projects/notadegen/pitch.jpg', '/projects/jutsunami/alone.png'].forEach((src) => void load(src).catch(() => {}));

/** What hangs there until you step up: the picture, and a button that says it is a game */
export async function attract(play: Play, still: string, kit: Kit) {
  const picture = await load(still);
  const { c, size: [w, h], texture } = easel(kit, play);
  c.drawImage(picture, 0, 0, w, h);
  const words = INVITE[play];
  kit.plain(c, 62, 800);
  const wide = c.measureText(words).width + 190;
  const x = play === 'match' ? w - wide - 50 : 50;
  const y = play === 'match' ? 50 : h - 170;
  c.fillStyle = INK.orange;
  c.beginPath();
  c.roundRect(x, y, wide, 120, 60);
  c.fill();
  c.fillStyle = '#1b1310';
  c.beginPath();
  c.moveTo(x + 52, y + 32);
  c.lineTo(x + 100, y + 60);
  c.lineTo(x + 52, y + 88);
  c.fill();
  c.textBaseline = 'middle';
  c.textAlign = 'left';
  c.fillText(words, x + 130, y + 64);
  return texture;
}

/* ── Airball: pull back, let go, and it makes the call, or admits that it can't ── */

const HANDS = [705, 350] as const;
const RIM = { x: 1327, y: 222, half: 55 };
const R = 29;
const FALL = 1500;

async function hoops(kit: Kit, tell: (s: GameState) => void, hear: (what: Heard) => void, quick: boolean): Promise<Game> {
  const court = await load('/projects/basketball-all-net-ai/court.jpg');
  const { c, texture } = easel(kit, 'hoops');
  let state: Hoops = { kind: 'hoops', taken: 0, made: 0, call: null, flying: false };
  const say = (s: Partial<Hoops>) => tell((state = { ...state, ...s }));
  const ball = { x: HANDS[0] as number, y: HANDS[1] as number, vx: 0, vy: 0, turn: 0 };
  let trail: [number, number][] = [];
  let path = 0;
  /** What is happening to the ball */
  let phase: 'held' | 'air' | 'net' | 'rim' | 'stuck' | 'down' = 'held';
  let since = 0;
  let pull: { x: number; y: number; dx: number; dy: number } | null = null;
  let fresh = true;

  const aim = (dx: number, dy: number) => {
    const long = Math.hypot(dx, dy);
    const v = Math.min(1500, long * 4.4) / Math.max(1, long);
    return [dx * v, dy * v];
  };
  const drawBall = () => {
    c.save();
    c.translate(ball.x, ball.y);
    c.rotate(ball.turn);
    c.fillStyle = '#ff8a3c';
    c.strokeStyle = '#16265c';
    c.lineWidth = 3.5;
    c.beginPath();
    c.arc(0, 0, R, 0, 7);
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-R, 0);
    c.lineTo(R, 0);
    c.moveTo(0, -R);
    c.lineTo(0, R);
    for (const s of [-1, 1]) {
      c.moveTo(s * R * 0.72, -R * 0.68);
      c.quadraticCurveTo(s * R * 0.2, 0, s * R * 0.72, R * 0.68);
    }
    c.stroke();
    c.restore();
  };
  const paint = () => {
    c.drawImage(court, 0, 0, 1760, 990);
    c.fillStyle = '#fff';
    for (const [x, y] of trail) (c.beginPath(), c.arc(x, y, 5, 0, 7), c.fill());
    if (pull) {
      const [vx, vy] = aim(pull.dx, pull.dy);
      // Only the start of the way, or there would be nothing left to do
      for (let k = 1; k < 9; k++) {
        const t = k * 0.045;
        c.globalAlpha = 1 - k / 11;
        c.beginPath();
        c.arc(ball.x + vx * t, ball.y + vy * t + (FALL * t * t) / 2, 7, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      c.strokeStyle = '#fff';
      c.lineWidth = 8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ball.x, ball.y);
      c.lineTo(ball.x - pull.dx * 0.6, ball.y - pull.dy * 0.6);
      c.stroke();
    }
    drawBall();
    if (state.call) {
      const [x, y, h] = [RIM.x, RIM.y - 30, 90];
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.lineCap = 'butt';
      c.beginPath();
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        c.moveTo(x + a * h, y + b * h * 0.55);
        c.lineTo(x + a * h, y + b * h);
        c.lineTo(x + a * h * 0.55, y + b * h);
      }
      c.stroke();
      kit.wide(c, 118);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillStyle = '#fff';
      c.fillText({ in: 'Went in.', missed: 'Missed.', unsure: "Can't tell." }[state.call], 870, 830);
    } else if (!state.taken && phase === 'held' && !pull) {
      kit.plain(c, 58, 800);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillStyle = '#fff';
      c.fillText('Pull back and let go', 870, 830);
      c.strokeStyle = '#fff';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ball.x - 44, ball.y + 40);
      c.lineTo(ball.x - 120, ball.y + 130);
      c.moveTo(ball.x - 120, ball.y + 86);
      c.lineTo(ball.x - 120, ball.y + 130);
      c.lineTo(ball.x - 76, ball.y + 130);
      c.stroke();
    }
    texture.needsUpdate = true;
  };
  const reset = () => {
    Object.assign(ball, { x: HANDS[0], y: HANDS[1], vx: 0, vy: 0, turn: 0 });
    trail = [];
    phase = 'held';
    fresh = true;
  };
  const call = (what: 'in' | 'missed' | 'unsure') => {
    say({ call: what, taken: state.taken + 1, made: state.made + (what === 'in' ? 1 : 0), flying: false });
    if (what === 'missed') hear('nope');
  };
  const launch = (vx: number, vy: number) => {
    if (phase !== 'held') reset();
    Object.assign(ball, { vx, vy });
    phase = 'air';
    path = since = 0;
    say({ call: null, flying: true });
    hear('throw');
    if (quick) {
      for (let i = 0; i < 600 && step(1 / 120); i++);
      paint();
    }
  };
  const step = (dt: number): boolean => {
    since += dt;
    if (phase === 'air' || phase === 'down') {
      const was = ball.y;
      ball.vy += FALL * dt;
      ball.x += ball.vx * dt;
      ball.y += ball.vy * dt;
      ball.turn += dt * 7;
      path += Math.hypot(ball.vx, ball.vy) * dt;
      if (phase === 'air' && path > 34) {
        path = 0;
        trail.push([ball.x, ball.y]);
      }
      if (phase === 'air' && was < RIM.y && ball.y >= RIM.y) {
        const off = Math.abs(ball.x - RIM.x);
        since = 0;
        if (off < 27) {
          phase = 'net';
          Object.assign(ball, { vx: 0, vy: 0 });
          hear('net');
          call('in');
        } else if (off < 52) {
          phase = 'rim';
          hear('rim');
        } else if (off < RIM.half + R) {
          // Off the iron
          phase = 'down';
          ball.vx = Math.sign(ball.x - RIM.x) * 210;
          ball.vy = -330;
          hear('rim');
          call('missed');
        }
      }
      if (phase === 'air' && (ball.y > 800 || ball.x > 1830 || ball.x < -60)) {
        phase = 'down';
        call('missed');
      }
      if (phase === 'down' && ball.y > 800) {
        ball.y = 800;
        ball.vy *= -0.55;
        ball.vx *= 0.7;
        if (since > 1.6 || Math.abs(ball.vy) < 120) return false;
      }
      return true;
    }
    if (phase === 'net') {
      ball.x += (RIM.x - ball.x) * Math.min(1, dt * 12);
      ball.y = RIM.y + 360 * since + 500 * since * since;
      ball.turn += dt * 3;
      if (since < 0.72) return true;
      ball.y = RIM.y + 518;
      return false;
    }
    if (phase === 'rim') {
      // Round and round, and then the camera loses it
      ball.x = RIM.x + Math.cos(since * 9) * 34 * (1 - since / 3);
      ball.y = RIM.y - 30 + Math.sin(since * 9) * 8 - 50 * Math.abs(Math.sin(since * 6)) * (1 - since / 1.5);
      ball.turn += dt * 5;
      if (since < 1.5) return true;
      phase = 'stuck';
      call('unsure');
      return false;
    }
    return false;
  };
  paint();
  return {
    texture,
    drags: true,
    hands: {
      down: (u, v) => {
        if (state.flying) return true;
        if (phase !== 'held') reset();
        pull = { x: u, y: v, dx: 0, dy: 0 };
        say({ call: null });
        return true;
      },
      move: (u, v) => {
        if (!pull) return;
        pull.dx = (pull.x - u) * 1760;
        pull.dy = (pull.y - v) * 990;
        fresh = true;
      },
      up: () => {
        if (!pull) return;
        const [vx, vy] = aim(pull.dx, pull.dy);
        const weak = Math.hypot(pull.dx, pull.dy) < 40;
        pull = null;
        fresh = true;
        if (!weak) launch(vx, vy);
      },
    },
    act: (what, n = 50) => {
      if (state.flying) return;
      if (what === 'shoot') {
        const v = 700 + n * 6.5;
        launch(v * 0.5, v * -0.866);
      }
      // The ones too close to call are up to whoever is watching, as they are in the app
      if (what === 'in' || what === 'missed') {
        say({ call: what, made: state.made + (what === 'in' ? 1 : 0) });
        reset();
        if (what === 'in') hear('net');
      }
    },
    tick: (dt) => {
      const moving = step(dt);
      if (moving || fresh) paint();
      fresh = false;
      return moving;
    },
  };
}

/* ── NotADegen: five matches it has already called. From public/notadegen: its forecasts use only what was known
   a day before kick-off, and the results are openfootball's. ── */

type Fixture = { home: string; away: string; date: string; odds: [number, number, number]; score: [number, number] };
export const FIXTURES: Fixture[] = [
  { home: 'Arsenal', away: 'Leeds', date: '10 October 2026', odds: [64, 23, 13], score: [2, 1] },
  { home: 'Man United', away: 'Tottenham', date: '10 October 2026', odds: [53, 24, 23], score: [1, 1] },
  { home: 'Liverpool', away: 'Man City', date: '11 October 2026', odds: [32, 26, 42], score: [0, 3] },
  { home: 'Chelsea', away: 'Bournemouth', date: '10 October 2026', odds: [45, 26, 29], score: [5, 1] },
  { home: 'Coventry', away: 'Newcastle', date: '12 October 2026', odds: [16, 25, 59], score: [4, 1] },
];
/** 0 the home side, 1 a draw, 2 the visitors */
export const wentTo = ({ score: [a, b] }: Fixture) => (a > b ? 0 : a === b ? 1 : 2);
export const choices = (f: Fixture) => [f.home, 'Draw', f.away];

async function match(kit: Kit, tell: (s: GameState) => void, hear: (what: Heard) => void, quick: boolean): Promise<Game> {
  const pitch = await load('/projects/notadegen/pitch.jpg');
  const { c, texture } = easel(kit, 'match');
  let state: Calls = { kind: 'match', at: 0, you: 0, model: 0, picked: null, over: false };
  let shown = 1;
  let fresh = true;
  const say = (s: Partial<Calls>) => {
    state = { ...state, ...s };
    fresh = true;
    tell(state);
  };
  const [X, Y, W, H] = [520, 60, 1020, 646];
  const box = (i: number) => [X + 40 + i * 320, Y + 236, 300, 168] as const;
  const next = [X + W - 340, Y + H - 128, 300, 92] as const;
  const fitted = (words: string, px: number, max: number, face: (c: Pen, px: number) => void) => {
    do face(c, (px -= 2));
    while (c.measureText(words).width > max);
  };
  const paint = () => {
    c.drawImage(pitch, 0, 0, 1590, 766);
    c.fillStyle = INK.pine;
    c.beginPath();
    c.roundRect(X, Y, W, H, 36);
    c.fill();
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.fillStyle = INK.paper;
    const f = FIXTURES[state.at];
    const pill = (words: string) => {
      const [x, y, w, h] = next;
      c.fillStyle = INK.orange;
      c.beginPath();
      c.roundRect(x, y, w, h, h / 2);
      c.fill();
      c.fillStyle = '#1b1310';
      c.textAlign = 'center';
      kit.plain(c, 42, 800);
      c.fillText(words, x + w / 2, y + h / 2 + 3);
      c.textAlign = 'left';
    };
    if (state.over) {
      kit.plain(c, 40, 600);
      c.fillText(`Full time, after ${FIXTURES.length} matches`, X + 44, Y + 74);
      kit.wide(c, 150);
      c.fillText(`You ${state.you}`, X + 40, Y + 220);
      c.fillText(`Model ${state.model}`, X + 40, Y + 390);
      pill('Play again');
      texture.needsUpdate = true;
      return;
    }
    kit.plain(c, 38, 600);
    c.fillText(`Match ${state.at + 1} of ${FIXTURES.length}, ${f.date}`, X + 44, Y + 66);
    const title = state.picked === null ? `${f.home} v ${f.away}` : `${f.home} ${f.score[0]}-${f.score[1]} ${f.away}`;
    fitted(title, 92, W - 84, kit.wide);
    c.fillText(title, X + 42, Y + 160);
    choices(f).forEach((words, i) => {
      const [x, y, w, h] = box(i);
      const after = state.picked !== null;
      const right = after && wentTo(f) === i;
      c.fillStyle = INK.paper;
      c.beginPath();
      c.roundRect(x, y, w, h, 24);
      c.fill();
      if (after) {
        // Filled as high as the model's chance
        c.save();
        c.clip();
        c.fillStyle = INK.pink;
        const up = h * (f.odds[i] / 100) * ease(shown);
        c.fillRect(x, y + h - up, w, up);
        c.restore();
      }
      if (right) {
        c.strokeStyle = INK.orange;
        c.lineWidth = 10;
        c.beginPath();
        c.roundRect(x - 5, y - 5, w + 10, h + 10, 28);
        c.stroke();
      }
      c.fillStyle = INK.pine;
      c.textAlign = 'center';
      fitted(words, 50, w - 30, (k, px) => kit.plain(k, px, 800));
      c.fillText(words, x + w / 2, y + (after ? 52 : h / 2 + 3));
      if (after) {
        kit.wide(c, 62);
        c.fillText(`${Math.round(f.odds[i] * ease(shown))}%`, x + w / 2, y + 118);
      }
      c.textAlign = 'left';
    });
    c.fillStyle = INK.paper;
    if (state.picked === null) {
      kit.plain(c, 42, 600);
      c.fillText('Who won? My model has already answered.', X + 44, Y + 470);
    } else {
      const [you, it] = [state.picked === wentTo(f), f.odds.indexOf(Math.max(...f.odds)) === wentTo(f)];
      kit.plain(c, 44, 700);
      c.fillText(you ? (it ? 'You both had it.' : 'You had it. The model did not.') : it ? 'The model had it. You did not.' : 'Nobody saw that coming.', X + 44, Y + 470);
      pill(state.at + 1 < FIXTURES.length ? 'Next match' : 'Full time');
    }
    kit.plain(c, 38, 600);
    c.fillStyle = INK.paper;
    c.fillText(`You ${state.you}, model ${state.model}`, X + 44, next[1] + next[3] / 2);
    texture.needsUpdate = true;
  };
  const act = (what: string, n = 0) => {
    if (what === 'pick' && state.picked === null && !state.over) {
      const f = FIXTURES[state.at];
      const won = wentTo(f);
      shown = quick ? 1 : 0;
      hear('whistle');
      say({ picked: n, you: state.you + (n === won ? 1 : 0), model: state.model + (f.odds.indexOf(Math.max(...f.odds)) === won ? 1 : 0) });
    } else if (what === 'next' && state.over) say({ at: 0, you: 0, model: 0, picked: null, over: false });
    else if (what === 'next' && state.picked !== null) say(state.at + 1 < FIXTURES.length ? { at: state.at + 1, picked: null } : { over: true });
  };
  paint();
  return {
    texture,
    drags: false,
    hands: {
      down: (u, v) => {
        const [px, py] = [u * 1590, v * 766];
        const on = ([x, y, w, h]: readonly [number, number, number, number]) => px > x && px < x + w && py > y && py < y + h;
        if (on(next)) act('next');
        else if (!state.over) [0, 1, 2].forEach((i) => on(box(i)) && act('pick', i));
        return true;
      },
    },
    act,
    tick: (dt) => {
      const moving = shown < 1;
      shown = Math.min(1, shown + dt / 0.7);
      if (moving || fresh) paint();
      fresh = false;
      return moving;
    },
  };
}

/* ── Jutsunami: six moves, in the print's own two inks ── */

export const MOVES = ['Shadow Clone', 'Rasengan', 'Chidori', 'Kamehameha', 'Unlimited Void', 'Gear Second'] as const;
const LASTS = [2.2, 2.4, 1.9, 2.8, 2.8, 2.4];
const CELL = 11;

async function jutsu(kit: Kit, tell: (s: GameState) => void, hear: (what: Heard) => void, quick: boolean): Promise<Game> {
  const [alone, clones] = await Promise.all([load('/projects/jutsunami/alone.png'), load('/projects/jutsunami/poster.png')]);
  const { c, texture } = easel(kit, 'jutsu');
  let state: Jutsu = { kind: 'jutsu', cast: [], doing: null };
  const say = (s: Partial<Jutsu>) => tell((state = { ...state, ...s }));
  // Light is drawn small and grey, then printed as dots, the way the picture was
  const [GW, GH] = [1760 / CELL, 990 / CELL];
  const plate = document.createElement('canvas');
  plate.width = GW;
  plate.height = GH;
  const p = plate.getContext('2d', { willReadFrequently: true })!;
  const HAND = [1122 / CELL, 575 / CELL] as const;
  let at = 0;
  let doing = -1;
  const glow = (x: number, y: number, r: number, a: number, core = 0.35) => {
    if (r <= 0 || a <= 0) return;
    const g = p.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(core, `rgba(255,255,255,${a * 0.85})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    p.fillStyle = g;
    p.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const noise = (n: number) => {
    const x = Math.sin(n * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };
  const line = (points: number[][], w: number, a: number) => {
    p.strokeStyle = `rgba(255,255,255,${a})`;
    p.lineWidth = w;
    p.lineJoin = 'round';
    p.beginPath();
    points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
    p.stroke();
  };
  /** Returns how dark the room goes */
  const light = (k: number, t: number): number => {
    const [hx, hy] = HAND;
    const end = clamp((1 - t) / 0.15);
    if (k === 0) {
      // Two puffs, and they are there
      for (const x of [30, 137]) {
        const grow = clamp(t / 0.16);
        const gone = 1 - clamp((t - 0.16) / 0.3);
        for (let i = 0; i < 9; i++) glow(x + (noise(i) - 0.5) * 30 * grow, 62 + (noise(i + 9) - 0.5) * 44 * grow, 15 * grow, gone * 0.9);
      }
      return 0;
    }
    if (k === 1) {
      const full = clamp(t / 0.3);
      const go = clamp((t - 0.62) / 0.3);
      const [x, y] = [hx + 4 + go * go * 60, hy - 9 - Math.sin(go * 2) * 9];
      const r = 11 * full * (1 + go);
      glow(x, y, r * 1.7, 0.55 * end);
      glow(x, y, r, end, 0.8);
      p.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 3; i++) {
        p.strokeStyle = 'rgba(0,0,0,0.85)';
        p.lineWidth = 1.1;
        p.beginPath();
        p.ellipse(x, y, r * 0.72, r * 0.26, t * 22 + (i * Math.PI) / 3, 0, 4.6);
        p.stroke();
      }
      p.globalCompositeOperation = 'source-over';
      return 0.2 * full * end;
    }
    if (k === 2) {
      // Re-drawn ten times a second at most: crackle, not a strobe
      const beat = Math.floor(t * 17);
      glow(hx + 2, hy - 5, 15 + noise(beat) * 3, 0.95 * end, 0.3);
      for (let b = 0; b < 9; b++) {
        const a = noise(beat * 9 + b) * Math.PI * 2;
        const long = 18 + noise(beat + b * 7) * 34;
        const points = Array.from({ length: 7 }, (_, i) => {
          const d = (long * i) / 6;
          const off = (noise(beat * 31 + b * 13 + i) - 0.5) * 11 * (i ? 1 : 0);
          return [hx + 2 + Math.cos(a) * d - Math.sin(a) * off, hy - 5 + Math.sin(a) * d + Math.cos(a) * off];
        });
        line(points, 1.5, 0.95 * end);
      }
      return 0.25 * end;
    }
    if (k === 3) {
      const charge = clamp(t / 0.42);
      const fire = clamp((t - 0.45) / 0.14);
      const [x, y] = [hx + 4, hy - 5];
      for (let i = 0; i < 16 && !fire; i++) {
        const a = i * 2.4;
        const d = ((1 - ((t * 2.4 + noise(i)) % 1)) * 34);
        glow(x + Math.cos(a) * d, y + Math.sin(a) * d, 2.4, 0.9);
      }
      glow(x, y, 8 + 11 * charge, end, 0.4);
      if (fire) {
        const wide = (11 + 1.6 * Math.sin(t * 60)) * end * Math.min(1, fire * 1.4);
        const far = x + (GW + 20 - x) * fire;
        for (const [w, a] of [[1.9, 0.35], [1.35, 0.6], [0.9, 1]]) {
          p.fillStyle = `rgba(255,255,255,${a * end})`;
          p.beginPath();
          p.roundRect(x, y - wide * w, far - x, wide * w * 2, wide * w);
          p.fill();
        }
        glow(x, y, 27, end, 0.5);
      }
      return 0.3 * charge * end;
    }
    if (k === 4) {
      // Everything, everywhere, all of it at once
      const open = ease(clamp(t / 0.35));
      const [x, y] = [80, 30];
      for (let i = 0; i < 90; i++) {
        const a = noise(i) * Math.PI * 2;
        const d = ((noise(i + 50) + t * 0.55) % 1) * 120 * open;
        line([[x + Math.cos(a) * d, y + Math.sin(a) * d], [x + Math.cos(a) * (d + 3 + d * 0.12), y + Math.sin(a) * (d + 3 + d * 0.12)]], 0.7 + d / 90, (0.35 + 0.6 * noise(i + 7)) * end);
      }
      p.strokeStyle = `rgba(255,255,255,${0.95 * end})`;
      p.lineWidth = 3;
      p.beginPath();
      p.ellipse(x, y, 62 * open, 24 * open, -0.12, 0, 7);
      p.stroke();
      p.lineWidth = 1.2;
      p.beginPath();
      p.ellipse(x, y, 70 * open, 29 * open, -0.12, 0, 7);
      p.stroke();
      return 0.62 * open * end;
    }
    // Steam
    for (let i = 0; i < 34; i++) {
      const u = (t * 1.5 + noise(i)) % 1;
      const from = 62 + noise(i + 20) * 50;
      glow(from + Math.sin(u * 6 + i) * 4 + (from - 87) * u * 0.7, 52 - u * 50 + noise(i + 40) * 22, 4 + 11 * u, 0.75 * (1 - u) * end * clamp(t * 5));
    }
    return 0;
  };
  const paint = () => {
    c.globalAlpha = 1;
    c.drawImage(alone, 0, 0, 1760, 990);
    const t = clamp(at);
    if (doing >= 0) {
      if (doing === 0 && t > 0.12) {
        const stay = clamp((1 - t) / 0.12);
        c.globalAlpha = Math.min(clamp((t - 0.12) / 0.1), stay);
        c.drawImage(clones, 0, 0, clones.width * (600 / 1760), clones.height, 0, 0, 600, 990);
        c.drawImage(clones, clones.width * (1290 / 1760), 0, clones.width * (470 / 1760), clones.height, 1290, 0, 470, 990);
        c.globalAlpha = 1;
      }
      p.clearRect(0, 0, GW, GH);
      const dark = light(doing, t);
      if (dark > 0.01) {
        c.fillStyle = `rgba(34,10,58,${dark})`;
        c.fillRect(0, 0, 1760, 990);
      }
      const { data } = p.getImageData(0, 0, GW, GH);
      c.fillStyle = '#f7dd6b';
      c.beginPath();
      for (let y = 0; y < GH; y++)
        for (let x = 0; x < GW; x++) {
          const a = data[(y * GW + x) * 4 + 3] / 255;
          if (a < 0.05) continue;
          const r = CELL * 0.74 * Math.sqrt(a);
          const cx = (x + (y % 2 ? 0.75 : 0.25)) * CELL;
          const cy = (y + 0.5) * CELL;
          c.moveTo(cx + r, cy);
          c.arc(cx, cy, r, 0, 6.284);
        }
      c.fill();
      c.fillStyle = '#f7dd6b';
      kit.wide(c, 96);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.lineWidth = 22;
      c.lineJoin = 'round';
      c.strokeStyle = '#3c1556';
      c.strokeText(MOVES[doing], 60, 930);
      c.fillText(MOVES[doing], 60, 930);
    } else if (!state.cast.length) {
      c.fillStyle = '#f7dd6b';
      kit.plain(c, 58, 800);
      c.textAlign = 'left';
      c.textBaseline = 'alphabetic';
      c.fillText('Touch to cast', 1240, 300);
    }
    texture.needsUpdate = true;
  };
  const act = (what: string, n = 0) => {
    if (what !== 'cast' || (doing >= 0 && at < 0.6 && !quick)) return;
    doing = n;
    at = quick ? (n === 3 ? 0.72 : 0.55) : 0;
    hear('cast');
    const move = MOVES[n];
    say({ doing: move, cast: state.cast.includes(move) ? state.cast : [...state.cast, move] });
    paint();
  };
  paint();
  return {
    texture,
    drags: false,
    hands: {
      down: () => {
        const left = MOVES.findIndex((m) => !state.cast.includes(m));
        act('cast', left < 0 ? Math.floor(Math.random() * MOVES.length) : left);
        return true;
      },
    },
    act,
    tick: (dt) => {
      if (doing < 0 || quick) return false;
      at += dt / LASTS[doing];
      if (at >= 1) {
        doing = -1;
        say({ doing: null });
      }
      paint();
      return doing >= 0;
    },
  };
}

const OPENING: Record<Play, GameState> = {
  hoops: { kind: 'hoops', taken: 0, made: 0, call: null, flying: false },
  match: { kind: 'match', at: 0, you: 0, model: 0, picked: null, over: false },
  jutsu: { kind: 'jutsu', cast: [], doing: null },
};
export async function startGame(play: Play, kit: Kit, tell: (s: GameState) => void, hear: (what: Heard) => void, quick: boolean) {
  const game = await { hoops, match, jutsu }[play](kit, tell, hear, quick);
  tell(OPENING[play]);
  return game;
}
