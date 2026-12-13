import { homeContent } from './homeContent';
import { SectionIntro } from './SectionIntro';

const tone = {
  engineer: 'border-engineer/35 bg-engineer/10',
  research: 'border-research/35 bg-research/10',
  leadership: 'border-leadership/35 bg-leadership/10',
  teammate: 'border-teammate/35 bg-teammate/10',
} as const;

export function MethodsStrip() {
  return (
    <section className="border-t border-[rgb(var(--color-border))]" aria-labelledby="methods-heading">
      <div className="container-custom py-10 md:py-14">
        <SectionIntro
          id="methods-heading"
          eyebrow="Methods constellation"
          title="The shared toolkit"
          subtitle="The same methods show up on both sides: research in blue, engineering in coral."
        />
        <ul className="flex flex-wrap gap-2.5">
          {homeContent.methods.map((m) => (
            <li key={m.label} className={`rounded-full border px-4 py-1.5 text-sm ${tone[m.cluster]}`}>
              {m.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
