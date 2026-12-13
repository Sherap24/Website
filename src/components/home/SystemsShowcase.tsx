import Image from 'next/image';
import Link from 'next/link';
import { getAllProjects } from '@/content/projects';
import { SectionIntro } from './SectionIntro';

export function SystemsShowcase() {
  const all = [...getAllProjects()].sort((a, b) => a.order - b.order);
  const lead = all.filter((p) => p.featured).slice(0, 3);
  const rest = all.filter((p) => !lead.includes(p));

  return (
    <section className="border-t border-[rgb(var(--color-border))]" aria-labelledby="systems-heading">
      <div className="container-custom py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionIntro
            id="systems-heading"
            eyebrow="Selected systems"
            title="Built, measured, documented"
            subtitle="Each case study leads with the architecture and the engineering decisions, then the evidence and the limits."
          />
          <Link href="/projects" className="link-primary mb-8 text-sm font-medium">
            All projects →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {lead.map((p) => (
            <article key={p.slug} className="card card-hover group relative flex flex-col overflow-hidden">
              <div className="relative h-44 overflow-hidden bg-gradient-to-br from-research/10 to-[rgb(var(--color-bg-secondary))]">
                <Image src={p.image} alt="" fill loading="lazy" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))]/90 via-transparent to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="mb-2 inline-block w-fit rounded-full border border-engineer/30 bg-engineer/10 px-2.5 py-0.5 text-[0.7rem] font-medium">{p.statusLabel}</span>
                <h3 className="text-lg font-bold group-hover:text-accent">
                  <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                    {p.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">{p.tagline}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Key metrics">
                  {p.metrics.slice(0, 2).map((m) => (
                    <li key={m.label} className="rounded-full border border-research/25 px-2.5 py-0.5 text-xs">
                      <span className="text-[rgb(var(--color-text-secondary))]">{m.label}:</span> {m.value}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{p.summary}</p>
              </div>
            </article>
          ))}
        </div>
        {rest.length > 0 && (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2" aria-label="More projects">
            {rest.map((p) => (
              <li key={p.slug}>
                <Link href={`/projects/${p.slug}`} className="card card-hover flex items-center justify-between gap-4 px-5 py-4">
                  <span>
                    <span className="block font-semibold">{p.title}</span>
                    <span className="block text-sm text-[rgb(var(--color-text-secondary))]">{p.tagline}</span>
                  </span>
                  <span aria-hidden className="text-accent">→</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
