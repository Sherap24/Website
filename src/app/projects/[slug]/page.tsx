import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getAllProjects, getProject } from '@/content/projects';
import { Badge } from '@/components/Badge';
import { StatusBadge } from '@/components/projects/StatusBadge';
import { MetricTile } from '@/components/projects/MetricTile';
import { ArchitectureFlow } from '@/components/projects/ArchitectureFlow';
import { ProjectImage } from '@/components/projects/ProjectImage';
import { ArcMedia } from '@/components/projects/ArcMedia';
import { LawyerStamp } from '@/components/projects/LawyerStamp';
import { Arrow } from '@/components/Arrow';
import { Glance } from '@/components/Glance';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const p = getProject(params.slug);
  if (!p || p.hidden) return { title: 'Project not found' };
  return {
    title: p.title,
    description: p.summary,
    openGraph: { title: p.title, description: p.summary, images: [p.image] },
  };
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="py-8">
      <h2 id={id} className="heading-display mb-4 scroll-mt-24 text-[clamp(2rem,3.5vw,2.6rem)]">
        {title}
      </h2>
      {children}
    </section>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-[rgb(var(--color-text-secondary))]">
      {items.map((t) => (
        <li key={t} className="flex gap-3">
          <span aria-hidden className="mt-2 h-2 w-2 shrink-0 rotate-45 bg-chakra" />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ProjectPage({ params }: { params: Params }) {
  const project = getProject(params.slug);
  if (!project) notFound();
  if (project.hidden) redirect('/projects');

  const all = getAllProjects();
  const idx = all.findIndex((p) => p.slug === project.slug);
  const prev = idx > 0 ? all[idx - 1] : undefined;
  const next = idx < all.length - 1 ? all[idx + 1] : undefined;

  return (
    <article className="container-custom py-10">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link href="/projects" className="link-primary">
          <Arrow dir="left" /> All projects
        </Link>
      </nav>

      <header className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={project.status} label={project.statusLabel} />
            <span className="text-sm text-[rgb(var(--color-text-secondary))]">
              {project.category} · {project.year}
            </span>
          </div>
          <h1 className="heading-display mb-3 text-[clamp(3rem,7vw,5.5rem)] uppercase">{project.title}</h1>
          {project.descriptor && (
            <p className="mb-2 font-display text-lg uppercase tracking-wide text-chakra">{project.descriptor}</p>
          )}
          <p className="mb-5 text-xl text-[rgb(var(--color-text-secondary))]">{project.tagline}</p>

          <p className="mb-6 max-w-[62ch] text-lg leading-8">{project.summary}</p>
          {project.disclaimer && (
            <p className="mb-6 max-w-[65ch] rounded-lg border-2 border-dashed border-chakra/70 px-4 py-3 text-sm">
              {project.disclaimer}
            </p>
          )}

          <dl className="mb-6 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-[rgb(var(--color-text-secondary))]">Role</dt>
              <dd className="font-medium">{project.role}</dd>
            </div>
            {project.team && (
              <div>
                <dt className="text-[rgb(var(--color-text-secondary))]">Team</dt>
                <dd className="font-medium">{project.team}</dd>
              </div>
            )}
          </dl>

          <div className="mb-5 flex flex-wrap gap-2">
            {project.tags.map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            {project.repo && (
              <a href={project.repo} target="_blank" rel="noopener noreferrer" className="btn-primary">
                View code on GitHub <Arrow dir="out" />
              </a>
            )}
            {project.demo && (
              <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                Live demo <Arrow dir="out" />
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="relative">
            <div className="panel relative aspect-[4/3] overflow-hidden rounded-xl bg-ink">
              <ArcMedia
                video={project.video}
                image={project.image}
                alt={`${project.title} demo`}
                sizes="(max-width: 1024px) 100vw, 40vw"
                priority
              />
            </div>
            {project.stamp && <LawyerStamp text={project.stamp} className="absolute -bottom-5 left-4 max-w-[15rem]" />}
          </div>
          {project.mediaCaption && (
            <p className={`text-sm leading-6 text-[rgb(var(--color-text-secondary))] ${project.stamp ? 'mt-10' : 'mt-3'}`}>
              {project.mediaCaption}
            </p>
          )}
        </div>
      </header>

      {project.glance && (
        <Glance
          className="mt-12"
          glance={project.glance}
          links={[
            !!project.repo && { label: 'Code on GitHub', href: project.repo, external: true },
            ...(project.evidence ?? []),
          ]}
        />
      )}

      {project.metrics.some((m) => !m.placeholder) && (
        <section aria-label="Key metrics" className="mt-10">
          <div className="grid grid-cols-2 gap-[2px] overflow-hidden rounded-lg border-2 border-paper/80 bg-paper/80 md:grid-cols-4">
            {project.metrics.filter((m) => !m.placeholder).map((m) => (
              <MetricTile key={m.label} metric={m} />
            ))}
          </div>
        </section>
      )}

      <div className="mx-auto mt-6 max-w-4xl">
        {project.video && (
          <Section id="demo" title="Watch the demo">
            <figure className="card overflow-hidden">
              <video
                src={project.video}
                poster={project.image}
                controls
                muted
                playsInline
                preload="metadata"
                className="aspect-video w-full bg-black"
                aria-label={`${project.title} demo video`}
              />
              <figcaption className="p-3 text-sm text-[rgb(var(--color-text-secondary))]">
                {project.demoCaption ?? 'Use the player controls to play, pause or replay the clip.'}
              </figcaption>
            </figure>
          </Section>
        )}

        {project.whatItDoes && (
          <Section id="what-it-does" title="What it does">
            <BulletList items={project.whatItDoes} />
          </Section>
        )}

        <Section id="problem" title="Problem">
          <p className="text-[rgb(var(--color-text-secondary))]">{project.problem}</p>
        </Section>

        <Section id="approach" title="How it works">
          <BulletList items={project.approach} />
        </Section>

        <Section id="architecture" title="Architecture">
          <ArchitectureFlow stages={project.architecture} />
        </Section>

        <Section id="decisions" title="Engineering decisions & trade-offs">
          <BulletList items={project.decisions} />
        </Section>

        <Section id="results" title="Results">
          <BulletList items={project.results} />
        </Section>

        <Section id="limitations" title="Limits and next steps">
          <BulletList items={project.limitations} />
        </Section>

        {project.gallery && project.gallery.length > 0 && (
          <Section id="gallery" title="Gallery">
            <div className="grid gap-4 sm:grid-cols-2">
              {project.gallery.map((g) => (
                <figure key={g.src} className="card overflow-hidden">
                  <div className="relative aspect-video bg-black/20">
                    <ProjectImage
                      src={g.src}
                      alt={g.alt ?? g.caption}
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-contain"
                    />
                  </div>
                  <figcaption className="p-3 text-sm text-[rgb(var(--color-text-secondary))]">
                    {g.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Section>
        )}

        {project.relatedResearch && project.relatedResearch.length > 0 && (
          <Section id="related" title="Related research">
            <ul className="flex flex-wrap gap-3">
              {project.relatedResearch.map((slug) => (
                <li key={slug}>
                  <Link href={`/research/${slug}`} className="btn-secondary">
                    {slug.replace(/-/g, ' ')} <Arrow />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      <nav aria-label="More projects" className="mt-10 grid gap-4 border-t border-[rgb(var(--color-border))] pt-8 sm:grid-cols-2">
        {prev ? (
          <Link href={`/projects/${prev.slug}`} className="card card-hover p-4">
            <span className="text-xs text-[rgb(var(--color-text-secondary))]"><Arrow dir="left" /> Previous</span>
            <span className="block font-semibold">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/projects/${next.slug}`} className="card card-hover p-4 sm:text-right">
            <span className="text-xs text-[rgb(var(--color-text-secondary))]">Next <Arrow /></span>
            <span className="block font-semibold">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
