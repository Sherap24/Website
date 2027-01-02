import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/site/Shell';
import { StickyHeader } from '@/components/site/StickyHeader';
import { Footer } from '@/components/site/Footer';
import { ChargeRasengan } from '@/components/fx/ChargeRasengan';
import { CopyEmailButton } from '@/components/contact/CopyEmailButton';
import { AgentTest } from '@/components/home/AgentTest';
import { StretchName } from '@/components/home/StretchName';
import { Work } from '@/components/home/Work';
import { Playbook } from '@/components/site/Playbook';
import { siteData } from '@/content/siteData';

const { personal, contact } = siteData;
const siteCode = `${personal.github}/Website/blob/main`;

export default function HomePage() {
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
                {contact.bookingUrl && (
                  <a href={contact.bookingUrl} className="btn">
                    Book 15 minutes
                  </a>
                )}
                <a href={`mailto:${personal.email}`} className="btn">
                  {personal.email}
                </a>
                <CopyEmailButton className="text-button min-h-[2.75rem]" />
                <a href={personal.resumePath}>Résumé (PDF)</a>
                {/* On a phone the grass is below the fold, so the link sits up here */}
                <a href="#work" className="md:hidden">
                  What I built ↓
                </a>
              </div>
            </div>
            <div className="cover-ground" aria-hidden />
            <a href="#work" className="cover-down ui max-md:hidden">
              See what I built
              <svg viewBox="0 0 18 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="M10 2C7 9 11 14 9 22M9 22l-6-7M9 22l7-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <Playbook play="pitch" className="cover-play" />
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

        <Work />
        <AgentTest />

        <nav aria-label="More about me" className="on-white">
          <div className="wrap pb-20 md:pb-28">
            <Link href="/museum" className="museum-invite on-pine">
              <span className="museum-view">
                <Image src="/museum/lobby.jpg" alt="" width={1800} height={1120} sizes="(max-width: 767px) 90vw, 46vw" />
              </span>
              <span className="museum-words">
                <span className="wide size-project block">Walk through my museum</span>
                <span className="lead mt-3 block max-w-[36ch] text-balance">
                  I turned my résumé into a museum. Shoot a hoop, ask my guide about a failed model, or head upstairs to
                  see where I&apos;m from.
                </span>
              </span>
            </Link>
            <p className="caption mt-4 max-w-[68ch]">
              <a href={`${siteCode}/scripts/museum/README.md`}>The rooms</a> are modelled and lit in Blender, and Three.js
              walks you through them. <a href={`${siteCode}/src/lib/guide.ts`}>The guide</a> matches your question to
              notes about my work by meaning, and falls back to a word search if the server can&apos;t answer.
            </p>
            <p className="statement mt-14 max-w-[34ch] md:mt-20">
              I&apos;ve also done <Link href="/about#experience">a quant internship in Kathmandu and three research jobs</Link>, with{' '}
              <Link href="/research">a poster from each lab</Link>.
            </p>
          </div>
        </nav>
      </main>
      <Footer />
    </>
  );
}
