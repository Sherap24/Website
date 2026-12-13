import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Arrow } from '@/components/Arrow';

export function ContactCta() {
  return (
    <section aria-labelledby="contact-heading" className="relative isolate overflow-hidden section-gap">
      <div className="speedlines -z-10 opacity-60" aria-hidden />
      <div className="container-custom">
        <h2 id="contact-heading" className="heading-display max-w-4xl text-[clamp(3.4rem,9vw,8rem)] uppercase">
          Your move.
        </h2>
        <p className="mt-5 max-w-[55ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
          Got a hard problem, a spot on your team, or a bad Premier League take? Recruiters, admissions committees,
          collaborators and friends all get a reply.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Link href="/contact" className="btn-primary">
            Send a message <Arrow />
          </Link>
          <a href={`mailto:${siteData.personal.email}`} className="btn-secondary">
            {siteData.personal.email}
          </a>
        </div>
      </div>
    </section>
  );
}
