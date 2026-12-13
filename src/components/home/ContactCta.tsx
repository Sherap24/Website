import Link from 'next/link';
import { siteData } from '@/content/siteData';

export function ContactCta() {
  return (
    <section aria-labelledby="contact-heading" className="relative isolate overflow-hidden section-gap">
      <div className="speedlines -z-10 opacity-60" aria-hidden />
      <div className="container-custom">
        <p className="font-display text-xl text-chakra">Post-credits scene</p>
        <h2 id="contact-heading" className="heading-display mt-3 max-w-4xl text-[clamp(2.8rem,6.5vw,5.5rem)] uppercase">
          Got a hard problem? I&apos;m listening.
        </h2>
        <p className="mt-5 max-w-[55ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
          Recruiters, admissions committees, collaborators and friends who want to argue about the Premier League.
          Everyone gets a reply.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Link href="/contact" className="btn-primary">
            Send a message
          </Link>
          <a href={`mailto:${siteData.personal.email}`} className="btn-secondary">
            {siteData.personal.email}
          </a>
        </div>
      </div>
    </section>
  );
}
