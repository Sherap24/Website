'use client';

import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { siteData } from '@/content/siteData';
import { ConstellationBackdrop } from './ConstellationBackdrop';

type ViewMode = 'engineer' | 'teammate';

const { hero } = siteData.personal;

const engineerScene = {
  shell:
    'bg-[radial-gradient(circle_at_top_left,rgba(201,111,91,0.22),transparent_28%),linear-gradient(180deg,#0b0f1a_0%,#111827_50%,#0b0f1a_100%)]',
  overlay: 'hero-grid-dark',
  highlight: 'border-engineer/25 bg-engineer/10 text-white/78',
  orb: 'bg-engineer/15',
};

const teammateScene = {
  shell:
    'bg-[radial-gradient(circle_at_top_left,rgba(214,179,106,0.14),transparent_24%),linear-gradient(180deg,#12141f_0%,#1a1d2e_40%,#0f1118_100%)]',
  roomGlow:
    'bg-[radial-gradient(circle_at_50%_30%,rgba(214,179,106,0.16),transparent_28%),radial-gradient(circle_at_70%_65%,rgba(201,111,91,0.10),transparent_24%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]',
  highlight: 'border-teammate/35 bg-teammate/14 text-white/85',
  cta: 'border-teammate/30 bg-teammate/12 text-white/80',
};

export function HeroSplit() {
  const [activeView, setActiveView] = useState<ViewMode>('engineer');
  const prefersReducedMotion = useReducedMotion();

  const motionProps = prefersReducedMotion
    ? {}
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } };

  const engineerHighlights = siteData.projects.map((project) => ({
    label: project.title,
    note: project.tagline,
  }));

  const teammateHighlights = siteData.achievements.slice(0, 3).map((item) => ({
    label: item.title,
    note: item.category,
  }));

  return (
    <section className="section-atmosphere relative overflow-hidden">
      <ConstellationBackdrop activeCluster={activeView} />

      <div className="container-custom relative z-10 pt-12 pb-6 md:pt-16 md:pb-10">
        <motion.div
          {...motionProps}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="mb-5 md:mb-7"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/90 px-3 py-1 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
            <span className="inline-block h-2 w-2 rounded-full bg-engineer" />
            {hero.eyebrow}
          </div>

          <div className="max-w-4xl space-y-4">
            <h1 className="heading-display text-balance max-w-5xl text-[2rem] leading-[1.05] sm:text-4xl md:text-5xl lg:text-[3.5rem] lg:leading-[1.04]">
              {siteData.personal.headline}
            </h1>

            <p className="max-w-2xl text-base leading-7 text-[rgb(var(--color-text-secondary))] md:text-lg md:leading-8">
              {siteData.personal.tagline}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              {hero.ctas.map((cta) => (
                <Link
                  key={cta.href}
                  href={cta.href}
                  className={`w-full sm:w-auto ${cta.href === '/projects' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {cta.label}
                </Link>
              ))}
            </div>
          </div>
        </motion.div>

        <motion.div
          {...(prefersReducedMotion
            ? {}
            : {
                initial: { opacity: 0, y: 22 },
                animate: { opacity: 1, y: 0 },
              })}
          transition={{ duration: 0.7, delay: 0.08, ease: 'easeOut' }}
          className="overflow-hidden rounded-2xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/60"
        >
          <div className="border-b border-[rgb(var(--color-border))] px-4 py-3 md:px-6">
            <p className="text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
              Engineer · Teammate
            </p>
          </div>

          <div className="grid lg:grid-cols-2">
            <Link
              href={hero.identity.engineer.href}
              className="block rounded-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-engineer/60"
              onFocus={() => setActiveView('engineer')}
            >
              <motion.div
                onHoverStart={() => setActiveView('engineer')}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                animate={{ opacity: activeView === 'engineer' ? 1 : 0.92 }}
                transition={{ duration: 0.25 }}
                className={`group relative overflow-hidden border-b border-[rgb(var(--color-border))] text-white transition-shadow lg:border-b-0 lg:border-r hover:shadow-[0_0_40px_rgba(201,111,91,0.16)] ${engineerScene.shell}`}
              >
                <div className={`absolute inset-0 ${engineerScene.overlay} opacity-50`} />
                <div
                  className={`absolute left-[-8%] top-[8%] h-44 w-44 rounded-full blur-3xl ${engineerScene.orb}`}
                />

                <div className="relative p-5 md:p-7">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-[0.22em] text-engineer/80">
                        Systems &amp; shipping
                      </p>
                      <h2 className="heading-display max-w-xl text-2xl leading-tight md:text-3xl">
                        {hero.identity.engineer.title}
                      </h2>
                    </div>

                    <span className="inline-flex shrink-0 self-start rounded-full border border-engineer/30 bg-engineer/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/75 transition group-hover:bg-engineer/15">
                      {hero.identity.engineer.ctaLabel}
                    </span>
                  </div>

                  <p className="max-w-xl text-sm leading-7 text-white/72 md:text-base">
                    {hero.identity.engineer.blurb}
                  </p>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                    {engineerHighlights.map(({ label, note }) => (
                      <div
                        key={label}
                        className={`rounded-xl border p-3 ${engineerScene.highlight}`}
                      >
                        <p className="text-[11px] uppercase tracking-[0.18em] text-engineer/70">
                          {label}
                        </p>
                        <p className="mt-1 text-sm leading-snug text-white/78">{note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </Link>

            <Link
              href={hero.identity.teammate.href}
              className="block outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teammate/60"
              onFocus={() => setActiveView('teammate')}
            >
              <motion.div
                onHoverStart={() => setActiveView('teammate')}
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                animate={{ opacity: activeView === 'teammate' ? 1 : 0.92 }}
                transition={{ duration: 0.25 }}
                className={`group relative overflow-hidden text-white transition-shadow hover:shadow-[0_0_40px_rgba(214,179,106,0.14)] ${teammateScene.shell}`}
              >
                <div className={`absolute inset-0 ${teammateScene.roomGlow}`} />

                <div className="relative p-5 md:p-7">
                  <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-[0.22em] text-teammate/90">
                        Communication &amp; leadership
                      </p>
                      <h2 className="heading-display max-w-xl text-2xl leading-tight text-white md:text-3xl">
                        {hero.identity.teammate.title}
                      </h2>
                    </div>

                    <span
                      className={`inline-flex shrink-0 self-start rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.18em] transition group-hover:opacity-90 ${teammateScene.cta}`}
                    >
                      {hero.identity.teammate.ctaLabel}
                    </span>
                  </div>

                  <p className="max-w-xl text-sm leading-7 text-white/72 md:text-base">
                    {hero.identity.teammate.blurb}
                  </p>

                  <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                    {teammateHighlights.map(({ label, note }) => (
                      <div
                        key={label}
                        className={`rounded-xl border p-3 ${teammateScene.highlight}`}
                      >
                        <p className="text-[11px] uppercase tracking-[0.18em] text-teammate/80">
                          {note}
                        </p>
                        <p className="mt-1 text-sm leading-snug text-white/85">{label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
