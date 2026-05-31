import Link from 'next/link';
import Image from 'next/image';
import { getFeaturedProjects, siteData } from '@/content/siteData';

const { teasers } = siteData.home;

function getTeaserCopy(project: (typeof siteData.projects)[0]) {
  const firstSentence = project.description.split('.').filter(Boolean)[0]?.trim();
  const how = firstSentence ? `${firstSentence}.` : project.description;
  const proof = project.metrics
    .split('•')
    .map((s) => s.trim())
    .filter(Boolean);

  return { how, proof };
}

export function ProjectTeasers() {
  const projects = getFeaturedProjects();

  return (
    <section
      className="container-custom py-10 md:py-14"
      aria-labelledby="project-teasers-heading"
    >
      <div className="mb-8 max-w-2xl">
        <p className="mb-2 text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
          {teasers.eyebrow}
        </p>
        <h2 id="project-teasers-heading" className="heading-display text-3xl md:text-4xl">
          {teasers.title}
        </h2>
        <p className="mt-3 text-base leading-7 text-[rgb(var(--color-text-secondary))]">
          {teasers.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {projects.map((project) => {
          const { how, proof } = getTeaserCopy(project);

          return (
            <article
              key={project.slug}
              className="card card-hover group flex flex-col overflow-hidden focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30 focus-within:ring-offset-2 focus-within:ring-offset-[rgb(var(--color-bg-primary))]"
            >
              <div className="relative h-44 overflow-hidden bg-gradient-to-br from-research/10 to-[rgb(var(--color-bg-secondary))] sm:h-40">
                <Image
                  src={project.imagePath}
                  alt={project.title}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={project.slug === 'winning-xi'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))]/90 via-[rgb(var(--color-bg-secondary))]/20 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold text-[rgb(var(--color-text-primary))] transition-colors group-hover:text-accent">
                  {project.title}
                </h3>
                <p className="mt-1 text-sm font-medium text-[rgb(var(--color-text-secondary))]">
                  {project.tagline}
                </p>

                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Proof">
                  {proof.map((chip) => (
                    <li
                      key={chip}
                      className="rounded-full border border-research/25 bg-research/8 px-2.5 py-0.5 text-xs font-medium text-[rgb(var(--color-text-primary))]"
                    >
                      {chip}
                    </li>
                  ))}
                </ul>

                <p className="mt-4 line-clamp-2 text-sm leading-6 text-[rgb(var(--color-text-secondary))]">
                  {how}
                </p>

                <Link
                  href={`/projects#${project.slug}`}
                  className="link-primary mt-5 inline-block text-sm font-medium focus-visible:outline-none"
                >
                  Open case study →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
