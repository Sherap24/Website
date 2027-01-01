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

const LOUD = 0.24;
let band: GainNode | null = null;
let wanted = false;
const volume = (to: number, over: number) => {
  if (!band || !context) return;
  const now = context.currentTime;
  band.gain.cancelScheduledValues(now);
  band.gain.setValueAtTime(band.gain.value, now);
  band.gain.linearRampToValueAtTime(to, now + over);
};
const music = (on: boolean) => {
  wanted = on;
  if (!on) return volume(0, 0.4);
  const a = audio();
  if (band) return volume(LOUD, 1.2);
  const g = (band = a.createGain());
  g.gain.value = 0;
  g.connect(a.destination);
  tune(a)
    .then((buffer) => {
      const from = a.createBufferSource();
      from.buffer = buffer;
      from.loop = true;
      from.connect(g);
      from.start();
      if (wanted) volume(LOUD, 1.5);
    })
    .catch(() => (band = null));
};
/** Steps back for a moment, so something else can be heard */
let back = 0;
const duck = (seconds: number) => {
  if (!band || !wanted) return;
  volume(LOUD * 0.2, 0.12);
  window.clearTimeout(back);
  back = window.setTimeout(() => wanted && volume(LOUD, 1.2), seconds * 1000);
};

let crowd: Promise<AudioBuffer> | null = null;
const siu = async () => {
  const a = audio();
  const buffer = await (crowd ??= shout(a));
  duck(2);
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
