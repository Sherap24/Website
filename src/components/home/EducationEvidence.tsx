import Link from 'next/link';
import { homeContent } from './homeContent';
import { SectionIntro } from './SectionIntro';

export function EducationEvidence() {
  const { education, evidence } = homeContent;
  return (
    <section className="border-t border-[rgb(var(--color-border))]" aria-labelledby="evidence-heading">
      <div className="container-custom py-10 md:py-14">
        <SectionIntro id="evidence-heading" eyebrow="Education and evidence" title="Background" />
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="card p-6 lg:col-span-1">
            <p className="text-xs uppercase tracking-[0.2em] text-research">Education</p>
            <h3 className="mt-2 text-lg font-bold">{education.school}</h3>
            <p className="text-sm font-medium">{education.degree}</p>
            <p className="mt-3 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{education.note}</p>
            <Link href="/cv" className="link-primary mt-4 inline-block text-sm font-medium">Full CV →</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            {evidence.map((e) => (
              <li key={e.title} className="card p-5">
                <p className="text-xs uppercase tracking-[0.2em] text-teammate">{e.kicker}</p>
                <h3 className="mt-1.5 font-semibold">{e.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{e.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
