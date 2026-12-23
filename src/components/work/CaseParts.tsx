import type { Link as LinkData, PipelineStage } from '@/content/types';

/** A heading in the left columns, reading text on the right. */
export function CaseSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-x-6 gap-y-4 pt-14 md:grid-cols-12 md:pt-20">
      <h2 id={id} className="statement md:col-span-4">
        {title}
      </h2>
      <div className="measure md:col-span-7 md:col-start-6">{children}</div>
    </section>
  );
}

export function TextList({ items }: { items: string[] }) {
  return (
    <ul className="prose-list">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

export function Stages({ stages }: { stages: PipelineStage[] }) {
  return (
    <dl className="space-y-5">
      {stages.map((s) => (
        <div key={s.stage}>
          <dt className="ui !font-bold">{s.stage}</dt>
          <dd className="mt-0.5">{s.description}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SourceLinks({ links }: { links: LinkData[] }) {
  return (
    <ul className="space-y-1.5">
      {links.map((l) => (
        <li key={l.href}>
          <a href={l.href}>{l.label}</a>
        </li>
      ))}
    </ul>
  );
}
