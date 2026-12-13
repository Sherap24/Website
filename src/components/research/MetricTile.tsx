import type { Metric } from '@/content/types';

export function MetricTile({ metric }: { metric: Metric }) {
  return (
    <div className="card p-4">
      <p className="font-display text-lg text-chakra">
        {metric.label}
      </p>
      <p className="mt-1 text-2xl font-bold text-[rgb(var(--color-text-primary))]">
        {metric.value}
        {metric.placeholder && (
          <span
            className="ml-2 align-middle text-xs font-medium text-[rgb(var(--color-text-secondary))]"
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
