import type { PipelineStage } from '@/content/types';

export function ArchitectureFlow({ stages }: { stages: PipelineStage[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Pipeline stages">
      {stages.map((s, i) => (
        <li
          key={s.stage}
          className="relative rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] p-4"
        >
          <span className="mb-2 flex h-6 w-6 items-center justify-center rounded-full bg-research/20 text-xs font-bold text-research">
            {i + 1}
          </span>
          <h3 className="font-semibold">{s.stage}</h3>
          <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">{s.description}</p>
          {i < stages.length - 1 && (
            <span
              aria-hidden
              className="absolute -bottom-3 left-1/2 z-10 -translate-x-1/2 text-research sm:hidden"
            >
              ↓
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
