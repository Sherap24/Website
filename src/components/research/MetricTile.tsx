import type { Metric } from '@/content/types';

export function MetricTile({ metric }: { metric: Metric }) {
  return (
    <div className="card p-4">
      <p className="text-xs uppercase tracking-[0.18em] text-[rgb(var(--color-text-secondary))]">
        {metric.label}
      </p>
      <p className="mt-1 text-2xl font-bold text-[rgb(var(--color-text-primary))]">
        {metric.value}
        {metric.placeholder && (
          <span
            className="ml-2 align-middle text-[10px] font-medium uppercase tracking-wider text-[rgb(var(--color-text-secondary))]"
            title="Provisional value"
          >
            provisional
          </span>
        )}
      </p>
      {metric.note && (
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">{metric.note}</p>
      )}
    </div>
  );
}
