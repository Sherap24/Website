import Link from 'next/link';
import { Badge } from './Badge';
import { StatusBadge } from './projects/StatusBadge';
import { ProjectImage } from './projects/ProjectImage';
import type { ProjectEntry } from '@/content/types';

interface ProjectCardProps {
  project: ProjectEntry;
  featured?: boolean;
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const headline = project.metrics.slice(0, 2);
  return (
    <article
      id={project.slug}
      className={`card card-hover group relative scroll-mt-24 overflow-hidden ${
        featured ? 'md:col-span-2 lg:col-span-3 md:grid md:grid-cols-5' : 'flex flex-col'
      }`}
    >
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-research/10 to-[rgb(var(--color-bg-secondary))] ${
          featured ? 'h-56 md:col-span-2 md:h-auto md:min-h-[18rem]' : 'h-48'
        }`}
      >
        <ProjectImage
          src={project.image}
          alt={`${project.title} preview`}
          sizes={featured ? '(max-width: 768px) 100vw, 40vw' : '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))]/80 via-transparent to-transparent" />
      </div>

      <div className={`flex flex-1 flex-col p-6 ${featured ? 'md:col-span-3 md:p-8' : ''}`}>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusBadge status={project.status} label={project.statusLabel} />
          <span className="text-xs uppercase tracking-widest text-[rgb(var(--color-text-secondary))]">
            {project.category} · {project.year}
          </span>
        </div>

        <h3 className={`mb-1 font-bold transition-colors group-hover:text-accent ${featured ? 'text-3xl' : 'text-xl'}`}>
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mb-3 text-sm font-medium text-[rgb(var(--color-text-secondary))]">{project.tagline}</p>
        <p className={`mb-4 text-[rgb(var(--color-text-secondary))] ${featured ? '' : 'line-clamp-3'}`}>
          {project.summary}
        </p>

        {headline.length > 0 && (
          <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-2">
            {headline.map((m) => (
              <div key={m.label} title={m.placeholder ? 'To be finalized' : undefined}>
                <dt className="text-xs text-[rgb(var(--color-text-secondary))]">{m.label}</dt>
                <dd className={`text-lg font-bold ${m.placeholder ? 'text-[rgb(var(--color-text-secondary))]' : 'text-accent'}`}>
                  {m.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mb-4 flex flex-wrap gap-2">
          {project.tags.slice(0, featured ? 6 : 4).map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>

        <div className="relative z-10 mt-auto flex flex-wrap gap-4 text-sm font-medium">
          <Link href={`/projects/${project.slug}`} className="link-primary">
            Case study →
          </Link>
          {project.repo && (
            <a href={project.repo} target="_blank" rel="noopener noreferrer" className="link-primary">
              GitHub ↗
            </a>
          )}
          {project.demo && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="link-primary">
              Demo ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
