import { rooms } from '@/content/gallery';
import { stats } from '@/content/stats';
import { LOCKS, given } from './lock';
import { pieceById } from './plan';
import { PUZZLES } from './puzzles';

/**
 * Pass the ball: one football goes round every room and out to the goal in the garden. Each kick comes off the wall
 * under one real work, and the guide says the one thing worth knowing about it.
 */
const { construction, basketball } = stats;

export const LINES: Record<string, { work: string; line: string }> = {
  research: { work: 'research-0', line: `It reads what a worker is doing from body pose. ${construction.accuracyPercent} accuracy on ${construction.testVideos} videos of people it had never seen.` },
  projects: { work: 'projects-0', line: `It spotted ${basketball.balls.found} of ${basketball.balls.total} balls near the rim.` },
  trophies: { work: 'trophies-0', line: 'Our debate team won nationals in 2024 and 2025.' },
  work: { work: 'work-1', line: 'Quant intern in Kathmandu, May to August 2024.' },
  off: { work: 'off-2', line: 'SIUUU!!!' },
  degrees: { work: 'degrees-1', line: 'Two majors, one graduation. Expected May 2027.' },
};

/** `done` once the penalties have been taken. `got` are the case's numbers: see lock.ts. */
export type Visit = { seen: string[]; passed: string[]; ball: string; done: boolean; got: string[]; /** Chess puzzles */ solved: string[] };
export const START: Visit = { seen: [], passed: [], ball: 'hall', done: false, got: given, solved: [] };

/** Where the ball goes from here: the next room it hasn't been in, and the goal after the last one */
export const nextFor = (passed: string[]) => rooms.find((r) => !passed.includes(r.id))?.id ?? 'garden';

/** What the ball hit, for the report. The shirt in Off hours was only for fun. */
export const worksHit = (passed: string[]) =>
  passed.flatMap((id) => {
    const work = id !== 'off' && id in LINES && pieceById(LINES[id].work);
    return work ? [{ work, line: LINES[id].line }] : [];
  });

const KEY = 'museum-visit';
const known = new Set(['hall', 'garden', ...rooms.map((r) => r.id)]);
const list = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((id): id is string => known.has(id)))] : []);

export function recall(): Visit {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    const passed = list(v.passed).filter((id) => id in LINES);
    const got = LOCKS.map((l) => l.id).filter((id) => given.includes(id) || (Array.isArray(v.got) && v.got.includes(id)));
    return { seen: list(v.seen), passed, ball: known.has(v.ball) ? v.ball : 'hall', done: v.done === true, got, solved: PUZZLES.map((p) => p.id).filter((id) => Array.isArray(v.solved) && v.solved.includes(id)) };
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
