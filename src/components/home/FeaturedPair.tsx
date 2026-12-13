import Image from 'next/image';
import Link from 'next/link';
import { researchEntries } from '@/content/research';
import { getAllProjects } from '@/content/projects';
import { SectionIntro } from './SectionIntro';

export function FeaturedPair() {
  const research = researchEntries.find((r) => r.featured) ?? researchEntries[0];
  const all = getAllProjects();
  const project = all.find((p) => p.featured) ?? all[0];
  if (!research || !project) return null;

  const cards = [
    {
      kind: 'Featured research',
      accent: 'text-research',
      title: research.shortTitle,
      lead: research.question,
      meta: `${research.venue} · ${research.year}`,
      facts: research.keyResults.slice(0, 2),
      image: research.posterImage,
      href: `/research/${research.slug}`,
      cta: 'Read the dossier →',
    },
    {
      kind: 'Featured system',
      accent: 'text-engineer',
      title: project.title,
      lead: project.summary,
      meta: `${project.statusLabel} · ${project.category}`,
      facts: project.metrics.slice(0, 2),
      image: project.image,
      href: `/projects/${project.slug}`,
      cta: 'Open the case study →',
    },
  ];

  return (
    <section className="container-custom py-10 md:py-14" aria-labelledby="featured-heading">
      <SectionIntro
        id="featured-heading"
        eyebrow="Two modes, one practice"
        title="Where questions meet systems"
        subtitle="Research asks precise questions and states its limits. Engineering makes the methods inspectable. Each gets equal weight here."
      />
      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {cards.map((c) => (
          <article key={c.kind} className="card card-hover group relative flex flex-col overflow-hidden">
            <div className="relative h-52 overflow-hidden bg-[rgb(var(--color-bg-primary))]">
              <Image src={c.image} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))] via-transparent to-transparent" />
            </div>
            <div className="flex flex-1 flex-col p-6">
              <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${c.accent}`}>{c.kind}</p>
              <h3 className="mt-2 text-xl font-bold group-hover:text-accent">
                <Link href={c.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
                  {c.title}
                </Link>
              </h3>
              <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">{c.meta}</p>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">{c.lead}</p>
              {c.facts.length > 0 && (
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  {c.facts.map((f) => (
                    <div key={f.label} className="rounded-lg border border-[rgb(var(--color-border))] px-3 py-2">
                      <dt className="text-[0.7rem] uppercase tracking-wider text-[rgb(var(--color-text-secondary))]">{f.label}</dt>
                      <dd className="text-sm font-semibold">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <span className="link-primary mt-5 inline-block text-sm font-medium">{c.cta}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
