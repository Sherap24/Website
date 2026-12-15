import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { researchEntries, getResearch } from '@/content/research';
import { MetricTile } from '@/components/research/MetricTile';
import { MethodPipeline } from '@/components/research/MethodPipeline';
import { DossierNav } from '@/components/research/DossierNav';
import { PosterViewer } from '@/components/research/PosterViewer';
import { Arrow } from '@/components/Arrow';
import { Glance } from '@/components/Glance';
import { siteData } from '@/content/siteData';

type Props = { params: { slug: string } };

export function generateStaticParams() {
  return researchEntries.map((e) => ({ slug: e.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const e = getResearch(params.slug);
  if (!e) return { title: 'Research' };
  return {
    title: e.shortTitle,
    description: e.oneLiner,
    openGraph: { title: e.title, description: e.oneLiner, images: [e.posterImage] },
  };
}

const sections = [
  { id: 'overview', label: 'Overview' },
  { id: 'method', label: 'Method' },
  { id: 'results', label: 'Results' },
  { id: 'limitations', label: 'Limitations' },
  { id: 'next', label: 'Next' },
  { id: 'poster', label: 'Poster' },
];

const h2 = 'text-2xl font-bold scroll-mt-32';
const body = 'text-[rgb(var(--color-text-secondary))]';

export default function ResearchDossier({ params }: Props) {
  const entry = getResearch(params.slug);
  if (!entry) notFound();
  const i = researchEntries.findIndex((e) => e.slug === entry.slug);
  const prev = researchEntries[(i - 1 + researchEntries.length) % researchEntries.length];
  const next = researchEntries[(i + 1) % researchEntries.length];

  return (
    <div className="container-custom py-10">
      <nav aria-label="Breadcrumb" className="text-sm text-[rgb(var(--color-text-secondary))]">
        <Link href="/research" className="hover:text-accent">
          Research
        </Link>
        <span aria-hidden="true"> / </span>
        <span>{entry.shortTitle}</span>
      </nav>

      <header className="mt-6 max-w-4xl">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-research/15 px-2.5 py-1 font-medium text-research">
            {entry.field}
          </span>
          <span className="rounded-full border border-[rgb(var(--color-border))] px-2.5 py-1 font-medium">
            {entry.status}
          </span>
        </div>
        <h1 className="heading-display mt-4 text-3xl font-bold leading-tight md:text-4xl">
          {entry.title}
        </h1>
        <p className={`mt-4 text-lg ${body}`}>{entry.oneLiner}</p>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <Meta label="Venue">
            {entry.venue}, {entry.year}
          </Meta>
          <Meta label="Affiliation">{entry.affiliation}</Meta>
          <Meta label="My role">{entry.role}</Meta>
          <Meta label="Mentors">
            {entry.mentors.map((m) => `${m.name}${m.role ? ` (${m.role})` : ''}`).join('; ')}
          </Meta>
          {entry.collaborators && entry.collaborators.length > 0 && (
            <Meta label="Collaborators">{entry.collaborators.join(', ')}</Meta>
          )}
        </dl>
      </header>

      {entry.glance && (
        <Glance
          className="mt-8 max-w-5xl"
          glance={entry.glance}
          links={[
            { label: 'Poster PDF', href: entry.posterPdf, external: true },
            !!entry.repo && { label: 'Code on GitHub', href: entry.repo, external: true },
            { label: 'Academic CV (PDF)', href: siteData.personal.academicCvPath, external: true },
          ]}
        />
      )}

      <div className="mt-8">
        <DossierNav sections={sections} />
      </div>

      <div className="mx-auto mt-10 max-w-4xl space-y-14">
        <section id="overview" aria-labelledby="h-overview" className="scroll-mt-32">
          <h2 id="h-overview" className={h2}>
            Overview
          </h2>
          <div className="card mt-4 border-research/50 p-5">
            <p className="font-display text-lg text-chakra">
              Guiding question
            </p>
            <p className="mt-2 text-lg">{entry.question}</p>
          </div>
          <div className={`mt-5 max-w-[70ch] space-y-4 leading-relaxed ${body}`}>
            {entry.background.map((p, k) => (
              <p key={k}>{p}</p>
            ))}
          </div>
        </section>

        <section id="method" aria-labelledby="h-method" className="scroll-mt-32">
          <h2 id="h-method" className={`${h2} mb-4`}>
            Method
          </h2>
          <MethodPipeline stages={entry.methods} />
        </section>

        <section id="results" aria-labelledby="h-results" className="scroll-mt-32">
          <h2 id="h-results" className={`${h2} mb-4`}>
            Results
          </h2>
          {entry.keyResults.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {entry.keyResults.map((m) => (
                <MetricTile key={m.label} metric={m} />
              ))}
            </div>
          )}
          <ul className={`mt-6 max-w-[70ch] list-disc space-y-2 pl-5 leading-relaxed ${body}`}>
            {entry.findings.map((f, k) => (
              <li key={k}>{f}</li>
            ))}
          </ul>
          {entry.figures && entry.figures.length > 0 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {entry.figures.map((f) => (
                <figure key={f.src} className="card overflow-hidden">
                  <div className="relative aspect-[4/3] bg-black/20">
                    <Image
                      src={f.src}
                      alt={f.alt ?? f.caption}
                      fill
                      sizes="(min-width: 640px) 448px, 100vw"
                      className="object-contain"
                    />
                  </div>
                  <figcaption className={`p-3 text-sm ${body}`}>{f.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}
        </section>

        <section id="limitations" aria-labelledby="h-limits" className="scroll-mt-32">
          <h2 id="h-limits" className={h2}>
            Limitations
          </h2>
          <ul className={`mt-4 max-w-[70ch] list-disc space-y-2 pl-5 leading-relaxed ${body}`}>
            {entry.limitations.map((l, k) => (
              <li key={k}>{l}</li>
            ))}
          </ul>
        </section>

        <section id="next" aria-labelledby="h-next" className="scroll-mt-32">
          <h2 id="h-next" className={h2}>
            Next steps
          </h2>
          <ul className={`mt-4 max-w-[70ch] list-disc space-y-2 pl-5 leading-relaxed ${body}`}>
            {entry.nextSteps.map((l, k) => (
              <li key={k}>{l}</li>
            ))}
          </ul>
          {entry.relatedProjects && entry.relatedProjects.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-semibold">Related projects</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {entry.relatedProjects.map((s) => (
                  <li key={s}>
                    <Link
                      href={`/projects/${s}`}
                      className="inline-block rounded-full border border-[rgb(var(--color-border))] px-3 py-1.5 text-sm hover:border-accent"
                    >
                      {s.replace(/-/g, ' ')} <Arrow />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {entry.links && entry.links.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {entry.links.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="link-primary"
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section id="poster" aria-labelledby="h-poster" className="scroll-mt-32">
          <h2 id="h-poster" className={`${h2} mb-4`}>
            Poster
          </h2>
          <PosterViewer entry={entry} />
        </section>

        <nav
          aria-label="More research"
          className="grid gap-4 border-t border-[rgb(var(--color-border))] pt-8 sm:grid-cols-2"
        >
          <Link href={`/research/${prev.slug}`} className="card card-hover p-4">
            <span className={`font-display text-lg text-chakra ${body}`}><Arrow dir="left" /> Previous</span>
            <span className="mt-1 block font-semibold">{prev.shortTitle}</span>
          </Link>
          <Link href={`/research/${next.slug}`} className="card card-hover p-4 sm:text-right">
            <span className={`font-display text-lg text-chakra ${body}`}>Next <Arrow /></span>
            <span className="mt-1 block font-semibold">{next.shortTitle}</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="font-display text-lg text-chakra">
        {label}
      </dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}
