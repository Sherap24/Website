import { readFileSync } from 'node:fs';
import path from 'node:path';
import { guideNotes, NAMES } from '@/content/guide';
import type { Note } from '@/content/guide-starters';
import { alike, meaning, unpack } from './meaning';
import { subjectOf, words } from './search';

/**
 * Finds the note that answers a question: first by meaning, then nudged by shared words and by which project is being
 * talked about. Server only. If this can't run, the page falls back to the word search in search.ts.
 *
 * The vectors of every way of asking are made ahead of time by `npm run guide:check`. A way of asking that isn't in
 * that file yet is worked out when it is first needed, so a forgotten run makes the guide slower, not wrong.
 */
export const INDEX = path.join(process.cwd(), 'models/guide/index.json');

export const DIALS = { answer: 0.2, shared: 0.25, about: 0.12, sure: 0.5 };

type Doc = { note: Note; ways: { text: string; words: Set<string> }[] };
const docs: Doc[] = guideNotes.map((note) => ({
  note,
  ways: note.asks.split(' | ').map((text) => ({ text, words: new Set(words(text)) })),
}));
/** Every text the index needs to hold */
export const texts = () => [...new Set([...Object.values(NAMES).flat(), ...docs.flatMap((d) => [...d.ways.map((w) => w.text), d.note.answer])])];

let stored: Map<string, Float32Array> | null = null;
async function vector(text: string) {
  stored ??= (() => {
    try {
      const file: Record<string, string> = JSON.parse(readFileSync(INDEX, 'utf8'));
      return new Map(Object.entries(file).map(([t, v]) => [t, unpack(v)]));
    } catch {
      return new Map();
    }
  })();
  const have = stored.get(text);
  if (have) return have;
  const made = await meaning(text);
  stored.set(text, made);
  return made;
}

const seen = new Map<string, number>();
for (const d of docs) for (const w of new Set(d.ways.flatMap((way) => [...way.words]))) seen.set(w, (seen.get(w) ?? 0) + 1);
const rarity = (w: string) => Math.log(1 + (docs.length + 0.5) / ((seen.get(w) ?? 0) + 0.5));
const weight = (list: Iterable<string>) => [...list].reduce((n, w) => n + rarity(w), 0);
/** What is left of a question about Airball once the Airball is taken out */
const without = (v: Float32Array, name: Float32Array) => {
  const along = alike(v, name);
  const rest = v.map((x, i) => x - along * name[i]);
  const norm = Math.hypot(...rest) || 1;
  return rest.map((x) => x / norm);
};
const bare = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]+/g, '').trim();

export type Found = { note: Note; score: number };

/** The notes closest to a question, best first. `topic` is the project the last answer was about. */
export async function closest(question: string, topic?: string, dials = DIALS): Promise<Found[]> {
  const named = subjectOf(question);
  const follows = !named && topic && NAMES[topic] && /\b(it|its|they|them|their)\b/i.test(question);
  const said = follows ? question.replace(/\b(it|its|they|them|their)\b/i, NAMES[topic][0]) : question;
  const about = named ?? (follows ? topic : undefined);
  const exact = docs.find((d) => d.ways.some((w) => bare(w.text) === bare(said)));

  const asked = await meaning(said);
  // Everything about one project sounds like that project, so compare what else the question says
  const names = about ? await Promise.all(NAMES[about].map(vector)) : [];
  const rest = (v: Float32Array) => names.reduce(without, v);
  const askedRest = rest(asked);
  const mine = new Set(words(said));
  const whole = weight(mine);
  const found: Found[] = [];
  for (const d of docs) {
    let best = -1;
    const inside = about && d.note.about === about;
    for (const way of d.ways) {
      const both = weight([...mine].filter((w) => way.words.has(w)));
      const shared = both ? (2 * both) / (whole + weight(way.words)) : 0;
      const v = await vector(way.text);
      const like = inside ? (alike(asked, v) + alike(askedRest, rest(v))) / 2 : alike(asked, v);
      best = Math.max(best, like + dials.shared * shared);
    }
    let score = best + dials.answer * alike(asked, await vector(d.note.answer));
    if (about && d.note.about) score += d.note.about === about ? dials.about : -dials.about;
    found.push({ note: d.note, score: d === exact ? 2 : score });
  }
  return found.sort((a, b) => b.score - a.score);
}
