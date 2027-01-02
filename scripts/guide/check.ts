/** Rebuilds the guide's index and asks it every question in questions.ts. Run with `npm run guide:check`. */
import { writeFileSync } from 'node:fs';
import { guideNotes } from '@/content/guide';
import { closest, DIALS, INDEX, texts } from '@/lib/guide';
import { meaning, pack } from '@/lib/meaning';
import { createSearch } from '@/lib/search';
import { held, outside, tune, visitors } from './questions';

async function main() {
  const index: Record<string, string> = {};
  for (const text of texts()) index[text] = pack(await meaning(text));
  writeFileSync(INDEX, JSON.stringify(index));
  console.log(`${Object.keys(index).length} texts in the index`);

  const ids = new Set(guideNotes.map((n) => n.id));
  const byWords = createSearch(guideNotes);
  for (const [name, set] of Object.entries({ tune, held, outside })) {
    let right = 0;
    let near = 0;
    let old = 0;
    let refused = 0;
    let silent = 0;
    const answerable = set.filter((pair) => pair[1].length).length;
    for (const [question, good] of set) {
      for (const id of good) if (!ids.has(id)) throw new Error(`No note called ${id}`);
      const found = await closest(question);
      const top = found[0].score >= DIALS.sure ? found[0].note.id : null;
      const line = found.slice(0, 3).map((f) => `${f.note.id} ${f.score.toFixed(2)}`).join(', ');
      if (!good.length) {
        if (top && !['ask-asahi', 'off-topic'].includes(top)) console.log(`  should refuse: ${question} -> ${line}`);
        else refused++;
        continue;
      }
      if (good.includes(byWords(question)?.note.id ?? '')) old++;
      if (found.slice(0, 3).some((f) => good.includes(f.note.id))) near++;
      if (top && good.includes(top)) right++;
      else {
        if (!top) silent++;
        console.log(`  ${top ? 'wrong' : 'silent'}: ${question} -> ${line}`);
      }
    }
    console.log(
      `${name}: ${right} of ${answerable} right (${near} in the top three, ${silent} left unanswered), ${refused} of ${set.length - answerable} refused. Word search alone: ${old}.`,
    );
  }

  let led = 0;
  for (const [question, good, href] of visitors) {
    for (const id of good) if (!ids.has(id)) throw new Error(`No note called ${id}`);
    const [{ note, score }] = await closest(question);
    if (score >= DIALS.sure && good.includes(note.id) && (!href || note.links.some((l) => l.href === href))) led++;
    else console.log(`  wrong: ${question} -> ${note.id} ${score.toFixed(2)}, ${note.links.map((l) => l.href).join(' ')}`);
  }
  console.log(`visitors: ${led} of ${visitors.length} right, and leading to the right page.`);
}
main();
