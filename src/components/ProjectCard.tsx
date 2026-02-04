import Link from 'next/link';
import Image from 'next/image';
import { Badge } from './Badge';
import type { Project } from '@/content/siteData';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="card card-hover overflow-hidden group">
      {/* Project Image */}
      <div className="relative h-48 bg-gradient-to-br from-accent/20 to-accent/5 overflow-hidden">
        <Image
          src={project.imagePath}
          alt={project.title}
          fill
          className="object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-secondary))] to-transparent opacity-60" />
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="mb-3">
          <h3 className="text-xl font-bold mb-1 group-hover:text-accent transition-colors">
            {project.title}
          </h3>
          <p className="text-sm text-[rgb(var(--color-text-secondary))] font-medium">
            {project.tagline}
          </p>
        </div>

        <p className="text-[rgb(var(--color-text-secondary))] mb-4 line-clamp-3">
          {project.description}
        </p>

        {/* Metrics */}
        <p className="text-sm text-accent font-medium mb-4">
          {project.metrics}
        </p>

        {/* Founder Care */}
        <div className="mb-4 p-3 bg-accent/5 border border-accent/20 rounded-lg">
          <p className="text-sm font-medium text-[rgb(var(--color-text-primary))]">
            💡 {project.founderCare}
          </p>
        </div>

        {/* Tech Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {project.techTags.slice(0, 4).map((tag) => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Links */}
        <div className="flex gap-3">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium link-primary"
            >
              View Code →
            </a>
          )}
          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium link-primary"
            >
              Live Demo →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
