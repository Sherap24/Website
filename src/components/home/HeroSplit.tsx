'use client';

import { motion, useReducedMotion } from 'motion/react';
import Link from 'next/link';
import { useState } from 'react';
import { ConstellationBackdrop, type ConstellationFocus } from './ConstellationBackdrop';
import { homeContent } from './homeContent';

type Mode = 'research' | 'engineer';
const MODES: Mode[] = ['research', 'engineer'];

export function HeroSplit() {
  const [mode, setMode] = useState<Mode>('research');
  const reduce = useReducedMotion();
  const focus: ConstellationFocus = mode;
  const motionProps = reduce
    ? {}
    : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 } };
  const { ctas, modes, quickLinks } = homeContent;
  const active = modes[mode];

  return (
    <section className="section-atmosphere relative overflow-hidden" aria-labelledby="hero-heading">
      <ConstellationBackdrop activeCluster={focus} />
      <div className="container-custom relative z-10 pb-10 pt-12 md:pb-14 md:pt-20">
        <motion.div {...motionProps} transition={{ duration: 0.55, ease: 'easeOut' }}>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/90 px-3 py-1 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
            <span className="inline-block h-2 w-2 rounded-full bg-research" aria-hidden />
            {homeContent.eyebrow}
          </p>
          <h1
            id="hero-heading"
            className="heading-display text-balance max-w-4xl text-[2.1rem] leading-[1.08] sm:text-5xl lg:text-[3.6rem]"
          >
            {homeContent.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[rgb(var(--color-text-secondary))] md:text-lg md:leading-8">
            {homeContent.intro}
          </p>

          <ul className="mt-5 flex flex-wrap gap-2" aria-label="Focus areas">
            {homeContent.domains.map((d) => (
              <li
                key={d}
                className="rounded-full border border-[rgb(var(--color-border))] px-3 py-1 text-xs text-[rgb(var(--color-text-secondary))]"
              >
                {d}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={ctas.primary.href} className="btn-primary">
              {ctas.primary.label}
            </Link>
            <Link href={ctas.secondary.href} className="btn-secondary">
              {ctas.secondary.label}
            </Link>
            <Link href={ctas.tertiary.href} className="link-primary px-2 text-sm font-medium">
              {ctas.tertiary.label} →
            </Link>
          </div>
        </motion.div>

        <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-5">
          <div className="card p-5 md:col-span-3 md:p-6">
            <div role="tablist" aria-label="Two modes of one practice" className="mb-4 inline-flex rounded-full border border-[rgb(var(--color-border))] p-1">
              {MODES.map((m) => (
                <button
                  key={m}
                  role="tab"
                  type="button"
                  id={`mode-tab-${m}`}
                  aria-selected={mode === m}
                  aria-controls="mode-panel"
                  onClick={() => setMode(m)}
                  onMouseEnter={() => setMode(m)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    mode === m
                      ? 'bg-[rgb(var(--color-text-primary))] text-[rgb(var(--color-bg-primary))]'
                      : 'text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text-primary))]'
                  }`}
                >
                  {modes[m].title}
                </button>
              ))}
            </div>
            <div id="mode-panel" role="tabpanel" aria-labelledby={`mode-tab-${mode}`}>
              <p className="leading-7 text-[rgb(var(--color-text-primary))]">{active.blurb}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-[rgb(var(--color-text-secondary))]">
                {active.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className={mode === 'research' ? 'text-research' : 'text-engineer'} aria-hidden>
                      ◆
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link href={active.href} className="link-primary mt-5 inline-block text-sm font-medium">
                {active.cta}
              </Link>
            </div>
          </div>

          <nav aria-label="Quick links" className="card p-5 md:col-span-2 md:p-6">
            <p className="mb-3 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
              Jump to
            </p>
            <ul className="divide-y divide-[rgb(var(--color-border))]">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  {l.external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between py-2.5 text-sm hover:text-accent"
                    >
                      {l.label}
                      <span aria-hidden>↗</span>
                    </a>
                  ) : (
                    <Link href={l.href} className="flex items-center justify-between py-2.5 text-sm hover:text-accent">
                      {l.label}
                      <span aria-hidden>→</span>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
