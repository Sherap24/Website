import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Footer } from './Footer';

export type Ground = 'white' | 'pink' | 'pine' | 'maple' | 'ice';

/** Header, main and footer. `ground` is the colour the header shares with the top of the page. */
export function Shell({
  ground = 'white',
  current,
  compactFooter,
  children,
}: {
  ground?: Ground;
  compactFooter?: boolean;
  current?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <header className={`on-${ground} no-print`}>
        <SiteNav current={current} />
      </header>
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <Footer compact={compactFooter} />
    </>
  );
}

export function SiteNav({ current }: { current?: string }) {
  return (
    <nav
      aria-label="Primary"
      className="site-nav ui wrap flex flex-wrap items-center justify-between gap-x-8 pb-1 pt-2 md:py-3"
    >
      <Link href="/" className="font-bold">
        {siteData.personal.name}
      </Link>
      <ul className="flex flex-wrap gap-x-[clamp(0.8rem,3.6vw,1.75rem)] max-md:w-full max-md:justify-between">
        {siteData.nav.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={current === item.href ? 'page' : undefined}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
