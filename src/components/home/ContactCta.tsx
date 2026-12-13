import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { homeContent } from './homeContent';

export function ContactCta() {
  return (
    <section className="container-custom py-10 md:py-14" aria-labelledby="contact-heading">
      <div className="card mx-auto max-w-3xl p-8 text-center md:p-10">
        <h2 id="contact-heading" className="heading-display text-2xl md:text-3xl">{homeContent.contact.title}</h2>
        <p className="mt-3 text-[rgb(var(--color-text-secondary))]">{homeContent.contact.body}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn-primary">Get in touch</Link>
          <a href={`mailto:${siteData.personal.email}`} className="btn-secondary">{siteData.personal.email}</a>
        </div>
      </div>
    </section>
  );
}
