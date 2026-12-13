import Image from 'next/image';
import Link from 'next/link';
import { researchEntries } from '@/content/research';
import { SectionIntro } from './SectionIntro';

export function ResearchTeasers() {
  return (
    <section aria-labelledby="research-heading">
      <div className="container-custom section-gap">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionIntro
            id="research-heading"
            eyebrow="The lab arc"
            title="Three posters, three fields"
            subtitle="Undergraduate research in physics, sleep science and construction. Each dossier lists the question, method, results and limitations."
          />
          <Link href="/research" className="link-primary mb-8 text-sm font-medium">
            All research →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {researchEntries.slice(0, 3).map((r) => (
            <article key={r.slug} className="group relative flex flex-col overflow-hidden rounded-xl border-2 border-paper/80 bg-[rgb(var(--color-bg-secondary))] transition-transform duration-150 hover:-translate-y-1">
              <div className="relative aspect-[4/3] overflow-hidden border-b border-[rgb(var(--color-border))] bg-white/5">
                <Image src={r.posterImage} alt={`Poster preview: ${r.shortTitle}`} fill loading="lazy" sizes="(max-width: 768px) 100vw, 33vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-sm text-ki">{r.field}</p>
                <h3 className="mt-2 font-display text-2xl leading-tight group-hover:text-chakra">
                  <Link href={`/research/${r.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                    {r.shortTitle}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{r.oneLiner}</p>
                <dl className="mt-4 space-y-1 text-xs text-[rgb(var(--color-text-secondary))]">
                  <div className="flex gap-2"><dt className="font-semibold text-[rgb(var(--color-text-primary))]">Mentor</dt><dd>{r.mentors[0]?.name ?? '—'}</dd></div>
                  <div className="flex gap-2"><dt className="font-semibold text-[rgb(var(--color-text-primary))]">Status</dt><dd>{r.status}</dd></div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
