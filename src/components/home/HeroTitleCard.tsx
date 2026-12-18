import { siteData } from '@/content/siteData';
import { PlayerCard } from './PlayerCard';
import { Arrow } from '@/components/Arrow';

const { personal } = siteData;

export function HeroTitleCard() {
  return (
    <section aria-labelledby="hero-heading" className="relative isolate overflow-hidden">
      <div className="speedlines -z-10" aria-hidden />
      <div className="pitch-lines -z-10 hidden md:block" aria-hidden />

      <div className="container-custom grid items-center gap-12 py-8 md:min-h-[min(82svh,46rem)] md:grid-cols-[minmax(0,1fr)_minmax(14rem,17rem)] md:py-14 lg:gap-16">
        <div className="min-w-0">
          <p className="mb-3 font-medium text-[rgb(var(--color-text-secondary))] md:mb-5 md:text-lg">
            {personal.headline}
          </p>

          <h1 id="hero-heading" className="heading-display uppercase">
            <span className="wipe-in block text-[clamp(3.25rem,8.4vw,7rem)] leading-[1.02]" style={{ animationDelay: '120ms' }}>
              Asahi Lama{' '}
            </span>
            <span
              className="wipe-in title-outline block text-[clamp(3.25rem,8.4vw,7rem)] leading-[1.02]"
              style={{ animationDelay: '280ms' }}
            >
              Sherpa{' '}
            </span>
            <span
              className="wipe-in mt-3 block text-[clamp(1.65rem,3.9vw,3.2rem)] leading-[1.1] text-chakra"
              style={{ animationDelay: '440ms' }}
            >
              {personal.role}
            </span>
          </h1>

          <p className="mt-4 max-w-[36rem] text-lg leading-7 md:mt-6 md:text-xl md:leading-8">{personal.tagline}</p>
          <p className="mt-3 text-sm text-[rgb(var(--color-text-secondary))] md:text-base">{personal.fact}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 md:mt-8">
            <a href="#arcs" className="btn-primary">
              View projects <Arrow dir="down" />
            </a>
            <a href={personal.resumePath} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              Résumé
            </a>
            <a href={`mailto:${personal.email}`} className="link-primary py-2">
              Email me
            </a>
          </div>
        </div>

        <PlayerCard />
      </div>
    </section>
  );
}
