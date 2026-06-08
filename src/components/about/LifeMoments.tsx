import Image from 'next/image';
import { siteData } from '@/content/siteData';

type Accent = 'engineer' | 'teammate' | 'leadership' | 'research';

const accentStyles: Record<
  Accent,
  { border: string; dot: string; label: string }
> = {
  engineer: {
    border: 'border-engineer/30',
    dot: 'bg-engineer',
    label: 'text-engineer',
  },
  teammate: {
    border: 'border-teammate/30',
    dot: 'bg-teammate',
    label: 'text-teammate',
  },
  leadership: {
    border: 'border-leadership/30',
    dot: 'bg-leadership',
    label: 'text-leadership',
  },
  research: {
    border: 'border-research/30',
    dot: 'bg-research',
    label: 'text-research',
  },
};

function MomentCard({
  title,
  caption,
  imagePath,
  imagePosition,
  accent,
  featured = false,
}: {
  title: string;
  caption: string;
  imagePath: string;
  imagePosition: string;
  accent: Accent;
  featured?: boolean;
}) {
  const styles = accentStyles[accent];

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border ${styles.border} ${
        featured ? 'min-h-[280px] md:min-h-[320px]' : 'min-h-[220px] md:min-h-[260px]'
      }`}
    >
      <Image
        src={imagePath}
        alt=""
        fill
        className="object-cover scale-[0.92] transition-transform duration-500 group-hover:scale-100"
        style={{ objectPosition: imagePosition }}
        sizes={
          featured
            ? '(max-width: 768px) 100vw, 1200px'
            : '(max-width: 768px) 100vw, 560px'
        }
      />

      <div
        className="absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-primary))] via-[rgb(var(--color-bg-primary))]/55 to-[rgb(var(--color-bg-primary))]/15"
        aria-hidden
      />

      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <div className="mb-2 flex items-center gap-2">
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${styles.dot}`} aria-hidden />
          <h3 className={`text-sm font-semibold uppercase tracking-[0.18em] ${styles.label}`}>
            {title}
          </h3>
        </div>
        <p className="max-w-2xl text-sm leading-6 text-[rgb(var(--color-text-primary))]/90 md:text-[0.95rem] md:leading-7">
          {caption}
        </p>
      </div>
    </article>
  );
}

export function LifeMoments() {
  const { lifeMoments } = siteData.about;
  const featured = lifeMoments.find((m) => m.featured)!;
  const rest = lifeMoments.filter((m) => !m.featured);

  return (
    <section className="py-12 md:py-16" aria-labelledby="life-moments-heading">
      <div className="container-custom">
        <div className="mb-8 max-w-2xl md:mb-10">
          <p className="mb-2 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
            Beyond the notebook
          </p>
          <h2
            id="life-moments-heading"
            className="heading-display text-2xl md:text-3xl"
          >
            A fuller picture
          </h2>
          <p className="mt-3 text-[rgb(var(--color-text-secondary))]">
            The work is real, but so is the rest of it. Competition, community, and
            showing up for people matter as much as the metrics.
          </p>
        </div>

        <div className="space-y-4 md:space-y-5">
          <MomentCard {...featured} featured />

          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            {rest.map((moment) => (
              <MomentCard key={moment.title} {...moment} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
