import { boss } from './boss';
import type { Heard } from './games';
import { shout, tune } from './music';

/**
 * Every sound in the museum is made here, out of nothing. Nothing plays until a visitor walks in with music, turns
 * sound on, picks up the guitar or steps up to the number 7 shirt.
 */
let context: AudioContext | null = null;
const audio = () => {
  if (!context) {
    const made = (context = new AudioContext());
    // Another tab, another room
    document.addEventListener('visibilitychange', () => void (document.hidden ? made.suspend() : made.resume()).catch(() => {}));
  }
  if (context.state === 'suspended' && !document.hidden) void context.resume();
  return context;
};

/* ── The tune ── */

/** The calm tune everywhere, and the other one behind the curtain */
type Band = { loud: number; make: (a: AudioContext) => Promise<AudioBuffer>; gain?: GainNode; buffer?: Promise<AudioBuffer>; from?: AudioBufferSourceNode };
const bands: Record<'calm' | 'boss', Band> = { calm: { loud: 0.24, make: tune }, boss: { loud: 0.27, make: boss } };
let playing: 'calm' | 'boss' = 'calm';
let wanted = false;
const volume = (band: Band, to: number, over: number) => {
  if (!band.gain || !context) return;
  const { gain } = band.gain;
  const now = context.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(gain.value, now);
  gain.linearRampToValueAtTime(to, now + over);
};
const load = (band: Band) => {
  const made = (band.buffer ??= band.make(audio()));
  made.catch(() => (band.buffer = undefined));
  return made;
};
/** Brings one in. The boss starts from the top every time. */
const bring = async (name: 'calm' | 'boss', over: number) => {
  const band = bands[name];
  const a = audio();
  const buffer = await load(band).catch(() => null);
  if (!buffer || !wanted || playing !== name) return;
  if (!band.gain) {
    band.gain = a.createGain();
    band.gain.gain.value = 0;
    band.gain.connect(a.destination);
  }
  if (!band.from || name === 'boss') {
    band.from?.stop();
    band.from = a.createBufferSource();
    band.from.buffer = buffer;
    band.from.loop = true;
    band.from.connect(band.gain);
    band.from.start();
  }
  volume(band, band.loud, over);
  // The boss gets ready behind the curtain
  if (name === 'calm' && !bands.boss.buffer) window.setTimeout(() => void load(bands.boss).catch(() => {}), 3000);
};
const music = (on: boolean) => {
  if (on === wanted) return;
  wanted = on;
  if (on) void bring(playing, 1.3);
  else for (const band of Object.values(bands)) volume(band, 0, 0.4);
};
/** Changes the music for the room */
const mood = (name: 'calm' | 'boss') => {
  if (name === playing) return;
  volume(bands[playing], 0, name === 'boss' ? 0.5 : 1);
  playing = name;
  if (wanted) void bring(name, name === 'boss' ? 0.25 : 2);
};
/** Steps back for a moment, so something else can be heard */
let back = 0;
const duck = (seconds: number) => {
  if (!wanted) return;
  const band = bands[playing];
  volume(band, band.loud * 0.2, 0.12);
  window.clearTimeout(back);
  back = window.setTimeout(() => wanted && volume(bands[playing], bands[playing].loud, 1.2), seconds * 1000);
};

/**
 * Asahi's own shout goes here once it is recorded: put the file in public/museum and write its address, for example
 * '/museum/siuuu.m4a'. Until then the crowd is made in code.
 */
const RECORDING: string | null = null;
const shouted = async (a: AudioContext) => {
  if (!RECORDING) return shout(a);
  try {
    return await a.decodeAudioData(await (await fetch(RECORDING)).arrayBuffer());
  } catch {
    return shout(a);
  }
};
let crowd: Promise<AudioBuffer> | null = null;
const siu = async () => {
  const a = audio();
  const buffer = await (crowd ??= shouted(a));
  duck(buffer.duration);
  const from = a.createBufferSource();
  from.buffer = buffer;
  const g = a.createGain();
  g.gain.value = 0.55;
  from.connect(g).connect(a.destination);
  from.start();
};
/** A few notes in the tune's own voice */
const chime = (notes: number[], gap: number) => {
  const a = audio();
  notes.forEach((f, i) => {
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.value = f;
    const at = a.currentTime + i * gap;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.22, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.5);
    o.connect(g).connect(a.destination);
    o.start(at);
    o.stop(at + 0.55);
  });
};

const hiss = (seconds: number) => {
  const a = audio();
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * seconds), a.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
};

/** A puff of noise through a filter: a step, a net */
const puff = (seconds: number, pitch: number, loud: number, type: BiquadFilterType = 'lowpass') => {
  const a = audio();
  const from = a.createBufferSource();
  from.buffer = hiss(seconds);
  const filter = a.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = pitch;
  const gain = a.createGain();
  gain.gain.setValueAtTime(loud, a.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + seconds);
  from.connect(filter).connect(gain).connect(a.destination);
  from.start();
};

const thump = (pitch: number, loud: number) => {
  const a = audio();
  const o = a.createOscillator();
  const g = a.createGain();
  o.frequency.setValueAtTime(pitch, a.currentTime);
  o.frequency.exponentialRampToValueAtTime(pitch * 0.4, a.currentTime + 0.12);
  g.gain.setValueAtTime(loud, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.18);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + 0.2);
};

/** One voice that slides from a pitch to another */
const sweep = (from: number, to: number, seconds: number, loud: number, type: OscillatorType = 'triangle') => {
  const a = audio();
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  const now = a.currentTime;
  o.frequency.setValueAtTime(from, now);
  o.frequency.exponentialRampToValueAtTime(to, now + seconds);
  g.gain.setValueAtTime(0, now);
  g.gain.linearRampToValueAtTime(loud, now + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  o.connect(g).connect(a.destination);
  o.start(now);
  o.stop(now + seconds + 0.05);
};
/** A drum roll that swells, and a cymbal at the end of it */
const roll = () => {
  const a = audio();
  const now = a.currentTime;
  const noise = hiss(2.4);
  const hit = (at: number, loud: number, long: number, pitch: number, type: BiquadFilterType) => {
    const from = a.createBufferSource();
    from.buffer = noise;
    const f = a.createBiquadFilter();
    f.type = type;
    f.frequency.value = pitch;
    const g = a.createGain();
    g.gain.setValueAtTime(loud, now + at);
    g.gain.exponentialRampToValueAtTime(0.0001, now + at + long);
    from.connect(f).connect(g).connect(a.destination);
    from.start(now + at, (at * 0.7) % 0.4, long);
  };
  for (let k = 0; k < 24; k++) hit(k * 0.042, 0.03 + 0.008 * k, 0.07, 900, 'bandpass');
  hit(1.02, 0.22, 1.3, 4200, 'highpass');
};

const HEARD: Record<Heard, () => void> = {
  knock: () => (thump(330, 0.28), puff(0.03, 2400, 0.1)),
  vanish: () => (puff(0.4, 3200, 0.12, 'bandpass'), sweep(1500, 240, 0.45, 0.12)),
  mate: () => (duck(1.6), chime([587.33, 739.99, 880, 1174.66, 1479.98], 0.09)),
  nope: () => chime([220, 174.61], 0.12),
  throw: () => puff(0.16, 900, 0.1, 'bandpass'),
  net: () => (puff(0.3, 2600, 0.16, 'bandpass'), chime([880, 1174.66], 0.08)),
  rim: () => (sweep(620, 560, 0.4, 0.14, 'square'), thump(300, 0.2)),
  whistle: () => (sweep(2300, 2250, 0.13, 0.05, 'square'), window.setTimeout(() => sweep(2300, 2200, 0.3, 0.05, 'square'), 170)),
  cast: () => (sweep(160, 1100, 0.7, 0.13, 'sawtooth'), puff(0.9, 700, 0.14)),
};

/** The six strings, low to high */
export const STRINGS = [
  { name: 'E', hz: 82.41 },
  { name: 'A', hz: 110 },
  { name: 'D', hz: 146.83 },
  { name: 'G', hz: 196 },
  { name: 'B', hz: 246.94 },
  { name: 'e', hz: 329.63 },
];

/** A plucked string: a burst of noise going round a loop as long as the note, losing its edge on every lap */
const pluck = (hz: number, after = 0) => {
  const a = audio();
  const rate = a.sampleRate;
  const lap = Math.round(rate / hz);
  const buffer = a.createBuffer(1, rate * 2.6, rate);
  const d = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < lap; i++) d[i] = last = 0.55 * (Math.random() * 2 - 1) + 0.45 * last;
  for (let i = lap; i < d.length; i++) d[i] = 0.4985 * (d[i - lap] + d[Math.max(0, i - lap - 1)]);
  for (let i = d.length - 4000; i < d.length; i++) d[i] *= (d.length - i) / 4000;
  const from = a.createBufferSource();
  from.buffer = buffer;
  const body = a.createBiquadFilter();
  body.type = 'peaking';
  body.frequency.value = 210;
  body.gain.value = 5;
  const gain = a.createGain();
  gain.gain.value = 0.34;
  from.connect(body).connect(gain).connect(a.destination);
  from.start(a.currentTime + after);
};

export const sound = {
  on: false,
  /** The visitor asked for quiet, which is not the same as not having said */
  hushed: false,
  music,
  mood,
  curtain: () => sound.on && roll(),
  heard: (what: Heard) => sound.on && HEARD[what](),
  /** Stepping up to the shirt is asking for it. The button under the picture works even after asking for quiet. */
  siu: (asked = false) => void ((asked || !sound.hushed) && siu().catch(() => {})),
  right: () => sound.on && chime([587.33, 880], 0.09),
  opened: () => sound.on && (duck(1.6), chime([587.33, 739.99, 880, 1174.66, 1479.98], 0.11)),
  step: () => sound.on && puff(0.09, 420, 0.05),
  kick: () => sound.on && (thump(170, 0.5), puff(0.05, 1400, 0.12)),
  wall: () => sound.on && thump(120, 0.4),
  net: () => sound.on && puff(0.35, 2600, 0.14, 'bandpass'),
  saved: () => sound.on && thump(220, 0.45),
  /** The guitar asks for itself, so it plays whether or not the rest is on */
  string: (i: number) => (duck(2.5), pluck(STRINGS[i].hz)),
  strum: (frets: number[]) => (duck(3), frets.forEach((f, i) => f >= 0 && pluck(STRINGS[i].hz * 2 ** (f / 12), i * 0.045))),
};
/** G, D, Em, C: most of the songs anyone knows */
export const CHORDS = [
  [3, 2, 0, 0, 0, 3],
  [-1, -1, 0, 2, 3, 2],
  [0, 2, 2, 0, 0, 0],
  [-1, 3, 2, 0, 1, 0],
];
