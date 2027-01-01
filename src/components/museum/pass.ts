import { rooms } from '@/content/gallery';
import { stats } from '@/content/stats';
import { pieceById } from './plan';

/**
 * Pass the ball: one football goes round every room and out to the goal in the garden. Each kick comes off the wall
 * under one real work, and the guide says the one thing worth knowing about it.
 */
const { construction, basketball } = stats;

export const LINES: Record<string, { work: string; line: string }> = {
  research: { work: 'research-0', line: `${construction.accuracyPercent} accuracy on ${construction.testVideos} videos of people it had never seen.` },
  projects: { work: 'projects-0', line: `It spotted ${basketball.balls.found} of ${basketball.balls.total} balls near the rim.` },
  trophies: { work: 'trophies-0', line: 'Two national debate titles, 2024 and 2025.' },
  work: { work: 'work-1', line: 'Quant intern in Kathmandu, May to August 2024.' },
  off: { work: 'off-2', line: 'The shirt says Ronaldo. That kick said you.' },
  degrees: { work: 'degrees-1', line: 'Computer science and math. Expected May 2027.' },
};

export type Visit = { seen: string[]; passed: string[]; ball: string };
export const START: Visit = { seen: [], passed: [], ball: 'hall' };

/** Where the ball goes from here: the next room it hasn't been in, and the goal after the last one */
export const nextFor = (passed: string[]) => rooms.find((r) => !passed.includes(r.id))?.id ?? 'garden';

export const worksHit = (passed: string[]) => passed.flatMap((id) => pieceById(LINES[id]?.work) ?? []);

const KEY = 'museum-visit';
const known = new Set(['hall', 'garden', ...rooms.map((r) => r.id)]);
const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((id): id is string => known.has(id)))] : []);

export function recall(): Visit {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const passed = list(v.passed).filter((id) => id in LINES);
    return { seen: list(v.seen), passed, ball: known.has(v.ball) ? v.ball : 'hall' };
  } catch {
    return START;
  }
}
export function remember(v: Visit) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {
    // Private windows may refuse. The visit just starts afresh next time.
  }
}
