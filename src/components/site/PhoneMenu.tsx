'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

/** The phone's drop-down menu. Works without JavaScript; with it, Escape or a tap elsewhere closes it too. */
export function PhoneMenu({ items, current }: { items: { label: string; href: string }[]; current?: string }) {
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = (e: Event) => {
      const el = menu.current;
      if (el?.open && !el.contains(e.target as Node)) el.open = false;
    };
    const escape = (e: KeyboardEvent) => {
      const el = menu.current;
      if (e.key !== 'Escape' || !el?.open) return;
      el.open = false;
      el.querySelector('summary')?.focus();
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  return (
    <details ref={menu} className="phone-menu">
      <summary>
        Menu
        <svg viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden>
          <path className="bar-top" d="M2 3H18" />
          <path className="bar-bottom" d="M2 11H18" />
        </svg>
      </summary>
      <ul
        onClick={(e) => {
          if ((e.target as Element).closest('a') && menu.current) menu.current.open = false;
        }}
      >
        {items.map((item) => (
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
    </details>
  );
}
