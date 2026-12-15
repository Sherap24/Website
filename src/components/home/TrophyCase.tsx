/** Results board, read like a league table: what happened, where, and the small print. */
const RESULTS = [
  {
    result: 'Champion ×2',
    gold: true,
    comp: 'National IPDA Debate',
    note: 'First in university history, plus Best Speaker in division. I will argue with your model, kindly.',
  },
  {
    result: '2nd ×2',
    comp: 'World Cup predictor',
    note: 'Two years running. Second is the first loser, so NotADegen exists.',
  },
  {
    result: 'Runner-up',
    comp: 'Datathon',
    note: 'Led a four-person team on a $1M+ resource-allocation problem and presented the findings.',
  },
  {
    result: '3 posters',
    comp: 'Research symposiums',
    note: 'Particle physics, ADHD sleep EEG, construction-worker video.',
  },
  {
    result: '100+',
    comp: 'Resident Advisor',
    note: 'Residents looked after: programming, mediation and crisis response.',
  },
];

export function TrophyCase() {
  return (
    <section
      aria-labelledby="trophy-heading"
      className="relative isolate overflow-hidden border-y-2 border-paper/80 bg-[rgb(var(--color-bg-secondary))]"
    >
      <div className="halftone absolute inset-0 -z-10 opacity-50" aria-hidden />
      <div className="container-custom py-[clamp(4.5rem,8vw,7rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="trophy-heading" className="heading-display text-[clamp(3rem,6vw,5rem)] uppercase">
            Trophy cabinet
          </h2>
          <p className="max-w-[36ch] pb-2 text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
            Competitive is not a personality trait. It is a lifestyle.
          </p>
        </div>

        <table className="mt-10 w-full border-collapse text-left">
          <caption className="sr-only">Competition results</caption>
          <thead>
            <tr className="border-b-2 border-paper/80 text-sm text-[rgb(var(--color-text-secondary))]">
              <th scope="col" className="hidden w-[24%] pb-3 font-medium md:table-cell">Result</th>
              <th scope="col" className="pb-3 font-medium">Competition</th>
              <th scope="col" className="hidden pb-3 font-medium md:table-cell">The small print</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map((r) => (
              <tr
                key={r.comp}
                className="border-b border-paper/15 align-middle transition-colors duration-200 hover:bg-paper/[0.04]"
              >
                <td
                  className={`hidden py-5 pr-4 font-display md:table-cell text-[clamp(1.6rem,3.2vw,2.6rem)] uppercase leading-none ${
                    r.gold ? 'text-chakra' : 'text-paper'
                  }`}
                >
                  {r.result}
                </td>
                <th scope="row" className="py-5 pr-6 text-left font-normal">
                  <span
                    className={`mb-1 block font-display text-3xl uppercase leading-none md:hidden ${r.gold ? 'text-chakra' : 'text-paper'}`}
                  >
                    {r.result}
                  </span>
                  <span className="block font-display text-2xl leading-tight md:text-[1.7rem]">{r.comp}</span>
                  <span className="mt-1 block text-[rgb(var(--color-text-secondary))] md:hidden">{r.note}</span>
                </th>
                <td className="hidden max-w-[48ch] py-5 leading-7 text-[rgb(var(--color-text-secondary))] md:table-cell">
                  {r.note}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
