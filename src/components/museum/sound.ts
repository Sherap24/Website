/**
 * Every sound in the museum is made here, out of nothing, the moment it is needed. Nothing plays until a visitor
 * turns sound on or picks up the guitar.
 */
let context: AudioContext | null = null;
const audio = () => {
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  return context;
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
  step: () => sound.on && puff(0.09, 420, 0.05),
  kick: () => sound.on && (thump(170, 0.5), puff(0.05, 1400, 0.12)),
  wall: () => sound.on && thump(120, 0.4),
  net: () => sound.on && puff(0.35, 2600, 0.14, 'bandpass'),
  saved: () => sound.on && thump(220, 0.45),
  /** The guitar asks for itself, so it plays whether or not the rest is on */
  string: (i: number) => pluck(STRINGS[i].hz),
  strum: (frets: number[]) => frets.forEach((f, i) => f >= 0 && pluck(STRINGS[i].hz * 2 ** (f / 12), i * 0.045)),
};
/** G, D, Em, C: most of the songs anyone knows */
export const CHORDS = [
  [3, 2, 0, 0, 0, 3],
  [-1, -1, 0, 2, 3, 2],
  [0, 2, 2, 0, 0, 0],
  [-1, 3, 2, 0, 1, 0],
];
