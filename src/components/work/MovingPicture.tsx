'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

export type Still = { poster: string; sizes: string; eager: boolean };

/**
 * A project picture that moves. The poster is the finished frame, and is all you get without JavaScript or
 * with reduced motion. Otherwise the scene plays once when it scrolls into view, and again when a mouse
 * returns to it. The part of the scene that finishes last carries `data-last`.
 */
export function MovingPicture({
  poster,
  sizes,
  eager,
  className,
  children,
}: Still & { className: string; children: (ready: () => void) => React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const [ready, setReady] = useState(false);
  const [take, setTake] = useState(0);
  const done = useRef(true);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setMoving(!reduce.matches);
    sync();
    reduce.addEventListener('change', sync);
    return () => reduce.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!moving || !ready || !root.current) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        done.current = false;
        setTake((n) => n + 1);
      },
      { threshold: 0.6 },
    );
    seen.observe(root.current);
    return () => seen.disconnect();
  }, [moving, ready]);

  const replay = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !done.current || take === 0) return;
    done.current = false;
    setTake((n) => n + 1);
  };

  return (
    <div
      ref={root}
      className="absolute inset-0"
      onPointerEnter={replay}
      onAnimationEnd={(e) => {
        if ((e.target as Element).hasAttribute('data-last')) done.current = true;
      }}
    >
      <Image src={poster} alt="" fill sizes={sizes} loading={eager ? 'eager' : 'lazy'} className="object-cover" />
      {moving && (
        <div
          key={take}
          className={`moving ${className}`}
          data-ready={ready || undefined}
          data-playing={take > 0 || undefined}
          aria-hidden
        >
          {children(() => setReady(true))}
        </div>
      )}
    </div>
  );
}
