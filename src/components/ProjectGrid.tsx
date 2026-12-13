'use client';

import { useMemo, useState } from 'react';
import { ProjectCard } from './ProjectCard';
import type { ProjectEntry } from '@/content/types';

interface ProjectGridProps {
  projects: ProjectEntry[];
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  const [active, setActive] = useState('All');
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((p) => p.category)))],
    [projects],
  );
  const sorted = useMemo(() => [...projects].sort((a, b) => a.order - b.order), [projects]);
  const visible = active === 'All' ? sorted : sorted.filter((p) => p.category === active);
  const leadSlug = active === 'All' ? (sorted.find((p) => p.featured) ?? sorted[0])?.slug : undefined;

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="mb-8 flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={active === c}
            onClick={() => setActive(c)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              active === c
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-accent/60 hover:text-[rgb(var(--color-text-primary))]'
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {visible.length} projects
      </p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((p) => (
          <ProjectCard key={p.slug} project={p} featured={p.slug === leadSlug} />
        ))}
      </div>
    </div>
  );
}
