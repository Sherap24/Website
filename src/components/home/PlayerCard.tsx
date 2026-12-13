'use client';

import Image from 'next/image';
import { useState } from 'react';
import { siteData } from '@/content/siteData';

/** Attributes are self-scouted and entirely biased. */
const ATTRS = [
  { k: 'CUR', label: 'Curiosity', v: 99 },
  { k: 'CMP', label: 'Competitiveness', v: 97 },
  { k: 'DEB', label: 'Debate', v: 96 },
  { k: 'MTH', label: 'Math', v: 90 },
  { k: 'VIS', label: 'Computer vision', v: 89 },
  { k: 'BNT', label: 'Banter', v: 93 },
];

const BACK = [
  ['Club', 'Mississippi State · Honors College'],
  ['Degree', 'B.S. CS + B.S. Math, May 2027'],
  ['Honours', '2× National IPDA Debate Champion'],
  ['Lab', '3 research posters across 3 fields'],
  ['Off-pitch', 'Night-league soccer, pickup hoops, too much anime'],
];

export function PlayerCard() {
  const [flipped, setFlipped] = useState(false);
  const { personal } = siteData;

  return (
    <div className="flip mx-auto w-full max-w-[21rem]" data-flipped={flipped}>
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={flipped ? 'Show player card front' : 'Flip player card for the scouting report'}
        className="flip-inner w-full rounded-[1.25rem] text-left focus-visible:outline-offset-4"
      >
        {/* Front */}
        <div className="flip-face panel relative overflow-hidden rounded-[1.25rem] bg-[rgb(var(--color-bg-secondary))]">
          <div className="halftone absolute inset-0 opacity-60" aria-hidden />
          <div className="relative flex items-start justify-between px-5 pt-4">
            <div className="leading-none">
              <span className="stat-num block text-5xl font-bold text-chakra">94</span>
              <span className="mt-1 block font-display text-xl">GEN</span>
            </div>
            <span className="rounded-md border-2 border-paper/80 px-2 py-0.5 font-display text-lg">MSU</span>
          </div>
          <div className="relative mx-auto -mt-4 aspect-square w-[72%]">
            <Image
              src={personal.headshot}
              alt={`${personal.name}, headshot`}
              fill
              priority
              sizes="240px"
              className="rounded-full border-4 border-chakra object-cover"
            />
          </div>
          <p className="relative mt-3 text-center font-display text-[1.7rem] leading-tight">ASAHI L. SHERPA</p>
          <dl className="relative mx-5 mt-3 grid grid-cols-2 gap-x-6 gap-y-1 border-t-2 border-paper/20 pb-4 pt-3">
            {ATTRS.map((a) => (
              <div key={a.k} className="flex items-baseline gap-2" title={a.label}>
                <dd className="stat-num text-lg font-bold">{a.v}</dd>
                <dt className="font-display text-base text-[rgb(var(--color-text-secondary))]">
                  {a.k}
                  <span className="sr-only"> ({a.label})</span>
                </dt>
              </div>
            ))}
          </dl>
          <p className="relative bg-chakra py-1.5 text-center text-sm font-semibold text-ink">Tap for the scouting report</p>
        </div>

        {/* Back */}
        <div className="flip-face flip-back panel flex flex-col rounded-[1.25rem] bg-[rgb(var(--color-bg-secondary))] px-5 py-4">
          <p className="font-display text-3xl text-chakra">Scouting report</p>
          <dl className="mt-3 flex-1 space-y-3 text-base">
            {BACK.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[rgb(var(--color-text-secondary))]">{k}</dt>
                <dd className="font-medium leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 border-t-2 border-paper/20 pt-2 text-sm text-[rgb(var(--color-text-secondary))]">
            Plays every position badly at first, then not badly.
          </p>
        </div>
      </button>
    </div>
  );
}
