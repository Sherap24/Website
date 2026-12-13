import type { PipelineStage } from '@/content/types';
import { Arrow } from '@/components/Arrow';

export function MethodPipeline({ stages }: { stages: PipelineStage[] }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3" aria-label="Method pipeline">
      {stages.map((s, i) => (
        <li key={s.stage} className="card relative p-4">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-research/20 text-sm font-semibold text-research">
            {i + 1}
          </span>
          <h3 className="mt-3 font-semibold">{s.stage}</h3>
          <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">{s.description}</p>
          {i < stages.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-research lg:block"
            >
              <Arrow />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
