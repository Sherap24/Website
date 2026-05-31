import Image from 'next/image';
import { Badge } from './Badge';
import type { Project } from '@/content/siteData';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article
      id={project.slug}
      className="card card-hover group scroll-mt-24 overflow-hidden"
    >
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-research/10 to-[rgb(var(--color-bg-secondary))]">
        <Image
          src={project.imagePath}
          alt={project.title}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))]/90 via-[rgb(var(--color-bg-secondary))]/20 to-transparent" />
      </div>

      <div className="p-6">
        <div className="mb-3">
          <h3 className="mb-1 text-xl font-bold transition-colors group-hover:text-accent">
            {project.title}
          </h3>
          <p className="text-sm font-medium text-[rgb(var(--color-text-secondary))]">
            {project.tagline}
          </p>
        </div>

        <p className="mb-4 line-clamp-3 text-[rgb(var(--color-text-secondary))]">
          {project.description}
        </p>

        <p className="mb-4 text-sm font-medium text-accent">{project.metrics}</p>

        <div className="mb-4 rounded-lg border border-accent/20 bg-accent/5 p-3">
          <p className="text-sm font-medium text-[rgb(var(--color-text-primary))]">
            {project.founderCare}
          </p>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {project.techTags.slice(0, 4).map((tag) => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>

        <div className="flex gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary text-sm font-medium"
            >
              View Code →
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary text-sm font-medium"
            >
              Live Demo →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
