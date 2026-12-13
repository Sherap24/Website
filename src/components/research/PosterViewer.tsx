import Image from 'next/image';
import type { ResearchEntry } from '@/content/types';

export function PosterViewer({ entry }: { entry: ResearchEntry }) {
  return (
    <div className="card overflow-hidden">
      <a
        href={entry.posterPdf}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block aspect-[4/3] w-full bg-black/20"
        aria-label={`Open full poster PDF: ${entry.shortTitle}`}
      >
        <Image
          src={entry.posterImage}
          alt={`Research poster: ${entry.title}`}
          fill
          sizes="(min-width: 1024px) 896px, 100vw"
          className="object-contain"
        />
      </a>
      <div className="flex flex-wrap gap-3 p-4">
        <a href={entry.posterPdf} target="_blank" rel="noopener noreferrer" className="btn-primary">
          Open full poster
        </a>
        <a href={entry.posterPdf} download className="btn-secondary">
          Download PDF
        </a>
      </div>
    </div>
  );
}
