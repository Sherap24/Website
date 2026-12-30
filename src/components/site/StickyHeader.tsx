'use client';

import { useEffect, useRef } from 'react';

/** Stays at the top, slides away while you scroll down and comes back as soon as you scroll up. */
export function StickyHeader({ className, children }: { className: string; children: React.ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const el = header.current;
      // An open phone menu stays put
      if (el?.querySelector('details[open]')) return;
      // Small moves are ignored, so a resting finger doesn't make it flicker
      if (!el || (y > 8 && Math.abs(y - last) < 6)) return;
      el.dataset.scroll = y <= 8 ? 'top' : y > last ? 'down' : 'up';
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header ref={header} className={`site-header ${className}`}>
      {children}
    </header>
  );
}
