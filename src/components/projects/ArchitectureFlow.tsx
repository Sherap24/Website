import type { PipelineStage } from '@/content/types';

/** Pipeline read top to bottom like a track listing: order matters, so the numbers stay. */
export function ArchitectureFlow({ stages }: { stages: PipelineStage[] }) {
  return (
    <ol className="border-t-2 border-paper/80" aria-label="Pipeline stages">
      {stages.map((s, i) => (
        <li
          key={s.stage}
          className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 border-b border-paper/15 py-4 sm:grid-cols-[2.5rem_minmax(0,11rem)_minmax(0,1fr)] sm:gap-x-6"
        >
          <span className="stat-num text-sm text-chakra">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="font-display text-2xl leading-tight">{s.stage}</h3>
          <p className="col-start-2 leading-7 text-[rgb(var(--color-text-secondary))] sm:col-start-3">{s.description}</p>
        </li>
      ))}
    </ol>
  );
}
