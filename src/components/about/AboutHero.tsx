import Image from 'next/image';
import Link from 'next/link';
import { siteData } from '@/content/siteData';

const { about, personal } = siteData;

export function AboutHero() {
  return (
    <section className="section-atmosphere relative overflow-hidden py-8 md:py-12">
      <div className="container-custom relative z-10">
        <div className="grid items-start gap-10 md:grid-cols-5 md:gap-12">
          <div className="md:col-span-2">
            <div className="relative mx-auto aspect-[4/5] max-w-sm overflow-hidden rounded-2xl border border-teammate/25 shadow-[0_24px_60px_rgba(0,0,0,0.35)]">
              <Image
                src={personal.headshot}
                alt={personal.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 80vw, 320px"
                priority
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[rgb(var(--color-bg-primary))]/60 via-transparent to-transparent"
                aria-hidden
              />
            </div>
          </div>

          <div className="space-y-6 md:col-span-3">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/90 px-3 py-1 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
                <span className="inline-block h-2 w-2 rounded-full bg-teammate" aria-hidden />
                {about.eyebrow}
              </div>

              <h1 className="heading-display text-balance text-3xl leading-tight sm:text-4xl md:text-[2.75rem]">
                {about.title}
              </h1>
              <p className="mt-3 max-w-xl text-base leading-7 text-[rgb(var(--color-text-secondary))] md:text-lg">
                {about.subtitle}
              </p>
            </div>

            <div className="space-y-4 text-[rgb(var(--color-text-secondary))]">
              {about.bio.split('\n\n').map((paragraph, index) => (
                <p key={index} className="leading-7">
                  {paragraph}
                </p>
              ))}
            </div>

            <ul className="flex flex-wrap gap-2 pt-1">
              {about.proofChips.map((chip) => (
                <li
                  key={chip}
                  className="rounded-full border border-teammate/25 bg-teammate/10 px-3 py-1 text-xs text-[rgb(var(--color-text-primary))]/90"
                >
                  {chip}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/contact" className="btn-primary">
                Get in touch
              </Link>
              <Link href="/research" className="btn-secondary">
                Explore Research
              </Link>
              <Link href="/projects" className="btn-secondary">
                View Projects
              </Link>
              <a
                href={personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
