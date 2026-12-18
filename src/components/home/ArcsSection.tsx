import Link from 'next/link';
import { getAllProjects } from '@/content/projects';
import { ArcMedia } from '@/components/projects/ArcMedia';
import { LawyerStamp } from '@/components/projects/LawyerStamp';
import { Arrow } from '@/components/Arrow';

export function ArcsSection({ showHeader = true }: { showHeader?: boolean }) {
  const all = getAllProjects();
  const main = all.filter((p) => p.featured).slice(0, 3);
  const otherWork = all.filter((p) => !main.includes(p));

  return (
    <section id="arcs" aria-labelledby="arcs-heading" className={showHeader ? 'section-gap' : 'pb-[var(--space-section)]'}>
      <div className="container-custom">
        <header className={showHeader ? 'max-w-3xl' : 'sr-only'}>
          <h2 id="arcs-heading" className="heading-display text-[clamp(3rem,7vw,5.5rem)] uppercase">
            Projects
          </h2>
          <p className="mt-4 max-w-[60ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
            A basketball shot tracker, a football forecaster and a webcam that fires a Rasengan.
          </p>
        </header>

        <ol className="mt-16 space-y-24 md:mt-20 md:space-y-32">
          {main.map((p, i) => {
            const facts = p.metrics.filter((m) => !m.placeholder).slice(0, 4);
            const flip = i % 2 === 1;
            return (
              <li key={p.slug} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
                <div className={`lg:col-span-7 ${flip ? 'lg:order-2' : ''}`}>
                  <div className="relative">
                    <Link
                      href={`/projects/${p.slug}`}
                      tabIndex={-1}
                      aria-hidden
                      className="group panel relative block aspect-[16/10] overflow-hidden rounded-xl bg-ink"
                    >
                      <ArcMedia
                        video={p.video}
                        image={p.image}
                        alt={`${p.title} demo`}
                        sizes="(max-width: 1024px) 100vw, 58vw"
                      />
                      <span className="absolute left-0 top-0 z-10 rounded-br-lg bg-chakra px-3 py-1 font-display text-lg leading-tight text-ink">
                        {p.category}
                      </span>
                    </Link>
                    {p.stamp && (
                      <LawyerStamp text={p.stamp} className="absolute -bottom-5 right-4 max-w-[15rem] md:right-8" />
                    )}
                  </div>
                  {p.mediaCaption && (
                    <p className={`max-w-[65ch] text-sm leading-6 text-[rgb(var(--color-text-secondary))] ${p.stamp ? 'mt-10' : 'mt-3'}`}>
                      {p.mediaCaption}
                    </p>
                  )}
                </div>

                <div className={`min-w-0 lg:col-span-5 ${flip ? 'lg:order-1' : ''}`}>
                  <h3 className="heading-display text-balance text-[clamp(2.6rem,4.6vw,3.8rem)]">
                    <Link href={`/projects/${p.slug}`} className="hover:text-chakra">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-xl leading-8">{p.tagline}</p>
                  <p className="mt-4 max-w-[60ch] leading-7 text-[rgb(var(--color-text-secondary))]">{p.summary}</p>

                  {facts.length > 0 && (
                    <dl className="mt-7 grid grid-cols-2 border-2 border-paper/80">
                      {facts.map((m) => (
                        <div key={m.label} className="border-paper/25 p-3 odd:border-r-2 [&:nth-child(n+3)]:border-t-2" title={m.note}>
                          <dd className="stat-num text-2xl font-bold text-paper">{m.value}</dd>
                          <dt className="mt-0.5 text-sm text-[rgb(var(--color-text-secondary))]">{m.label}</dt>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="mt-7 flex flex-wrap items-center gap-5">
                    <Link href={`/projects/${p.slug}`} className="btn-primary">
                      Read case study <Arrow />
                    </Link>
                    {p.video && (
                      <Link href={`/projects/${p.slug}#demo`} className="link-primary inline-flex items-center gap-1">
                        Watch demo <Arrow />
                      </Link>
                    )}
                    {p.repo && (
                      <a href={p.repo} target="_blank" rel="noopener noreferrer" className="link-primary inline-flex items-center gap-1">
                        Code <Arrow dir="out" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-28 md:mt-36">
          <h3 className="heading-display text-[clamp(2.2rem,4vw,3rem)] uppercase">Other work</h3>
          <ul className="mt-6 border-t-2 border-paper/80">
            {otherWork.map((p) => (
              <li key={p.slug} className="border-b border-[rgb(var(--color-border))]">
                <Link
                  href={`/projects/${p.slug}`}
                  className="group grid items-baseline gap-1 py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:gap-6"
                >
                  <span className="font-display text-2xl transition-[color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-2 group-hover:text-chakra">{p.title}</span>
                  <span className="text-[rgb(var(--color-text-secondary))]">{p.tagline}</span>
                  <span className="stat-num text-sm text-[rgb(var(--color-text-secondary))] transition-colors group-hover:text-chakra">{p.year}</span>
                </Link>
              </li>
            ))}
            <li className="border-b border-[rgb(var(--color-border))]">
              <Link
                href="/research"
                className="group grid items-baseline gap-1 py-5 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] sm:gap-6"
              >
                <span className="font-display text-2xl transition-[color,transform] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-2 group-hover:text-chakra">Research</span>
                <span className="text-[rgb(var(--color-text-secondary))]">
                  Three research posters: particle physics, sleep EEG, construction video
                </span>
                <span className="stat-num text-sm text-[rgb(var(--color-text-secondary))] transition-colors group-hover:text-chakra">2024–26</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
