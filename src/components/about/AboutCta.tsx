import Link from 'next/link';
import { siteData } from '@/content/siteData';

export function AboutCta() {
  const { personal } = siteData;

  return (
    <section className="border-t border-leadership/20 py-12 md:py-14">
      <div className="container-custom">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-base leading-7 text-[rgb(var(--color-text-primary))] md:text-[1.05rem] md:leading-8">
            <span
              className="mr-2 inline-block h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-leadership/70"
              aria-hidden
            />
            {personal.connectMessage}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className="btn-primary w-full sm:w-auto">
              Get in Touch
            </Link>
            <Link href={personal.resumePath} className="btn-secondary w-full sm:w-auto">
              View Resume
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
