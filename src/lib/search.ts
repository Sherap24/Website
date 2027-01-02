import type { Note } from '@/content/guide-starters';

/**
 * A small search engine over the guide's notes (BM25, with a heavier field for the ways a question can be
 * asked). It runs in the visitor's browser: no server, no model, no bill.
 */
const STOP = new Set(
  'a an the and or of to in on at for with by from as is are was were be been am do does did can could would should will i me my mine you your yours it its this that these those there what which who whom how when where why tell show give please about have has had any some more most much many get got im ive id youre whats if so just really very also into out up asahi asahis we us our go goes done got let use'.split(' '),
);

/** Words people use for things the notes call something else */
const SAME: Record<string, string> = {
  basketball: 'airball', hoop: 'airball', shot: 'airball', tracker: 'airball', netai: 'airball',
  soccer: 'football', epl: 'premier', fpl: 'premier', forecast: 'forecast', prediction: 'forecast', predict: 'forecast', predictor: 'forecast',
  gesture: 'sign', webcam: 'jutsunami', naruto: 'jutsunami', rasengan: 'jutsunami', jutsu: 'jutsunami',
  school: 'university', college: 'university', studying: 'university', study: 'university', uni: 'university',
  job: 'role', position: 'role', opportunity: 'role', recruit: 'hire', recruiter: 'hire', hired: 'hire', employ: 'hire',
  failed: 'failure', fail: 'failure', failur: 'failure', flaw: 'weakness', shortcoming: 'limit', limitation: 'limit', caveat: 'limit',
  drawback: 'limit', stack: 'stack', technology: 'stack', tech: 'stack', skill: 'skill', skillset: 'skill',
  accurate: 'accuracy', accurac: 'accuracy', precise: 'accuracy', reach: 'contact', repo: 'code', github: 'code', repository: 'code',
  intern: 'internship', worked: 'work', graduation: 'graduate', graduating: 'graduate', favourite: 'favorite', mentor: 'mentor',
  professor: 'mentor', advisor: 'advisor', particle: 'boson', x17: 'boson', physics: 'boson', brain: 'eeg', built: 'build', made: 'build', make: 'build', making: 'build',
  motivated: 'motivation', inspired: 'inspiration', learnt: 'learn', learned: 'learn', hobbies: 'hobby', llm: 'agent',
};

const stem = (w: string) => {
  if (w.length < 5) return w.endsWith('s') && !w.endsWith('ss') && w.length > 3 ? w.slice(0, -1) : w;
  return w
    .replace(/ies$/, 'y')
    .replace(/(ss|sh|ch|x)es$/, '$1')
    .replace(/([^su])s$/, '$1')
    .replace(/(ing|ed)$/, '')
    .replace(/e$/, '');
};

const alias = new Map(Object.entries(SAME).flatMap(([k, v]) => [[k, stem(v)], [stem(k), stem(v)]]));

export const words = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f']/g, '')
    .replace(/x-17/g, 'x17')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !STOP.has(w))
    .map((w) => alias.get(w) ?? alias.get(stem(w)) ?? stem(w));

const ASKED = 3;
const K = 1.3;
const B = 0.6;

/** What each project or study goes by. Naming one keeps the search inside its own notes. */
const SUBJECTS: Record<string, string> = {
  notadegen: 'notadegen forecast football premier champion',
  'basketball-all-net-ai': 'airball',
  jutsunami: 'jutsunami sign anime',
  'construction-worker-activity': 'construction worker pose ergonomic',
  'x17-boson': 'boson',
  'adhd-sleep-biosignals': 'adhd sleep eeg',
};
const subjects = Object.entries(SUBJECTS).map(([id, names]) => ({ id, names: new Set(words(names)) }));
/** The project or study a question names, if it does */
export const subjectOf = (question: string) => {
  const query = words(question);
  const best = subjects.map((s) => ({ id: s.id, hits: query.filter((w) => s.names.has(w)).length })).sort((a, b) => b.hits - a.hits)[0];
  return best.hits ? best.id : undefined;
};
/** Words that only point at the thing already named */
const FILLER = new Set(words('project app research study poster paper thing game system tool data experiment work model'));

export type Answer = { note: Note } | null;

export function createSearch(notes: Note[]) {
  const docs = notes.map((note) => {
    const counts = new Map<string, number>();
    const asks = words(note.asks);
    const text = words(note.answer);
    const asked = new Set(asks);
    // A word in the question field counts once however often it is repeated there
    asked.forEach((w) => counts.set(w, ASKED));
    text.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 0.5));
    const phrases = note.asks.split(' | ').map((p) => new Set(words(p)));
    return { note, counts, length: asked.size + text.length * 0.5, phrases, plain: note.asks.toLowerCase().split(' | ') };
  });
  const mean = docs.reduce((n, d) => n + d.length, 0) / docs.length;
  const seenIn = new Map<string, number>();
  docs.forEach((d) => d.counts.forEach((_, w) => seenIn.set(w, (seenIn.get(w) ?? 0) + 1)));
  const rarity = (w: string) => {
    const n = seenIn.get(w) ?? 0;
    return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
  };

  /** The best note, or null when too little of the question is recognised. `topic` is what was just talked about. */
  return (question: string, topic?: string): Answer => {
    const plain = question.toLowerCase().replace(/[^a-z0-9 ]+/g, '').trim();
    const exact = docs.find((d) => d.plain.some((p) => p.replace(/[^a-z0-9 ]+/g, '') === plain));
    const query = [...new Set(words(question))];
    if (exact && !(topic && query.length < 2)) return { note: exact.note };
    const byId = (id: string) => docs.find((d) => d.note.id === id)?.note;

    // About one project or study: named here, or carried over from the last answer
    const strong = subjects.map((s) => ({ ...s, hits: query.filter((w) => s.names.has(w)).length })).sort((a, b) => b.hits - a.hits)[0];
    const subject = strong.hits ? strong.id : undefined;
    const inside = (id: string) => {
      const names = subjects.find((s) => s.id === id)?.names;
      const rest = query.filter((w) => !names?.has(w));
      const said = question.toLowerCase();
      const own = docs.filter((d) => d.note.about === id);
      const hit = own
        .map((d) => ({ d, n: rest.reduce((n, w) => n + (d.phrases.some((p) => p.has(w)) ? rarity(w) * (FILLER.has(w) ? 0.4 : 1) : 0), 0) }))
        .sort((a, b) => b.n - a.n)[0];
      if (hit?.n) return hit.d.note;
      const unknown = rest.filter((w) => !FILLER.has(w));
      if (unknown.length) return undefined;
      if (/\bwhy\b/.test(said)) return byId(`${id}-why`) ?? byId(`${id}-what`);
      if (/\bhow\b/.test(said)) return byId(`${id}-how`);
      if (/\bwho\b/.test(said)) return byId(`${id}-who`) ?? byId(`${id}-what`);
      return byId(`${id}-what`);
    };
    if (subject) {
      const note = inside(subject);
      if (note) return { note };
    } else if (topic && /\b(it|its|that|this|they|them|their)\b|^(why|how|and)\b/i.test(question)) {
      const note = inside(topic);
      if (note) return { note };
    }
    if (!query.length) return null;
    const whole = query.reduce((n, w) => n + rarity(w), 0);
    let best: { note: Note; score: number; known: number } | null = null;
    for (const d of docs) {
      let score = 0;
      let known = 0;
      for (const w of query) {
        const n = d.counts.get(w);
        if (!n) continue;
        const r = rarity(w);
        known += r * (n >= ASKED ? 1 : 0.45);
        score += (r * n * (K + 1)) / (n + K * (1 - B + (B * d.length) / mean));
      }
      if (!score) continue;
      // How much of one whole way of asking is there
      const phrase = Math.max(...d.phrases.map((p) => (p.size ? query.filter((w) => p.has(w)).length / Math.max(p.size, query.length) : 0)));
      score *= 1 + phrase;
      if (/^why\b/i.test(question) && d.note.id.startsWith('why')) score *= 2;
      if (!best || score > best.score) best = { note: d.note, score, known: known / whole };
    }
    return best && best.known >= 0.5 ? { note: best.note } : null;
  };
}
