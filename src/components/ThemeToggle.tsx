'use client';

/**
 * Theme toggle — disabled for V2 (night-only).
 * Evening mode CSS remains commented in globals.css; re-enable with:
 * - layout.tsx: remove forcedTheme, themes={['night', 'evening']}
 * - Navbar: import and render ThemeToggle again
 */

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className="h-9 w-9 rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]"
        aria-hidden
      />
    );
  }

  const isEvening = theme === 'evening';

  return (
    <button
      type="button"
      onClick={() => setTheme(isEvening ? 'night' : 'evening')}
      aria-label={isEvening ? 'Switch to night theme' : 'Switch to evening theme'}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]/80 text-[rgb(var(--color-text-secondary))] transition-colors duration-200 hover:border-accent hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
    >
      {isEvening ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
