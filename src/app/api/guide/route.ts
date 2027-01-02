import { GUIDE_WITH_AI } from '@/content/guide';
import { closest, DIALS } from '@/lib/guide';
import { write, writing } from '@/lib/write';

export const runtime = 'nodejs';
export const maxDuration = 20;

/** Questions in the last minute, by address. Kept in memory only, and gone when the server sleeps. */
const lately = new Map<string, number[]>();
const MOST = 20;
const busy = (who: string) => {
  const now = Date.now();
  const mine = [...(lately.get(who) ?? []).filter((t) => now - t < 60_000), now];
  if (lately.size > 500) lately.clear();
  lately.set(who, mine);
  return mine.length > MOST;
};

/** POST { question, about? } gives back a note, or a few near ones. Questions are never stored or logged. */
export async function POST(request: Request) {
  if (Number(request.headers.get('content-length')) > 2000) return Response.json({ error: 'Too long' }, { status: 413 });
  const body = await request.json().catch(() => null);
  const question = typeof body?.question === 'string' ? body.question.trim().slice(0, 300) : '';
  if (!question) return Response.json({ error: 'No question' }, { status: 400 });
  if (busy(request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'here')) return Response.json({ error: 'Slow down' }, { status: 429 });

  const found = await closest(question, typeof body.about === 'string' ? body.about : undefined);
  const [best] = found;
  const sure = best.score >= DIALS.sure;
  const near = found
    .slice(sure ? 1 : 0, 8)
    .filter((f) => !f.note.fixed && f.score > (sure ? best.score - 0.06 : 0.3))
    .slice(0, sure ? 2 : 3)
    .map((f) => f.note.asks.split(' | ')[0]);

  // Small talk, pay and the like are always answered word for word
  if (!(sure && best.note.fixed)) {
    const text = await write(question, found.slice(0, 6).map((f) => f.note));
    if (text) return Response.json({ note: { ...(sure ? best.note : { ...best.note, about: undefined }), answer: text, more: undefined }, written: true, near: [] });
  }
  const note = best.note.id === 'guide' && writing() ? { ...best.note, answer: GUIDE_WITH_AI } : best.note;
  return Response.json({ note: sure ? note : null, near });
}
