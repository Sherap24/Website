import type { ProjectStatus } from '@/content/types';

const styles: Record<ProjectStatus, { dot: string; wrap: string }> = {
  shipped: { dot: 'bg-leadership', wrap: 'border-leadership/40 bg-leadership/10 text-leadership' },
  'in-progress': { dot: 'bg-teammate', wrap: 'border-teammate/40 bg-teammate/10 text-teammate' },
  prototype: { dot: 'bg-research', wrap: 'border-research/40 bg-research/10 text-research' },
};

export function StatusBadge({ status, label }: { status: ProjectStatus; label: string }) {
  const s = styles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${s.wrap}`}
    >
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {label}
    </span>
  );
}
