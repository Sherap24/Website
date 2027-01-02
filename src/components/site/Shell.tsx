import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Footer } from './Footer';
import { PhoneMenu } from './PhoneMenu';
import { MuseumDoor } from './MuseumDoor';
import { StickyHeader } from './StickyHeader';

const { bookingUrl } = siteData.contact;
const [firstName, ...rest] = siteData.personal.name.split(' ');
const surname = rest.join(' ');

export type Ground = 'white' | 'pink' | 'pine';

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
      <StickyHeader className={`on-${ground} no-print`}>
        <SiteNav current={current} />
      </StickyHeader>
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
      className="site-nav ui wrap flex items-center py-2 md:py-3"
    >
      <Link href="/" className="font-bold">
        <span>
          {firstName} <span className="surname">{surname}</span>
        </span>
      </Link>
      <ul className="flex gap-x-7 max-lg:hidden">
        {siteData.nav.map((item) => (
          <li key={item.href}>
            {item.href.endsWith('.pdf') ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <Link href={item.href} aria-current={current === item.href ? 'page' : undefined}>
                {item.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
      <Link href="/museum" className="museum-door" aria-current={current === '/museum' ? 'page' : undefined}>
        <MuseumDoor />
        <span>Museum</span>
      </Link>
      {bookingUrl && (
        <a href={bookingUrl} className="nav-book">
          Book 15 minutes
        </a>
      )}
      <PhoneMenu items={[...siteData.nav, { label: 'Museum', href: '/museum' }]} current={current} />
    </nav>
  );
}
