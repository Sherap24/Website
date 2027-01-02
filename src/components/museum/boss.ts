import { hz } from './music';

/**
 * What plays behind the curtain: "In the Hall of the Mountain King" (Grieg, 1875, in the public domain), played by a
 * small games console that means it. It creeps in low, picks up drums, and ends at full tilt before it goes round.
 * No recording is used. The notes are rendered once.
 */
const BEAT = 60 / 152;
const BAR = BEAT * 4;
const RATE = 24000;

/** Each word is a note and its length in eighths */
const A = ['B3 C#4 D4 E4 F#4 D4 F#4:2', 'F4 C#4 F4:2 E4 C4 E4:2', 'B3 C#4 D4 E4 F#4 D4 F#4 B4', 'A4 F#4 D4 F#4 A4:4'];
const B = ['F#4 G#4 A#4 B4 C#5 A#4 C#5:2', 'D5 A#4 D5:2 C#5 A#4 C#5:2', 'F#4 G#4 A#4 B4 C#5 A#4 C#5:2', 'D5 A#4 D5:2 C#5:4'];
/** Two bass notes a bar, which the left hand hops between octaves of */
const LOW_A = ['B1 B1', 'C#2 C2', 'B1 B1', 'D2 D2'];
const LOW_B = ['F#1 F#1', 'F#1 F#1', 'F#1 F#1', 'F#1 F#1'];
/** What the second voice holds under the tune: a third below, more or less */
const UNDER_A = ['D4 F#4', 'G#4 G4', 'D4 F#4', 'F#4 D4'];
const UNDER_B = ['A#3 C#4', 'D4 C#4', 'A#3 C#4', 'D4 C#4'];
type Part = { tune: string[]; low: string[]; under: string[]; lift: number; drums: 0 | 1 | 2 | 3; loud: number; two?: true };
const SONG: Part[] = [
  { tune: A, low: LOW_A, under: UNDER_A, lift: -1, drums: 0, loud: 0.8 },
  { tune: A, low: LOW_A, under: UNDER_A, lift: 0, drums: 1, loud: 0.85 },
  { tune: B, low: LOW_B, under: UNDER_B, lift: 0, drums: 2, loud: 0.9 },
  { tune: B, low: LOW_B, under: UNDER_B, lift: 0, drums: 2, loud: 1, two: true },
  { tune: A, low: LOW_A, under: UNDER_A, lift: 1, drums: 3, loud: 1, two: true },
  { tune: A, low: LOW_A, under: UNDER_A, lift: 1, drums: 3, loud: 1, two: true },
  { tune: B, low: LOW_B, under: UNDER_B, lift: 0, drums: 3, loud: 1, two: true },
];
export const BOSS_SECONDS = SONG.length * 4 * BAR;

export async function boss(a: BaseAudioContext) {
  const o = new OfflineAudioContext(1, Math.ceil((BOSS_SECONDS + 1) * RATE), RATE);
  const out = o.createGain();
  const press = o.createDynamicsCompressor();
  press.threshold.value = -16;
  press.ratio.value = 5;
  const soft = o.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 5200;
  out.connect(soft).connect(press).connect(o.destination);

  const wave = (share: number) => {
    const n = 26;
    return o.createPeriodicWave(new Float32Array(n), Float32Array.from({ length: n }, (_, k) => (k ? ((2 / (k * Math.PI)) * Math.sin(k * Math.PI * share)) / (1 + (k / 13) ** 2) : 0)));
  };
  const [thin, full] = [wave(0.25), wave(0.5)];
  const note = (f: number, at: number, long: number, loud: number, voice: PeriodicWave | null) => {
    const s = o.createOscillator();
    if (voice) s.setPeriodicWave(voice);
    else s.type = 'triangle';
    s.frequency.value = f;
    const g = o.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud, at + 0.008);
    g.gain.setTargetAtTime(loud * 0.45, at + 0.02, 0.09);
    g.gain.setTargetAtTime(0, at + long, 0.018);
    s.connect(g).connect(out);
    s.start(at);
    s.stop(at + long + 0.12);
  };
  const hiss = o.createBuffer(1, RATE, RATE);
  const h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  const noise = (at: number, long: number, loud: number, above: number) => {
    const s = o.createBufferSource();
    s.buffer = hiss;
    const f = o.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = above;
    const g = o.createGain();
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + long);
    s.connect(f).connect(g).connect(out);
    s.start(at, (at * 7.3) % 0.5, long);
  };
  const kick = (at: number, loud: number) => {
    const s = o.createOscillator();
    s.frequency.setValueAtTime(150, at);
    s.frequency.exponentialRampToValueAtTime(42, at + 0.13);
    const g = o.createGain();
    g.gain.setValueAtTime(loud, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
    s.connect(g).connect(out);
    s.start(at);
    s.stop(at + 0.22);
  };

  SONG.forEach((part, p) => {
    for (let bar = 0; bar < 4; bar++) {
      const from = (p * 4 + bar) * BAR;
      let at = from;
      for (const word of part.tune[bar].split(' ')) {
        const [name, eighths] = word.split(':');
        const long = (Number(eighths ?? 1) * BEAT) / 2;
        const f = hz(name) * 2 ** part.lift;
        note(f, at, long * 0.72, 0.2 * part.loud, thin);
        if (part.two) note(f / 2, at, long * 0.72, 0.09, full);
        at += long;
      }
      part.low[bar].split(' ').forEach((low, half) => {
        for (let k = 0; k < 4; k++) {
          const t = from + (half * 2 + k / 2) * BEAT;
          if (part.drums || k % 2 === 0) note(hz(low) * (k % 2 ? 4 : 2), t, BEAT * 0.38, 0.34, null);
        }
      });
      if (part.two)
        part.under[bar].split(' ').forEach((u, half) => {
          for (const k of [0.5, 1, 1.5]) note(hz(u), from + (half * 2 + k) * BEAT, BEAT * 0.3, 0.07, full);
        });
      const d = part.drums;
      for (let b = 0; b < 4; b++) {
        const t = from + b * BEAT;
        if (d && (b % 2 === 0 || d === 3)) kick(t, 0.5);
        if (d > 1 && b % 2) noise(t, 0.16, 0.24, 1400);
        if (d) noise(t + BEAT / 2, 0.04, 0.09, 6500);
        if (d === 3) noise(t, 0.03, 0.06, 7000);
      }
      // A fill at the end of each part
      if (bar === 3) for (let k = 0; k < 6; k++) noise(from + 2.5 * BEAT + (k * BEAT) / 4, 0.07, 0.07 + k * 0.03, 1100);
    }
    if (p) noise(p * 4 * BAR, 0.9, 0.13, 5000);
  });
  const made = (await o.startRendering()).getChannelData(0);
  const size = Math.round(BOSS_SECONDS * RATE);
  const b = a.createBuffer(1, size, RATE);
  const d = b.getChannelData(0);
  d.set(made.subarray(0, size));
  for (let i = size; i < made.length; i++) d[i - size] += made[i];
  let top = 0;
  for (const x of d) top = Math.max(top, Math.abs(x));
  for (let i = 0; i < d.length; i++) d[i] *= 0.9 / top;
  return b;
}
