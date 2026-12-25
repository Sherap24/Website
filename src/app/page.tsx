import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/site/Shell';
import { Footer } from '@/components/site/Footer';
import { ChargeRasengan } from '@/components/fx/ChargeRasengan';
import { ForecastGame } from '@/components/home/ForecastGame';
import { StretchName } from '@/components/home/StretchName';
import { getProject } from '@/content/projects';
import { siteData } from '@/content/siteData';

const { personal } = siteData;

const DOORS = [
  {
    href: '/projects',
    title: 'Projects',
    text: 'A basketball shot tracker and a webcam that knows its hand signs, next to the forecaster you just met.',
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
    title: 'Résumé',
    text: 'A small museum. The PDFs are at the front desk.',
    ground: 'plum',
  },
];

export default function HomePage() {
  const notadegen = getProject('notadegen')!;

  return (
    <>
      <header className="cover-header">
        <SiteNav current="/" />
      </header>
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <section className="cover" aria-labelledby="name">
          <div className="cover-inner">
            <h1 id="name" className="cover-name">
              <span className="sr-only">{personal.name}</span>
              <StretchName>Asahi</StretchName>
            </h1>
            <div className="cover-text">
              <p className="ui !text-[clamp(1.125rem,1.7vw,1.5rem)] !font-bold !leading-[1.2]">{personal.fact}</p>
              <p className="lead mt-3">{personal.tagline}</p>
              <p className="links ui mt-3">
                <Link href="/projects">See the work</Link>
                <Link href="/cv">Résumé</Link>
                <a href={`mailto:${personal.email}`}>Email</a>
              </p>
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

        <section className="on-pine band overflow-x-clip !pt-14" aria-labelledby="notadegen">
          <div className="wrap">
            <div className="mb-12 grid gap-x-6 gap-y-5 md:mb-14 md:grid-cols-12">
              <h2 id="notadegen" className="wide size-section md:col-span-7">
                NotADegen
              </h2>
              <div className="md:col-span-5 md:col-start-8">
                <p className="lead">
                  My football forecaster gives every result a chance, then gets scored. This October match is one it got
                  badly wrong. It is a look back that uses only earlier results, not a live forecast.
                </p>
                <p className="links ui mt-3">
                  <Link href="/projects/notadegen">NotADegen case study</Link>
                  {notadegen.demo && <a href={notadegen.demo}>Call more matches</a>}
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
