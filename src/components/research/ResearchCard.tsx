import Image from 'next/image';
import Link from 'next/link';
import type { ResearchEntry } from '@/content/types';
import { Arrow } from '@/components/Arrow';

export function ResearchCard({ entry }: { entry: ResearchEntry }) {
  const metric = entry.headline ?? entry.keyResults[0];
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      <Link
        href={`/research/${entry.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="relative block aspect-[16/10] bg-black/20"
      >
        <Image
          src={entry.posterImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
          className="object-cover object-top"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-research/15 px-2.5 py-1 font-medium text-research">
            {entry.field}
          </span>
          <span className="text-[rgb(var(--color-text-secondary))]">{entry.period ?? entry.year}</span>
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug">
          <Link href={`/research/${entry.slug}`} className="hover:text-accent">
            {entry.shortTitle}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))]">{entry.venue}</p>
        <p className="mt-3 text-sm text-[rgb(var(--color-text-secondary))]">{entry.oneLiner}</p>
        <p className="mt-3 text-sm">
          <span className="font-semibold">Role: </span>
          <span className="text-[rgb(var(--color-text-secondary))]">{entry.role}</span>
        </p>
        {metric && (
          <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-lg border border-[rgb(var(--color-border))] px-3 py-1.5 text-sm">
            <span className="font-bold">{metric.value}</span>
            <span className="text-[rgb(var(--color-text-secondary))]">{metric.label}</span>
          </p>
        )}
        <div className="mt-auto flex flex-wrap gap-3 pt-5 text-sm font-medium">
          <Link href={`/research/${entry.slug}`} className="link-primary">
            Read more <Arrow />
          </Link>
          <a href={entry.posterPdf} target="_blank" rel="noopener noreferrer" className="link-primary">
            Poster PDF
          </a>
          {entry.repo && (
            <a href={entry.repo} target="_blank" rel="noopener noreferrer" className="link-primary">
              Code
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
