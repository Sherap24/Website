import type { Glance as GlanceData, Link as LinkData } from '@/content/types';
import { Arrow } from '@/components/Arrow';

/**
 * Three-line summary for reviewers: what I did, what was evaluated, what came out.
 * Sits near the top of every featured case study, with the evidence links beside it.
 */
export function Glance({
  glance,
  links = [],
  className = '',
}: {
  glance: GlanceData;
  links?: (LinkData | false | undefined)[];
  className?: string;
}) {
  const rows: [string, string][] = [
    ['My contribution', glance.contribution],
    ['What was evaluated', glance.evaluated],
    ['Strongest result or limitation', glance.result],
  ];
  const shown = links.filter(Boolean) as LinkData[];
  return (
    <section
      aria-label="At a glance"
      className={`rounded-lg border-2 border-chakra/70 bg-chakra/[0.04] p-5 md:p-6 ${className}`}
    >
      <p className="font-display text-lg uppercase tracking-wide text-chakra">At a glance</p>
      <dl className="mt-3 grid gap-4 md:grid-cols-3">
        {rows.map(([label, text]) => (
          <div key={label}>
            <dt className="text-sm font-semibold">{label}</dt>
            <dd className="mt-1 leading-7 text-[rgb(var(--color-text-secondary))]">{text}</dd>
          </div>
        ))}
      </dl>
      {shown.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[rgb(var(--color-border))] pt-4 text-sm font-medium">
          {shown.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="link-primary inline-flex items-center gap-1"
                {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {l.label} {l.external ? <Arrow dir="out" /> : <Arrow />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
