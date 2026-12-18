'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteData } from '@/content/siteData';
import { useEffect, useState } from 'react';

export function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const navLinkClass = (href: string) =>
    isActive(href)
      ? 'relative px-4 py-2 font-semibold text-paper before:absolute before:left-1/2 before:top-full before:h-1.5 before:w-1.5 before:-translate-x-1/2 before:rotate-45 before:bg-chakra'
      : 'px-4 py-2 font-medium text-[rgb(var(--color-text-secondary))] transition-colors duration-200 hover:text-paper';

  return (
    <nav
      aria-label="Primary"
      className={`sticky top-0 z-50 border-b bg-[rgb(var(--color-bg-primary))] transition-colors duration-200 ${scrolled ? 'border-paper/40' : 'border-[rgb(var(--color-border))]'}`}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Name */}
          <Link
            href="/"
            className="group flex items-center gap-2 font-display text-2xl tracking-wide transition-colors duration-200 hover:text-chakra"
            aria-label="Asahi Lama Sherpa, home"
          >
            <span aria-hidden className="h-3 w-3 rotate-45 bg-chakra transition-transform duration-300 group-hover:rotate-[225deg]" />
            ASAHI
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {siteData.nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={navLinkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg hover:bg-[rgb(var(--color-bg-secondary))] transition-colors"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {mobileMenuOpen ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-[rgb(var(--color-border))]">
            <div className="flex flex-col gap-2">
              {siteData.nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive(item.href)
                      ? 'font-semibold text-accent underline decoration-2 underline-offset-4 decoration-accent/50'
                      : 'font-medium text-[rgb(var(--color-text-secondary))] hover:text-[rgb(var(--color-text-primary))] hover:bg-[rgb(var(--color-bg-secondary))]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={`mailto:${siteData.personal.email}`}
                onClick={() => setMobileMenuOpen(false)}
                className="mt-2 break-all border-t border-[rgb(var(--color-border))] px-4 pb-3 pt-5 font-medium text-accent"
              >
                Email me: {siteData.personal.email}
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
