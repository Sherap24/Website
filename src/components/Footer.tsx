import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Arrow } from '@/components/Arrow';

/** Ending-credits roll: role on the left, name on the right, like the last 90 seconds of an episode. */
const CREDITS: [string, string][] = [
  ['Written, directed and debugged by', siteData.personal.name],
  ['Filmed at', 'Mississippi State University'],
  ['Built with', 'Next.js, Tailwind and the competitive energy of a group-stage decider'],
  ['Type', 'Anton, Inter, JetBrains Mono'],
  ['Legal', 'My lawyer is still reviewing this footer'],
];

const SOCIALS = [
  { label: 'GitHub', href: siteData.personal.github },
  { label: 'LinkedIn', href: siteData.personal.linkedin },
  { label: 'Instagram', href: siteData.personal.instagram },
];

export function Footer() {
  return (
    <footer className="border-t-2 border-paper/80" aria-label="Site footer">
      <div className="container-custom py-16 md:py-20">
        <p className="text-center font-display text-3xl text-chakra">End credits</p>

        <dl className="mx-auto mt-8 max-w-3xl space-y-3">
          {CREDITS.map(([role, name]) => (
            <div key={role} className="grid gap-1 text-center sm:grid-cols-2 sm:gap-6 sm:text-left">
              <dt className="text-sm text-[rgb(var(--color-text-secondary))] sm:text-right sm:leading-7">{role}</dt>
              <dd className="font-medium leading-7">{name}</dd>
            </div>
          ))}
        </dl>

        <nav aria-label="Footer" className="mx-auto mt-12 flex max-w-3xl flex-wrap justify-center gap-x-8 gap-y-3">
          {siteData.nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-[rgb(var(--color-text-secondary))] transition-colors hover:text-chakra">
              {item.label}
            </Link>
          ))}
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[rgb(var(--color-text-secondary))] transition-colors hover:text-chakra"
            >
              {s.label} <Arrow dir="out" />
            </a>
          ))}
        </nav>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[rgb(var(--color-border))] pt-6 text-sm text-[rgb(var(--color-text-secondary))] md:flex-row">
          <p>
            © {new Date().getFullYear()} {siteData.personal.name} ·{' '}
            <a href={`mailto:${siteData.personal.email}`} className="hover:text-chakra">
              {siteData.personal.email}
            </a>
          </p>
          <p className="text-paper">{siteData.footer.buildNote}</p>
        </div>
      </div>
    </footer>
  );
}
