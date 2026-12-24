'use client';

import Image from 'next/image';
import { useState } from 'react';

/** A demo clip behind its own still. Nothing plays, or downloads, until someone asks for it. */
export function Clip({
  src,
  poster,
  label,
  sizes = '(max-width: 1024px) 100vw, 60vw',
  className = '',
}: {
  src: string;
  poster: string;
  label: string;
  sizes?: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <video
        src={src}
        aria-label={label}
        controls
        autoPlay
        muted
        playsInline
        ref={(video) => video?.focus({ preventScroll: true })}
        className={`block w-full bg-black ${className}`}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={`Play video: ${label}`}
        className={`relative block w-full cursor-pointer overflow-hidden bg-ground ${className}`}
      >
        <Image src={poster} alt="" fill sizes={sizes} className="object-cover" />
        <span className="ui absolute bottom-0 left-0 flex min-h-[3.5rem] items-center gap-3 bg-ink px-6 !font-bold text-ground">
          <svg viewBox="0 0 14 16" className="h-4 w-3.5" fill="currentColor" aria-hidden>
            <path d="M0 0l14 8-14 8z" />
          </svg>
          Play
        </span>
      </button>
      <noscript>
        <a href={src} className="ui">
          Watch the clip: {label}
        </a>
      </noscript>
    </>
  );
}
