'use client';

import Image from 'next/image';
import { useState } from 'react';
import { siteData } from '@/content/siteData';

const FRONT = [
  ['Degree', 'B.S. CS + B.S. Math'],
  ['Debate', '2× national champion'],
  ['Off-pitch', 'Soccer, hoops, anime'],
];

const BACK = [
  ['School', 'Mississippi State, Shackouls Honors College'],
  ['Research', '3 posters across 3 fields'],
  ['World Cup predictor', '2nd place, two years running'],
  ['On campus', 'Resident Advisor for 100+ residents'],
];

const face = 'flip-face panel relative flex flex-col overflow-hidden rounded-[1.25rem] bg-[rgb(var(--color-bg-secondary))]';
const strip = 'relative bg-chakra py-1.5 text-center text-sm font-semibold text-ink';
const muted = 'text-[rgb(var(--color-text-secondary))]';

export function PlayerCard() {
  const [flipped, setFlipped] = useState(false);
  const { personal } = siteData;

  return (
    <div className="flip relative mx-auto w-full max-w-[17rem]" data-flipped={flipped}>
      <div className="flip-inner">
        <div className={face} aria-hidden={flipped}>
          <div className="halftone absolute inset-0 opacity-60" aria-hidden />
          <div className="relative flex items-start justify-between px-4 pt-3">
            <p className="font-display leading-none">
              <span className={`block text-sm ${muted}`}>Class of</span>{' '}
              <span className="mt-1 block text-3xl text-chakra">2027</span>
            </p>
            <span className="rounded-md border-2 border-paper/80 px-2 py-0.5 font-display">MSU</span>
          </div>
          <div className="relative mx-auto -mt-3 aspect-square w-[58%]">
            <Image
              src={personal.headshot}
              alt={`${personal.name}, headshot`}
              fill
              priority
              sizes="160px"
              className="rounded-full border-4 border-chakra object-cover object-[50%_20%]"
            />
          </div>
          <p className="relative mt-2 text-center font-display text-xl leading-tight">ASAHI L. SHERPA</p>
          <dl className="relative mx-4 mb-3 mt-2 flex-1 space-y-1 border-t-2 border-paper/20 pt-2 text-sm">
            {FRONT.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3">
                <dt className={muted}>{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          <p className={strip} aria-hidden>
            Flip for more
          </p>
        </div>

        <div className={`${face} flip-back`} aria-hidden={!flipped}>
          <dl className="flex-1 space-y-3 px-4 py-4 text-sm">
            {BACK.map(([k, v]) => (
              <div key={k}>
                <dt className={muted}>{k}</dt>
                <dd className="text-base font-medium leading-snug">{v}</dd>
              </div>
            ))}
          </dl>
          <p className={strip} aria-hidden>
            Flip back
          </p>
        </div>
      </div>

      {/* Covers the card so the whole thing is clickable while its facts stay readable as text */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Flip back to the front of the card' : 'Flip for more facts'}
        className="absolute inset-0 z-10 rounded-[1.25rem] focus-visible:outline-offset-4"
      />
    </div>
  );
}
