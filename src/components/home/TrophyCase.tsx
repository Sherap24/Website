const MAIN = {
  n: '2×',
  title: 'National IPDA Debate Champion',
  body: 'First in university history, plus Best Speaker in division. I will argue with your model, kindly.',
};

const SHELF = [
  { n: '2nd', title: 'World Cup predictor', body: 'Two years running. Second is the first loser, so NotADegen exists.' },
  { n: '$1M+', title: 'Datathon runner-up', body: 'Led a 4-person team whose ML plan allocated a $1M+ budget.' },
  { n: '3', title: 'Research posters', body: 'Particle physics, ADHD sleep EEG, construction-worker video.' },
  { n: '100+', title: 'Residents looked after', body: 'Resident Advisor: programming, mediation and crisis response.' },
];

export function TrophyCase() {
  return (
    <section aria-labelledby="trophy-heading" className="relative isolate overflow-hidden border-y-2 border-paper/80 bg-[rgb(var(--color-bg-secondary))]">
      <div className="halftone absolute inset-0 -z-10 opacity-50" aria-hidden />
      <div className="container-custom grid gap-12 py-[clamp(4.5rem,8vw,7rem)] lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 id="trophy-heading" className="heading-display text-[clamp(3rem,6vw,5rem)] uppercase">
            Trophy cabinet
          </h2>
          <p className="mt-4 max-w-[40ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
            Competitive is not a personality trait. It is a lifestyle.
          </p>
          <div className="mt-10">
            <p className="font-display text-[clamp(6rem,14vw,10rem)] leading-none text-chakra">{MAIN.n}</p>
            <p className="mt-2 font-display text-3xl">{MAIN.title}</p>
            <p className="mt-2 max-w-[40ch] text-[rgb(var(--color-text-secondary))]">{MAIN.body}</p>
          </div>
        </div>
        <ul className="divide-y-2 divide-paper/15 self-end lg:col-span-7">
          {SHELF.map((t) => (
            <li key={t.title} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-5 py-6 md:grid-cols-[8.5rem_minmax(0,1fr)]">
              <span className="font-display text-5xl text-paper md:text-6xl">{t.n}</span>
              <span>
                <span className="block font-display text-2xl">{t.title}</span>
                <span className="mt-1 block text-[rgb(var(--color-text-secondary))]">{t.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
