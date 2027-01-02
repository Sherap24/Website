import { stats } from '@/content/stats';
import { pieceById } from './plan';

const { construction, basketball } = stats;

/**
 * The glass case on the front desk. Each number is printed on the label of a real work, so looking for the
 * answers is a tour of the things worth knowing. The first one is already turned.
 */
export type Lock = { id: string; work: string; ask: string; /** Printed in front of the dial */ before?: string; answer: string; given?: true };
export const LOCKS: Lock[] = [
  { id: 'shirt', work: 'off-2', ask: 'The number on my red shirt', answer: '07', given: true },
  { id: 'research', work: 'research-0', ask: 'How accurate my construction model is, in percent', answer: construction.accuracyPercent.replace('%', '') },
  { id: 'projects', work: 'projects-0', ask: `Balls Airball spotted near the rim, out of ${basketball.balls.total}`, answer: String(basketball.balls.found) },
  { id: 'degrees', work: 'degrees-1', ask: 'The year I graduate', before: '20', answer: '27' },
];

export const given = LOCKS.filter((l) => l.given).map((l) => l.id);
export const isOpen = (got: string[]) => LOCKS.every((l) => got.includes(l.id));
/** The number a work's label gives away, if it is still wanted */
export const lockFor = (work: string, got: string[]) => LOCKS.find((l) => l.work === work && !got.includes(l.id));
export const titleOf = (l: Lock) => pieceById(l.work)!.exhibit.title;
