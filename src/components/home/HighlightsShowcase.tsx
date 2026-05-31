import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Badge } from '@/components/Badge';

export function HighlightsShowcase() {
  return (
    <section className="container-custom py-14 md:py-20">
      <div className="mb-10 max-w-3xl">
        <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
          Signal Beyond Code
        </p>
        <h2 className="heading-display text-4xl md:text-5xl">Recent Highlights</h2>
        <p className="mt-4 text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
          Research, competition, leadership, and systems built under pressure.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="glass-panel-dark glass-sheen glass-edge p-7 lg:col-span-5">
          <p className="text-xs uppercase tracking-[0.24em] text-white/45">
            Snapshot
          </p>
          <h3 className="mt-4 text-3xl font-semibold text-white">
            Communicate clearly. Build rigorously. Lead calmly.
          </h3>
          <p className="mt-4 text-base leading-7 text-white/62">
            The throughline across debate, research, resident leadership, and
            systems work is the same: absorb complexity, create clarity, and
            deliver under pressure.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ['2×', 'National titles'],
              ['100+', 'Residents supported'],
              ['2×', 'Research posters'],
              ['$1M+', 'Optimization impact'],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-[1.25rem] border border-white/8 bg-white/[0.04] p-4"
              >
                <p className="text-2xl font-semibold text-accent">{value}</p>
                <p className="mt-1 text-sm text-white/58">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:col-span-7 md:grid-cols-2 xl:grid-cols-3">
          {siteData.achievements.slice(0, 3).map((achievement, index) => (
            <div
              key={index}
              className="rounded-[1.75rem] border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]/60 p-6 shadow-[0_10px_40px_rgba(15,23,42,0.08)] backdrop-blur-sm"
            >
              <Badge variant="accent">{achievement.category}</Badge>
              <h3 className="mt-5 text-xl font-semibold text-[rgb(var(--color-text-primary))]">
                {achievement.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-[rgb(var(--color-text-secondary))]">
                {achievement.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10">
        <Link href="/resume" className="link-primary text-lg">
          See full resume →
        </Link>
      </div>
    </section>
  );
}