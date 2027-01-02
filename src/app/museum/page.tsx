import './museum.css';
import Link from 'next/link';
import { Documents } from '@/components/museum/Documents';
import { Gallery } from '@/components/museum/Gallery';
import { Museum } from '@/components/museum/Museum';
import { Shell } from '@/components/site/Shell';
import { pageMetadata } from '@/content/pageMetadata';
import { siteData } from '@/content/siteData';

const { personal } = siteData;

export const metadata = pageMetadata({
  title: 'Museum',
  description:
    'Walk round two floors of my research, projects, trophies and life off the clock. Ask the guide, or just follow the ball. Résumé and academic CV at the end.',
  path: '/museum',
});

export default function MuseumPage() {
  return (
    <Shell current="/museum">
      <Museum />
      <section id="collection" aria-labelledby="collection-title" className="pt-16 md:pt-24">
        <div className="wrap pb-4 md:pb-5">
          <h2 id="collection-title" className="wide size-section">
            In a hurry?
          </h2>
          <p className="links ui mt-3">
            <a href={personal.resumePath}>Résumé (PDF)</a>
            <a href={personal.academicCvPath}>Academic CV (PDF)</a>
            <Link href="/museum/how-it-works">How I built this</Link>
          </p>
          <p className="lead mt-4 max-w-[44ch]">Or see the same collection on one long wall. Pick a room:</p>
        </div>
        <Gallery />
      </section>
      <section aria-labelledby="papers" className="wrap grid gap-x-6 gap-y-8 pb-24 pt-14 md:pb-32 md:pt-20 lg:grid-cols-12">
        <h2 id="papers" className="wide size-section lg:col-span-6">
          Take the paper version
        </h2>
        <div className="lg:col-span-6">
          <Documents />
        </div>
      </section>
    </Shell>
  );
}
