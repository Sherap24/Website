'use client';

import { useMemo, useState } from 'react';
import type { ResearchEntry } from '@/content/types';
import { ResearchCard } from './ResearchCard';

export function ResearchIndex({ entries }: { entries: ResearchEntry[] }) {
  const tags = useMemo(
    () => Array.from(new Set(entries.flatMap((e) => e.tags))).sort(),
    [entries]
  );
  const [active, setActive] = useState<string | null>(null);
  const shown = active ? entries.filter((e) => e.tags.includes(active)) : entries;

  return (
    <div>
      <div role="group" aria-label="Filter research by topic" className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActive(null)}
          aria-pressed={active === null}
          className={chip(active === null)}
        >
          All
        </button>
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActive(active === t ? null : t)}
            aria-pressed={active === t}
            className={chip(active === t)}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} research {shown.length === 1 ? 'project' : 'projects'} shown
      </p>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((e) => (
          <ResearchCard key={e.slug} entry={e} />
        ))}
      </div>
    </div>
  );
}

function chip(on: boolean) {
  return `rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
    on
      ? 'border-research bg-research/20 text-[rgb(var(--color-text-primary))]'
      : 'border-[rgb(var(--color-border))] text-[rgb(var(--color-text-secondary))] hover:border-research'
  }`;
}
