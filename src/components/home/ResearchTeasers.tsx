import Image from 'next/image';
import Link from 'next/link';
import { researchEntries } from '@/content/research';
import { SectionIntro } from './SectionIntro';

export function ResearchTeasers() {
  return (
    <section className="border-t border-[rgb(var(--color-border))]" aria-labelledby="research-heading">
      <div className="container-custom py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionIntro
            id="research-heading"
            eyebrow="Research"
            title="Three projects, three fields"
            subtitle="Undergraduate research presented as posters. Each dossier lists the question, method, results, and limitations."
          />
          <Link href="/research" className="link-primary mb-8 text-sm font-medium">
            All research →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {researchEntries.slice(0, 3).map((r) => (
            <article key={r.slug} className="card card-hover group relative flex flex-col overflow-hidden">
              <div className="relative aspect-[4/3] overflow-hidden border-b border-[rgb(var(--color-border))] bg-white/5">
                <Image src={r.posterImage} alt={`Poster preview: ${r.shortTitle}`} fill loading="lazy" sizes="(max-width: 768px) 100vw, 33vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs uppercase tracking-[0.18em] text-research">{r.field}</p>
                <h3 className="mt-2 text-lg font-bold group-hover:text-accent">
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
