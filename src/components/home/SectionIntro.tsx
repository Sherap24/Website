export function SectionIntro({
  id,
  eyebrow,
  title,
  subtitle,
}: {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8 max-w-2xl">
      <p className="mb-2 text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">{eyebrow}</p>
      <h2 id={id} className="heading-display text-3xl md:text-4xl">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-base leading-7 text-[rgb(var(--color-text-secondary))]">{subtitle}</p>}
    </div>
  );
}
