'use client';

import { useEffect, useRef, useState } from 'react';

const SECRET = 'rasengan';
const DURATION = 2200;

/**
 * Type "rasengan" anywhere (outside form fields) for a spinning chakra sphere.
 * Pure CSS animation, cleared by a timer, so it always disappears even if the tab
 * is throttled or the word is typed again mid-burst.
 */
export function RasenganEasterEgg() {
  const [burst, setBurst] = useState<number | null>(null);
  const buffer = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-SECRET.length);
      if (buffer.current !== SECRET) return;
      buffer.current = '';
      clearTimeout(timer.current);
      setBurst(Date.now()); // new key restarts the animation
      timer.current = setTimeout(() => setBurst(null), DURATION);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer.current);
    };
  }, []);

  if (burst === null) return null;
  return (
    <div
      key={burst}
      className="rasengan-burst pointer-events-none fixed inset-0 z-[90] grid place-items-center"
      role="status"
      aria-live="polite"
    >
      <div className="grid place-items-center">
        <div className="rasengan-orb" aria-hidden>
          <span className="rasengan-ring" />
          <span className="rasengan-ring rasengan-ring--2" />
          <span className="rasengan-ring rasengan-ring--3" />
        </div>
        <p className="mt-6 font-display text-4xl uppercase text-paper">Rasengan!</p>
      </div>
    </div>
  );
}
