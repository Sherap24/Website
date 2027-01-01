/**
 * The museum's tune, played on the kind of voices an old handheld console had. It opens with the first sixteen
 * bars of Satie's Gymnopédie No. 1 (1888, in the public domain) and goes on into a little town theme of its own,
 * written for this site. No recording is used: the notes below are rendered once, then looped.
 */
const BEAT = 60 / 86;
const BAR = BEAT * 3;
const RATE = 24000;

const SCALE: Record<string, number> = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
/** 'F#5' → cycles a second */
export const hz = (note: string) => 440 * 2 ** ((SCALE[note[0]] + (note[1] === '#' ? 1 : 0) + (Number(note[note.length - 1]) - 4) * 12) / 12);

/** One string a bar. Each word is a note and how many beats it lasts. */
const PHRASE = ['-:1 F#5:1 A5:1', 'G5:1 F#5:1 C#5:1', 'B4:1 C#5:1 D5:1', 'A4:3'];
export const TUNE = [
  '', '', '', '',
  ...PHRASE, 'F#4:12', '', '', '',
  ...PHRASE,
  // The town
  'D5:1 E5:1 F#5:1', 'G5:2 F#5:1', 'E5:2 C#5:1', 'D5:1.5 E5:.5 A4:1',
  'B4:1 D5:1 G5:1', 'F#5:2 E5:1', 'E5:3', '-:1 A4:1 C#5:1',
  'D5:1 E5:1 F#5:1', 'A5:2 F#5:1', 'G5:1.5 F#5:.5 D5:1', 'F#5:3',
  'E5:1 G5:1 F#5:1', 'E5:2 D5:1', 'C#5:1.5 D5:.5 E5:1', 'D5:3',
];
/** Bass, then the chord over it */
const CHORDS: Record<string, [string, string[]]> = {
  G: ['G2', ['B3', 'D4', 'F#4']],
  D: ['D3', ['A3', 'C#4', 'F#4']],
  Bm: ['B2', ['A3', 'D4', 'F#4']],
  Em: ['E3', ['G3', 'B3', 'D4']],
  A: ['A2', ['G3', 'C#4', 'E4']],
  Fm: ['F#2', ['A3', 'C#4', 'E4']],
};
const ROOTS = 'G D G D G D G D G D G D G D G D Bm Em A D G Em A A Bm Fm G D Em G A D'.split(' ');
export const SECONDS = ROOTS.length * BAR;

async function render(Offline: typeof OfflineAudioContext) {
  const a = new Offline(1, Math.ceil((SECONDS + 3) * RATE), RATE);
  const out = a.createGain();
  const soft = a.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 3400;
  out.connect(soft).connect(a.destination);
  // A short echo, the cheap way those consoles made a room
  const late = a.createDelay(1);
  late.delayTime.value = BEAT * 0.75;
  const again = a.createGain();
  again.gain.value = 0.24;
  const wet = a.createGain();
  wet.gain.value = 0.3;
  late.connect(again).connect(late);
  late.connect(wet).connect(out);

  /** A pulse that is high for a quarter of the time: thin and a little nasal */
  const n = 24;
  const pulse = a.createPeriodicWave(
    new Float32Array(n),
    Float32Array.from({ length: n }, (_, k) => (k ? ((2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25)) / (1 + (k / 11) ** 2) : 0)),
  );
  const note = (f: number, at: number, long: number, loud: number, voice: 'lead' | 'chord' | 'bass') => {
    const o = a.createOscillator();
    if (voice === 'lead') o.setPeriodicWave(pulse);
    else o.type = 'triangle';
    o.frequency.value = f;
    const g = a.createGain();
    const end = at + long;
    const [rise, hold, fall] = voice === 'lead' ? [0.03, 0.5, 0.22] : voice === 'bass' ? [0.02, 0.45, 0.3] : [0.04, 0.35, 0.4];
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + rise);
    g.gain.setTargetAtTime(loud * hold, at + rise, 0.5);
    g.gain.setTargetAtTime(0, end - 0.05, fall / 3);
    if (voice === 'lead' && long > BEAT * 1.4) {
      // Long notes begin to waver once they have settled
      const sway = a.createOscillator();
      const deep = a.createGain();
      sway.frequency.value = 4.8;
      deep.gain.setValueAtTime(0, at + 0.35);
      deep.gain.linearRampToValueAtTime(f * 0.0038, at + 0.9);
      sway.connect(deep).connect(o.frequency);
      sway.start(at);
      sway.stop(end + fall);
    }
    o.connect(g).connect(out);
    if (voice === 'lead') g.connect(late);
    o.start(at);
    o.stop(end + fall * 2);
  };

  TUNE.forEach((bar, i) => {
    let at = i * BAR;
    for (const word of bar.split(' ').filter(Boolean)) {
      const [name, beats] = word.split(':');
      const long = Number(beats) * BEAT;
      if (name !== '-') note(hz(name), at, long * 0.96, 0.2, 'lead');
      at += long;
    }
  });
  ROOTS.forEach((root, i) => {
    const [bass, chord] = CHORDS[root];
    const at = i * BAR;
    note(hz(bass), at, BAR * 0.95, 0.3, 'bass');
    // Satie lays the chord down on the second beat. The town picks it apart.
    if (i < 16) chord.forEach((c) => note(hz(c), at + BEAT, BEAT * 1.9, 0.085, 'chord'));
    else [0, 1, 2, 1, 2].forEach((k, j) => note(hz(chord[k]), at + BEAT * (0.5 + j * 0.5), BEAT * 0.9, 0.11, 'chord'));
  });

  const long = await a.startRendering();
  // What still rings at the end runs on under the beginning, so the loop has no seam
  const d = long.getChannelData(0);
  const size = Math.round(SECONDS * RATE);
  for (let i = size; i < d.length; i++) d[i - size] += d[i];
  return d.subarray(0, size);
}

/** Ready to loop. Rendered the first time someone wants music. */
export async function tune(a: BaseAudioContext) {
  const d = await render(OfflineAudioContext);
  const b = a.createBuffer(1, d.length, RATE);
  b.getChannelData(0).set(d);
  return b;
}

/**
 * Siuuu: a hiss, an "ee" that slides into a long "oo", and a whole stand shouting it. Made from scratch, because
 * the famous recordings belong to broadcasters.
 */
export async function shout(a: BaseAudioContext) {
  const long = 2.3;
  const o = new OfflineAudioContext(1, long * RATE, RATE);
  const out = o.createGain();
  out.gain.value = 1;
  const room = o.createConvolver();
  const echo = o.createBuffer(1, RATE * 1.1, RATE);
  const e = echo.getChannelData(0);
  for (let i = 0; i < e.length; i++) e[i] = (Math.random() * 2 - 1) * Math.exp((-5.5 * i) / e.length) * 0.06;
  room.buffer = echo;
  const dry = o.createGain();
  dry.gain.value = 0.9;
  out.connect(dry).connect(o.destination);
  out.connect(room).connect(o.destination);

  const noise = o.createBuffer(1, RATE * long, RATE);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;

  // The hiss
  const s = o.createBufferSource();
  s.buffer = noise;
  const high = o.createBiquadFilter();
  high.type = 'bandpass';
  high.frequency.value = 6800;
  high.Q.value = 1.1;
  const sg = o.createGain();
  sg.gain.setValueAtTime(0, 0);
  sg.gain.linearRampToValueAtTime(0.34, 0.05);
  sg.gain.setValueAtTime(0.34, 0.1);
  sg.gain.linearRampToValueAtTime(0, 0.19);
  s.connect(high).connect(sg).connect(out);
  s.start();

  // Three mouths of different sizes, a few people behind each, one of them in front
  for (const [size, wait, loud, people] of [[1, 0, 1, 3], [1.1, 0.045, 0.5, 5], [0.93, 0.08, 0.5, 5]] as const) {
    const throat = o.createGain();
    throat.gain.value = 1;
    const t0 = 0.11 + wait;
    for (let p = 0; p < people; p++) {
      const f = (people === 3 ? 205 : 150 + Math.random() * 110) * (1 + (Math.random() - 0.5) * 0.03);
      const v = o.createOscillator();
      v.type = 'sawtooth';
      const late = people === 3 ? 0 : Math.random() * 0.07;
      v.frequency.setValueAtTime(f * 1.1, t0 + late);
      v.frequency.linearRampToValueAtTime(f * 1.5, t0 + late + 0.22);
      v.frequency.linearRampToValueAtTime(f * 1.42, t0 + late + 0.75);
      v.frequency.linearRampToValueAtTime(f * 0.95, t0 + late + 1.45);
      const g = o.createGain();
      g.gain.value = 0.3 / people;
      v.connect(g).connect(throat);
      v.start(t0 + late);
      v.stop(long);
    }
    const breath = o.createBufferSource();
    breath.buffer = noise;
    const bg = o.createGain();
    bg.gain.value = 0.035;
    breath.connect(bg).connect(throat);
    breath.start(t0);
    const shape = o.createGain();
    shape.gain.setValueAtTime(0, t0);
    shape.gain.linearRampToValueAtTime(loud, t0 + 0.07);
    shape.gain.setValueAtTime(loud, t0 + 0.95);
    shape.gain.exponentialRampToValueAtTime(0.001, t0 + 1.55);
    shape.connect(out);
    // "ee" to "oo": the second of the three resonances drops, and that is the whole difference
    for (const [ee, oo, eeLoud, ooLoud, q] of [[290, 330, 1, 1.5, 5], [2250, 820, 1.7, 0.9, 8], [2950, 2350, 1.1, 0.14, 8]] as const) {
      const r = o.createBiquadFilter();
      r.type = 'bandpass';
      r.Q.value = q;
      r.frequency.setValueAtTime(ee * size, t0 + 0.14);
      r.frequency.exponentialRampToValueAtTime(oo * size, t0 + 0.34);
      const g = o.createGain();
      g.gain.setValueAtTime(eeLoud, t0 + 0.14);
      g.gain.linearRampToValueAtTime(ooLoud, t0 + 0.34);
      throat.connect(r).connect(g).connect(shape);
    }
  }
  const made = await o.startRendering();
  const d = made.getChannelData(0);
  let top = 0;
  for (const x of d) top = Math.max(top, Math.abs(x));
  const b = a.createBuffer(1, d.length, RATE);
  const bd = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) bd[i] = d[i] / top;
  return b;
}
