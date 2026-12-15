import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { PlayerCard } from './PlayerCard';
import { LiveTicker } from './LiveTicker';
import { Arrow } from '@/components/Arrow';

const LINES = [
  { text: 'Curious.', cls: '' },
  { text: 'Competitive.', cls: '' },
  { text: 'Generalist.', cls: 'title-outline' },
];

export function HeroTitleCard() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      <div className="speedlines -z-10" aria-hidden />
      <div className="pitch-lines -z-10 hidden md:block" aria-hidden />

      <div className="container-custom grid min-h-[calc(100svh-4rem-2.75rem)] items-center gap-12 py-12 md:grid-cols-[minmax(0,1fr)_minmax(19rem,22rem)] lg:gap-16 md:py-16">
        <div className="min-w-0">
          <p className="mb-6 inline-flex items-center gap-3 text-base text-[rgb(var(--color-text-secondary))]">
            <span className="rounded bg-chakra px-2 py-0.5 font-display text-lg leading-tight text-ink">EP. 01</span>
            Now airing:{' '}
            <Link href="/projects/notadegen" className="font-medium text-paper underline decoration-chakra decoration-2 underline-offset-4 hover:text-chakra">
              NotADegen
            </Link>
          </p>

          <h1 id="hero-heading" className="heading-display text-[clamp(3rem,7.6vw,7rem)] uppercase leading-[1.02]">
            {LINES.map((l, i) => (
              <span
                key={l.text}
                className={`wipe-in block whitespace-nowrap ${l.cls}`}
                style={{ animationDelay: `${120 + i * 160}ms` }}
              >
                {l.text}
              </span>
            ))}
          </h1>

          <p className="mt-6 max-w-[34rem] text-lg leading-8 text-[rgb(var(--color-text-secondary))] md:text-xl md:leading-9">
            I&apos;m <span className="text-paper">{siteData.personal.name}</span>, CS + Math at Mississippi State. I build
            things that see, predict and keep score, then argue about the results.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#start" className="btn-primary text-ink">
              Start here <Arrow dir="down" />
            </a>
            <a
              href={siteData.personal.academicCvPath}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              Academic CV (PDF)
            </a>
            <a href="#arcs" className="link-primary inline-flex items-center gap-1 font-medium">
              Watch the arcs <Arrow dir="down" />
            </a>
          </div>
        </div>

        <div className="w-full min-w-0 md:justify-self-center lg:-translate-x-[6%]">
          <PlayerCard />
        </div>
      </div>

      <LiveTicker />
    </section>
  );
}
