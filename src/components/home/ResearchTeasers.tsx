import Image from 'next/image';
import Link from 'next/link';
import { researchEntries } from '@/content/research';
import { Arrow } from '@/components/Arrow';

export function ResearchTeasers() {
  return (
    <section aria-labelledby="research-heading">
      <div className="container-custom section-gap">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <h2 id="research-heading" className="heading-display text-[clamp(2.6rem,5.5vw,4.5rem)] uppercase">
              Three posters, three fields
            </h2>
            <p className="mt-3 max-w-[60ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
              Undergraduate research in physics, sleep science and construction. Each dossier lists the question,
              method, results and limitations.
            </p>
          </div>
          <Link href="/research" className="link-primary mb-2 inline-flex items-center gap-1">
            All research <Arrow />
          </Link>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-12 md:grid-cols-3">
          {researchEntries.slice(0, 3).map((r) => (
            <li key={r.slug} className="group relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md border-2 border-paper/80 bg-paper">
                <Image
                  src={r.posterImage}
                  alt={`Poster: ${r.shortTitle}`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-sm text-ki">{r.field.split(' · ')[0]}</p>
              <h3 className="mt-1 font-display text-2xl leading-tight transition-colors duration-200 group-hover:text-chakra">
                <Link href={`/research/${r.slug}`} className="after:absolute after:inset-0 after:content-['']">
                  {r.shortTitle}
                </Link>
              </h3>
              <p className="mt-2 line-clamp-3 leading-7 text-[rgb(var(--color-text-secondary))]">{r.oneLiner}</p>
              {r.headline && (
                <p className="mt-3 text-sm">
                  <span className="stat-num mr-2 font-bold text-paper">{r.headline.value}</span>
                  <span className="text-[rgb(var(--color-text-secondary))]">{r.headline.label}</span>
                </p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
