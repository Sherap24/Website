'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

/** Zooms slightly inside its frame when the surrounding `group` is hovered. */
const ZOOM = 'transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03]';

/**
 * Muted demo loop that only loads and plays while on screen. Shows the still image when the
 * visitor prefers reduced motion or there is no video.
 */
export function ArcMedia({
  video,
  image,
  alt,
  sizes,
  priority,
}: {
  video?: string;
  image: string;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [useVideo, setUseVideo] = useState(false);

  useEffect(() => {
    if (!video) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setUseVideo(!reduce);
  }, [video]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!el.src && el.dataset.src) el.src = el.dataset.src;
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [useVideo]);

  if (useVideo && video) {
    return (
      <video
        ref={ref}
        data-src={video}
        poster={image}
        muted
        loop
        playsInline
        preload="none"
        aria-label={alt}
        className={`absolute inset-0 h-full w-full object-cover ${ZOOM}`}
      />
    );
  }
  return <Image src={image} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover object-top ${ZOOM}`} />;
}
