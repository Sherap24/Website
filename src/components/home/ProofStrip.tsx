import Link from 'next/link';
import { siteData } from '@/content/siteData';

const { proofStrip, personal } = siteData;

export function ProofStrip() {
  return (
    <section
      className="container-custom border-t border-leadership/20 py-10 md:py-12"
      aria-labelledby="proof-strip-heading"
    >
      <h2 id="proof-strip-heading" className="sr-only">
        Proof and contact
      </h2>

      <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-3 text-center text-sm sm:grid-cols-2 sm:text-left md:gap-4 lg:grid-cols-4 lg:text-center lg:text-[0.95rem]">
        {proofStrip.points.map((point) => (
          <li
            key={point}
            className="text-[rgb(var(--color-text-primary))] lg:px-2"
          >
            {point}
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-8 max-w-2xl border-t border-[rgb(var(--color-border))] pt-8">
        <p className="text-center text-base leading-7 text-[rgb(var(--color-text-primary))] md:text-[1.05rem] md:leading-8">
          <span
            className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-leadership/70"
            aria-hidden
          />
          {personal.connectMessage}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={personal.resumePath} className="btn-primary w-full sm:w-auto">
            View Resume
          </Link>
          <Link href="/contact" className="btn-secondary w-full sm:w-auto">
            Contact
          </Link>
        </div>
      </div>
    </section>
  );
}
