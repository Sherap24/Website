import type { Metric } from '@/content/types';

export function MetricTile({ metric }: { metric: Metric }) {
  return (
    <div
      className="rounded-xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] p-4"
      title={metric.placeholder ? 'To be finalized' : undefined}
    >
      <p
        className={`text-2xl font-bold ${
          metric.placeholder ? 'text-[rgb(var(--color-text-secondary))] border-b border-dashed border-[rgb(var(--color-border))] inline-block' : 'text-accent'
        }`}
      >
        {metric.value}
      </p>
      <p className="mt-1 text-sm font-medium">{metric.label}</p>
      {metric.note && (
        <p className="mt-1 text-xs text-[rgb(var(--color-text-secondary))]">{metric.note}</p>
      )}
      {metric.placeholder && <span className="sr-only"> (to be finalized)</span>}
    </div>
  );
}
