'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GrowingPicture } from '@/components/work/GrowingPicture';
import { rooms, type Exhibit } from '@/content/gallery';

const behavior = (): ScrollBehavior =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

function Work({ exhibit }: { exhibit: Exhibit }) {
  if (exhibit.kind === 'plaque') return <p className="plaque wide">{exhibit.words}</p>;
  const [width, height] = exhibit.size;
  const picture = (
    <Image
      src={exhibit.src}
      alt={exhibit.alt}
      width={width}
      height={height}
      sizes="(max-width: 768px) 80vw, 50vw"
      draggable={false}
      className={`frame frame-${exhibit.hang}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  );
  if (!exhibit.href) return picture;
  // The label underneath has the same link, so the keyboard skips this one
  return (
    <GrowingPicture path={exhibit.href}>
      <Link href={exhibit.href} tabIndex={-1} draggable={false} className="block w-fit">
        {picture}
      </Link>
    </GrowingPicture>
  );
}

/** A wall you walk along sideways: by scrolling, swiping, arrow keys, or the buttons underneath. */
export function Gallery() {
  const wall = useRef<HTMLDivElement>(null);
  const [walked, setWalked] = useState(0);
  const [room, setRoom] = useState(0);

  const look = useCallback(() => {
    const el = wall.current;
    if (!el) return;
    const end = el.scrollWidth - el.clientWidth;
    setWalked(end > 0 ? Math.min(el.scrollLeft / end, 1) : 0);
    // At the door it's always the first room, even before the pictures have their widths
    if (el.scrollLeft <= 2) return setRoom(0);
    const eye = el.scrollLeft + el.clientWidth / 2;
    const starts = [...el.querySelectorAll<HTMLElement>('[data-room]')].map((r) => r.offsetLeft);
    setRoom(el.scrollLeft >= end - 2 ? starts.length - 1 : Math.max(0, starts.filter((x) => x <= eye).length - 1));
  }, []);

  useEffect(() => {
    look();
    window.addEventListener('resize', look);
    return () => window.removeEventListener('resize', look);
  }, [look]);

  const enter = (index: number) => {
    const target = wall.current?.querySelectorAll<HTMLElement>('[data-room]')[index];
    if (target) wall.current?.scrollTo({ left: target.offsetLeft, behavior: behavior() });
  };

  const step = (direction: 1 | -1) => {
    const el = wall.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.7, behavior: behavior() });
  };

  return (
    <section aria-label="Gallery" className="gallery">
      <ul className="links ui wrap wall-rooms" aria-label="Rooms">
        {rooms.map((r, i) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => enter(i)}
              aria-current={i === room ? 'true' : undefined}
              className="room-link"
            >
              {r.name}
            </button>
          </li>
        ))}
      </ul>
      <div
        ref={wall}
        onScroll={look}
        tabIndex={0}
        role="region"
        aria-label="Gallery wall, scrolls sideways"
        className="wall"
      >
        {rooms.map((r) => (
          <section key={r.id} data-room aria-labelledby={`room-${r.id}`} className={`room on-${r.ground}`}>
            <header className="room-sign">
              <h3 id={`room-${r.id}`} className="wide text-[clamp(2.2rem,4.4vw,4.1rem)]">
                {r.name}
              </h3>
              <p className="lead mt-5">{r.intro}</p>
            </header>
            <div className="room-works">
              {r.exhibits.map((x) => (
                <figure key={x.title} className="exhibit">
                  <Work exhibit={x} />
                  <figcaption className="wall-label">
                    <h4 className="ui !font-bold">{x.href ? <Link href={x.href}>{x.title}</Link> : x.title}</h4>
                    {x.date && <p className="ui !font-medium">{x.date}</p>}
                    <p className="mt-1.5">{x.text}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="wrap py-4 md:py-5">
        <div className="walk" aria-hidden>
          <Image
            src="/asahi-striker.webp"
            alt=""
            width={789}
            height={1067}
            unoptimized
            className="walker"
            style={{ left: `${walked * 100}%`, transform: `translateX(-${walked * 100}%)` }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-x-10 gap-y-3 pt-4">
          <p className="flex gap-3">
            <button type="button" className="btn" onClick={() => step(-1)} disabled={walked <= 0.001}>
              Back
            </button>
            <button type="button" className="btn" onClick={() => step(1)} disabled={walked >= 0.999}>
              Walk on
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
