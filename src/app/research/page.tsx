import type { Metadata } from 'next';
import Link from 'next/link';
import { researchEntries } from '@/content/research';
import { ResearchIndex } from '@/components/research/ResearchIndex';
import { Arrow } from '@/components/Arrow';

export const metadata: Metadata = {
  title: 'Research',
  description:
    'Undergraduate research in particle-physics event classification, sleep EEG analysis, and vision-based activity recognition.',
};

export default function ResearchPage() {
  const methods = Array.from(new Set(researchEntries.flatMap((e) => e.tags))).sort();
  return (
    <div className="container-custom py-12">
      <header className="max-w-3xl">
        <p className="font-display text-lg text-chakra">Research</p>
        <h1 className="heading-display mt-3 text-4xl font-bold md:text-5xl">
          Questions first, then methods.
        </h1>
        <p className="mt-5 text-lg text-[rgb(var(--color-text-secondary))]">
          Three undergraduate research projects across physics, biosignals, and computer vision.
          Each starts with a concrete question, uses interpretable methods where possible, and
          reports limitations alongside results. Every project below was presented as a poster;
          none is claimed as peer-reviewed.
        </p>
      </header>

      <section className="mt-10" aria-labelledby="research-list">
        <h2 id="research-list" className="sr-only">
          Research projects
        </h2>
        <ResearchIndex entries={researchEntries} />
      </section>

      <section className="mt-16 card p-6 md:p-8" aria-labelledby="methods-strip">
        <h2 id="methods-strip" className="text-xl font-bold">
          Methods across my work
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-[rgb(var(--color-text-secondary))]">
          The same toolkit shows up in research and in engineering projects.
        </p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {methods.map((m) => (
            <li
              key={m}
              className="rounded-full border border-[rgb(var(--color-border))] px-3 py-1.5 text-sm text-[rgb(var(--color-text-secondary))]"
            >
              {m}
            </li>
          ))}
        </ul>
        <Link href="/projects" className="link-primary mt-5 inline-block text-sm font-medium">
          See these methods in engineering projects <Arrow />
        </Link>
      </section>
    </div>
  );
}
