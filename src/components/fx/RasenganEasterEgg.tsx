'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';

const SECRET = 'rasengan';
const DURATION = 2200;
const EVENT = 'rasengan';

type Point = { x: number; y: number };

/** Set one off from a point on screen. It grows from there to the middle of the window. */
export const fireRasengan = (from: Point) => window.dispatchEvent(new CustomEvent<Point>(EVENT, { detail: from }));

export function RasenganOrb() {
  return (
    <span className="rasengan-orb" aria-hidden>
      <span className="rasengan-ring" />
      <span className="rasengan-ring rasengan-ring--2" />
      <span className="rasengan-ring rasengan-ring--3" />
    </span>
  );
}

/**
 * Type "rasengan" anywhere (outside form fields), or charge one with ChargeRasengan, for a spinning
 * chakra sphere.
 * Pure CSS animation, cleared by a timer, so it always disappears even if the tab
 * is throttled or the word is typed again mid-burst.
 */
export function RasenganEasterEgg() {
  const [burst, setBurst] = useState<{ id: number; from?: Point } | null>(null);
  const buffer = useRef('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const show = (from?: Point) => {
      clearTimeout(timer.current);
      setBurst({ id: Date.now(), from }); // new key restarts the animation
      timer.current = setTimeout(() => setBurst(null), DURATION);
    };
    const onFire = (e: Event) => show((e as CustomEvent<Point>).detail);
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-SECRET.length);
      if (buffer.current !== SECRET) return;
      buffer.current = '';
      show();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener(EVENT, onFire);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(EVENT, onFire);
      clearTimeout(timer.current);
    };
  }, []);

  if (burst === null) return null;
  const { id, from } = burst;
  const origin = from && {
    '--from-x': `${from.x - window.innerWidth / 2}px`,
    '--from-y': `${from.y - window.innerHeight / 2}px`,
  };
  return (
    <div
      key={id}
      className="rasengan-burst pointer-events-none fixed inset-0 z-[90] grid place-items-center"
      style={origin as CSSProperties}
      role="status"
      aria-live="polite"
    >
      <div className="rasengan-disc">
        <RasenganOrb />
        <p className="wide mt-6 text-4xl">Rasengan!</p>
      </div>
    </div>
  );
}
