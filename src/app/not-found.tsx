import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="speedlines -z-10" aria-hidden />
      <div className="container-custom grid min-h-[70svh] content-center py-20">
        <p className="font-display text-xl text-chakra">Error 404 · Substitution jutsu</p>
        <h1 className="heading-display mt-3 text-[clamp(3.2rem,9vw,7rem)] uppercase">This page was a log.</h1>
        <p className="mt-5 max-w-[50ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
          Whatever you were chasing swapped itself out at the last second. The real pages are still here.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/" className="btn-primary">
            Back to the title card
          </Link>
          <Link href="/projects" className="btn-secondary">
            See the projects
          </Link>
        </div>
      </div>
    </section>
  );
}
