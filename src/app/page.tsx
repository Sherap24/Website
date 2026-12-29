import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/site/Shell';
import { StickyHeader } from '@/components/site/StickyHeader';
import { Footer } from '@/components/site/Footer';
import { ChargeRasengan } from '@/components/fx/ChargeRasengan';
import { Agents } from '@/components/home/Agents';
import { ForecastGame } from '@/components/home/ForecastGame';
import { ProofTiles } from '@/components/home/ProofTiles';
import { StretchName } from '@/components/home/StretchName';
import { getProject, JUTSUNAMI_ONLINE } from '@/content/projects';
import { siteData } from '@/content/siteData';

const { personal, contact } = siteData;

const DOORS = [
  {
    href: '/projects',
    title: 'Projects',
    text: 'The full story of each one: how it was built, how it was tested and what still fails.',
    ground: 'navy',
  },
  {
    href: '/research',
    title: 'Research',
    text: 'Three posters: construction sites, particle physics and sleep.',
    ground: 'pine',
  },
  {
    href: '/cv',
    title: 'The museum',
    text: 'My degrees, jobs and trophies, hung on a wall you can walk along.',
    ground: 'plum',
  },
];

export default function HomePage() {
  const notadegen = getProject('notadegen')!;

  return (
    <>
      <StickyHeader className="cover-header">
        <SiteNav current="/" />
      </StickyHeader>
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <section className="cover" aria-labelledby="name">
          <div className="cover-inner">
            <h1 id="name" className="cover-name">
              <span className="sr-only">{personal.name}</span>
              <StretchName>Asahi</StretchName>
            </h1>
            <div className="cover-text">
              <p className="ui !text-[clamp(1.125rem,1.7vw,1.5rem)] !font-bold !leading-[1.2]">{personal.tagline}</p>
              <p className="lead mt-3">{personal.seeking}</p>
              <div className="cover-actions ui">
                <a href={JUTSUNAMI_ONLINE} className="btn">
                  Play the live game
                </a>
                {contact.bookingUrl ? (
                  <a href={contact.bookingUrl} className="btn">
                    Book 15 minutes
                  </a>
                ) : (
                  <Link href="/contact" className="btn">
                    Get in touch
                  </Link>
                )}
                <a href={personal.resumePath}>Résumé (PDF)</a>
              </div>
            </div>
            <div className="cover-ground" aria-hidden />
            <div className="cover-figure">
              <Image
                src="/asahi-striker.webp"
                alt="Asahi in a red training top, about to strike a football"
                width={789}
                height={1067}
                preload
                unoptimized
                draggable={false}
                className="h-full w-full max-w-none"
              />
              <ChargeRasengan label="Football: hold to charge a Rasengan, let go to smash" className="cover-ball" />
              <p className="ball-note ui" aria-hidden>
                Hold, <span className="whitespace-nowrap">let go,</span> <br className="max-md:hidden" />
                smash!
                <svg viewBox="0 0 24 34" fill="none" stroke="currentColor" strokeWidth="2.5" className="block">
                  <path d="M19 2C20 14 15 24 5 31M5 31l1.5-10M5 31l10-2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </p>
            </div>
          </div>
        </section>

        <ProofTiles />
        <Agents />

        <section className="on-pine band overflow-x-clip !pt-14" aria-labelledby="beat-my-model">
          <div className="wrap">
            <div className="mb-12 grid gap-x-6 gap-y-5 md:mb-14 md:grid-cols-12">
              <h2 id="beat-my-model" className="reveal wide size-section md:col-span-7">
                Beat my model
              </h2>
              <div className="md:col-span-5 md:col-start-8">
                <p className="lead">
                  NotADegen gives every result a chance, then gets scored. It got this October match badly wrong, so
                  you have a real shot. This is a look back that uses only earlier results, not a live forecast.
                </p>
                <p className="links ui mt-3">
                  <Link href="/projects/notadegen">NotADegen case study</Link>
                  <a href="/notadegen">Call more matches</a>
                  <a href={notadegen.repo}>Code</a>
                </p>
              </div>
            </div>
            <ForecastGame />
          </div>
        </section>

        <nav aria-labelledby="more">
          <h2 id="more" className="sr-only">
            Where to next
          </h2>
          <ul>
            {DOORS.map((d) => (
              <li key={d.href} className={`door on-${d.ground}`}>
                <Link
                  href={d.href}
                  className="wrap grid items-baseline gap-x-6 gap-y-3 py-9 no-underline md:grid-cols-12 md:py-12"
                >
                  <span className="wide size-section md:col-span-7">{d.title}</span>
                  <span className="lead md:col-span-5 md:col-start-8">{d.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
      <Footer />
    </>
  );
}
