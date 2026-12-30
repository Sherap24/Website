'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

/**
 * A demo clip behind its own still. Nothing plays, or downloads, until someone asks for it. With `link`, the
 * still goes to that page and only the Play label starts the clip.
 */
export function Clip({
  src,
  poster,
  label,
  sizes = '(max-width: 1024px) 100vw, 60vw',
  className = '',
  link,
  eager = false,
  picture,
}: {
  src: string;
  poster: string;
  label: string;
  sizes?: string;
  className?: string;
  link?: { href: string; label: string };
  eager?: boolean;
  /** Shown in place of the poster image */
  picture?: React.ReactNode;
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
        className={`picture block w-full bg-black ${className}`}
      />
    );
  }

  const still = picture ?? (
    <Image src={poster} alt="" fill sizes={sizes} loading={eager ? 'eager' : 'lazy'} className="object-cover" />
  );
  const playLabel = (
    <>
      <svg viewBox="0 0 14 16" className="h-4 w-3.5" fill="currentColor" aria-hidden>
        <path d="M0 0l14 8-14 8z" />
      </svg>
      Play
    </>
  );
  const playClass =
    'ui absolute bottom-4 right-4 flex min-h-[3rem] items-center gap-3 rounded-full bg-ink px-6 !font-bold text-ground';
  const play = { type: 'button', onClick: () => setPlaying(true), 'aria-label': `Play video: ${label}` } as const;

  return (
    <>
      {link ? (
        <div className={`picture relative bg-ground ${className}`}>
          {/* The text beside it has the same link, so the keyboard skips this one */}
          <Link href={link.href} aria-label={link.label} tabIndex={-1} className="absolute inset-0">
            {still}
          </Link>
          <button {...play} className={`${playClass} cursor-pointer`}>
            {playLabel}
          </button>
        </div>
      ) : (
        <button {...play} className={`relative block w-full cursor-pointer picture bg-ground ${className}`}>
          {still}
          <span className={playClass}>{playLabel}</span>
        </button>
      )}
      <noscript>
        <a href={src} className="ui">
          Watch the clip: {label}
        </a>
      </noscript>
    </>
  );
}
