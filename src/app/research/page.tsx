import Image from 'next/image';
import Link from 'next/link';
import { Shell } from '@/components/site/Shell';
import { GrowingPicture } from '@/components/work/GrowingPicture';
import { pageMetadata } from '@/content/pageMetadata';
import { researchEntries } from '@/content/research';

export const metadata = pageMetadata({
  title: 'Research',
  description:
    'Undergraduate research in particle-physics event classification, sleep EEG analysis, and vision-based activity recognition.',
  path: '/research',
});

export default function ResearchPage() {
  return (
    <Shell current="/research">
      <header className="wrap pb-10 pt-10 md:pb-14 md:pt-16">
        <h1 className="wide size-title">Research</h1>
        <p className="lead mt-6 max-w-[46ch]">
          Three undergraduate posters in construction, physics and sleep science. All were presented at Mississippi
          State; none is peer-reviewed.
        </p>
      </header>
      <ol className="wrap pb-20 md:pb-28">
        {researchEntries.map((r) => (
          <li key={r.slug} className="grid gap-x-6 gap-y-6 border-t-[3px] border-pine py-10 md:grid-cols-12 md:py-14">
            <div className="md:col-span-6 md:pr-8">
              <h2 className="statement">
                <Link href={`/research/${r.slug}`}>{r.shortTitle}</Link>
              </h2>
              <p className="lead mt-5">{r.question}</p>
              <p className="mt-5">{r.cardFinding ?? r.finding}</p>
              <p className="ui mt-5">
                With {r.mentors.map((m) => m.name).join(' and ')}, {r.period ?? r.year}
              </p>
            </div>
            <div className="md:col-span-6">
              <GrowingPicture path={`/research/${r.slug}`}>
                <Link href={`/research/${r.slug}`} tabIndex={-1} className="block">
                  <Image
                    src={r.posterImage}
                    alt={`Poster: ${r.title}`}
                    width={r.posterSize[0]}
                    height={r.posterSize[1]}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="block h-auto w-full border border-pine/30"
                  />
                </Link>
              </GrowingPicture>
            </div>
          </li>
        ))}
      </ol>
    </Shell>
  );
}
