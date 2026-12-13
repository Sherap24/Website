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
      <p className="mb-2 font-display text-xl text-chakra">{eyebrow}</p>
      <h2 id={id} className="heading-display text-[clamp(2.6rem,5.5vw,4.5rem)] uppercase">
        {title}
      </h2>
      {subtitle && <p className="mt-3 text-base leading-7 text-[rgb(var(--color-text-secondary))]">{subtitle}</p>}
    </div>
  );
}
