'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Ask } from './Ask';
import { pieceById, stops } from './plan';
import type { Cover, MuseumScene, Pose } from './scene';

const OUTSIDE: Pose = { room: -1, yaw: 0 };
type Key = 'up' | 'left' | 'right' | 'down';
const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function Arrow({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: `${turn}deg` }}>
      <path d="M12 20V5M5 11.5L12 4.5L19 11.5" />
    </svg>
  );
}

/**
 * The walk-through museum. The rooms are drawn by scene.ts, which loads after the page. Everything you can do
 * in them is also a real button here, so a keyboard or a screen reader gets the same visit.
 */
export function Museum() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<MuseumScene | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'none'>('loading');
  const [pose, setPose] = useState<Pose>(OUTSIDE);
  const [asking, setAsking] = useState(false);
  const [dip, setDip] = useState(false);
  const [map, setMap] = useState(false);
  const live = useRef(pose);
  const picked = useRef<(what: string) => void>(() => {});

  const stop = stops[pose.room];
  const piece = pose.piece ? pieceById(pose.piece) : undefined;

  /** What the sheet covers, so the scene can centre a work beside it */
  const cover = useCallback((withPiece: boolean): Cover => {
    const el = stage.current;
    if (!withPiece || !el) return { right: 0, bottom: 0 };
    return el.clientWidth >= 768 ? { right: Math.min(448, el.clientWidth * 0.42), bottom: 0 } : { right: 0, bottom: el.clientHeight * 0.44 };
  }, []);

  const go = useCallback(
    async (next: Pose) => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const jump = Math.abs(next.room - live.current.room) > 1;
      live.current = next;
      setPose(next);
      setMap(false);
      const cut = reduced || jump;
      if (cut) {
        setDip(true);
        await new Promise((r) => setTimeout(r, reduced ? 0 : 220));
      }
      // Two quick presses: only the last one counts
      if (live.current === next) await scene.current?.go(next, cover(Boolean(next.piece)), cut);
      setDip(false);
    },
    [cover],
  );

  useEffect(() => {
    let off = false;
    let made: MuseumScene | null = null;
    const start = async () => {
      try {
        const [{ createScene }] = await Promise.all([import('./scene'), document.fonts.ready]);
        if (off || !canvas.current) return;
        const css = getComputedStyle(document.body);
        const sans = `${css.getPropertyValue('--font-archivo')}, Arial, sans-serif`;
        const serif = `${css.getPropertyValue('--font-stix')}, Georgia, serif`;
        // A fallback face that is missing on this machine rejects, and that is fine
        await Promise.allSettled([document.fonts.load(`800 40px ${sans}`), document.fonts.load(`400 40px ${serif}`)]);
        if (off || !canvas.current) return;
        const built = await createScene(canvas.current, {
          sans,
          serif,
          onPick: (what) => picked.current(what),
          onTurn: (yaw) => {
            const next = { ...live.current, yaw: norm(yaw) };
            live.current = next;
            made?.settle(next.yaw);
            setPose(next);
          },
        });
        // Left while it was loading
        if (off) return built.dispose();
        made = built;
        scene.current = made;
        made.resize({ right: 0, bottom: 0 });
        await made.go(live.current, { right: 0, bottom: 0 }, true);
        if (!off) setState('ready');
      } catch {
        // No WebGL: the same collection hangs further down the page
        if (!off) setState('none');
      }
    };
    start();
    const watch = new ResizeObserver(() => made?.resize(cover(Boolean(live.current.piece))));
    if (stage.current) watch.observe(stage.current);
    return () => {
      off = true;
      watch.disconnect();
      made?.dispose();
      scene.current = null;
    };
  }, [cover]);

  /* ── What the arrows do from here ── */

  const views = stop?.views ?? [];
  const gap = (yaw: number) => Math.abs(norm(yaw - pose.yaw));
  const facing = views.length ? views.reduce((a, b) => (gap(b.yaw) < gap(a.yaw) ? b : a)) : undefined;
  const index = facing ? views.indexOf(facing) : 0;
  const walk = (way: 'on' | 'back'): Pose =>
    way === 'on' ? { room: Math.min(pose.room + 1, stops.length - 1), yaw: 0 } : pose.room <= 0 ? OUTSIDE : { room: pose.room - 1, yaw: 0 };
  const face = (step: 1 | -1): Pose => {
    const to = views[(index + step + views.length) % views.length];
    return { room: pose.room, yaw: to.yaw };
  };
  const beside = (step: 1 | -1): Pose => {
    const all = stop.pieces;
    const to = all[(all.findIndex((p) => p.id === pose.piece) + step + all.length) % all.length];
    return { room: pose.room, yaw: pose.yaw, piece: to.id };
  };

  const moves = piece
    ? {
        up: undefined,
        left: stop.pieces.length > 1 ? { label: 'Previous work', to: beside(-1) } : undefined,
        right: stop.pieces.length > 1 ? { label: 'Next work', to: beside(1) } : undefined,
        down: { label: 'Step back', to: { room: pose.room, yaw: views.find((v) => v.piece === pose.piece)?.yaw ?? 0 } },
      }
    : stop && facing
      ? {
          up: facing.piece
            ? { label: `Step up to ${facing.name}`, to: { ...pose, piece: facing.piece } }
            : { label: `Walk to ${facing.name}`, to: walk(facing.way ?? 'on') },
          left: { label: `Turn left to ${views[(index - 1 + views.length) % views.length].name}`, to: face(-1) },
          right: { label: `Turn right to ${views[(index + 1) % views.length].name}`, to: face(1) },
          down: facing.way === 'back' ? undefined : { label: pose.room ? `Go back to ${stops[pose.room - 1].name}` : 'Go back outside', to: walk('back') },
        }
      : { up: { label: 'Walk in', to: { room: 0, yaw: 0 } as Pose }, left: undefined, right: undefined, down: undefined };

  useEffect(() => {
    picked.current = (what) => {
      if (what === 'guide') return setAsking(true);
      setAsking(false);
      if (what === 'on' || what === 'back') return void go(pose.room < 0 ? { room: 0, yaw: 0 } : walk(what));
      go({ room: pose.room, yaw: pose.yaw, piece: what });
    };
  });

  // A button that goes away or switches off takes the focus with it. Keep it here, so the arrow keys go on working.
  useEffect(() => {
    if (pose !== OUTSIDE && (!document.activeElement || document.activeElement === document.body)) stage.current?.focus({ preventScroll: true });
  }, [pose, asking]);

  // Holding an arrow, on screen or on the keyboard, keeps you walking. It never steps up to a work by itself.
  const hold = useRef<{ timer: number; held: boolean }>({ timer: 0, held: false });
  const onward = useRef<(key: Key) => void>(() => {});
  useEffect(() => {
    onward.current = (key) => {
      const move = moves[key];
      if (move && !piece && !('piece' in move.to && move.to.piece) && !outside && move.to.room >= 0 && scene.current?.near()) press(move);
    };
  });
  const letGo = () => {
    window.clearInterval(hold.current.timer);
    // The click that follows a hold is not another step
    window.setTimeout(() => (hold.current.held = false));
  };
  useEffect(() => () => window.clearInterval(hold.current.timer), []);

  const press = (move?: { to: Pose }) => {
    if (!move) return;
    setAsking(false);
    go(move.to);
  };

  const outside = pose.room < 0;
  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as Element).closest('input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') {
      if (asking) setAsking(false);
      else if (map) setMap(false);
      else if (piece) press(moves.down);
      return;
    }
    const key = ({ ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down' } as Record<string, Key>)[e.key];
    if (state !== 'ready' || !key || !moves[key]) return;
    e.preventDefault();
    if (e.repeat) onward.current(key);
    else press(moves[key]);
  };

  const button = (key: Key, turn: number) => {
    const move = moves[key];
    return (
      <button
        type="button"
        className={`step step-${key}`}
        onClick={() => {
          if (!hold.current.held) press(move);
        }}
        onPointerDown={() => {
          window.clearInterval(hold.current.timer);
          hold.current.held = false;
          // On the window, because a button that switches off mid-hold hears nothing more
          for (const over of ['pointerup', 'pointercancel']) window.addEventListener(over, letGo, { once: true });
          const since = performance.now();
          hold.current.timer = window.setInterval(() => {
            if (performance.now() - since < 450) return;
            hold.current.held = true;
            onward.current(key);
          }, 60);
        }}
        onContextMenu={(e) => e.preventDefault()}
        disabled={!move}
        aria-label={move?.label ?? { up: 'Forward', left: 'Left', right: 'Right', down: 'Back' }[key]}
      >
        <Arrow turn={turn} />
      </button>
    );
  };

  return (
    <section ref={stage} tabIndex={-1} className="stage on-white" aria-label="Walk-through museum" onKeyDown={onKeyDown} data-state={state} data-room={pose.room}>
      <Image src="/museum/front.jpg" alt="" fill preload sizes="100vw" className="object-cover object-[50%_40%]" />
      <canvas ref={canvas} className="stage-canvas" aria-hidden onPointerDown={() => stage.current?.focus({ preventScroll: true })} />
      <div className="stage-dip" data-on={dip || undefined} />

      <p className="sr-only" aria-live="polite">
        {outside ? 'Outside the museum' : piece ? piece.exhibit.title : `${stop.name}, facing ${facing?.name}`}
      </p>

      {outside ? (
        <div className="stage-door on-pine">
          <h1 className="wide text-[clamp(2rem,4.6vw,3.75rem)]">Asahi&apos;s museum</h1>
          <p className="lead mt-3">
            {state === 'none'
              ? "Your browser can't draw the rooms, but the whole collection is on one wall just below."
              : 'Degrees, research, projects and trophies, with me as your guide.'}
          </p>
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            {state === 'none' ? (
              <a href="#collection" className="btn">
                See the collection
              </a>
            ) : (
              <button type="button" className="btn" onClick={() => press(moves.up)} disabled={state !== 'ready'}>
                {state === 'ready' ? 'Walk in' : 'Opening the doors…'}
              </button>
            )}
            <button type="button" className="text-button ui min-h-[2.75rem]" onClick={() => setAsking(true)}>
              Ask the guide
            </button>
          </p>
        </div>
      ) : (
        <>
          <h1 className="sr-only">Asahi&apos;s museum</h1>
          <div className="stage-map">
            <button type="button" className="btn" aria-expanded={map} onClick={() => setMap(!map)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" className="mr-2.5 h-5 w-5" aria-hidden>
                <path d="M3 21V11a5 5 0 0 1 10 0V21M13 21V8a4 4 0 0 1 8 0V21M1 21H23" />
              </svg>
              {stop.name}
            </button>
            {map && (
              <ul className="on-pine ui">
                {stops.map((s, i) => (
                  <li key={s.id}>
                    <button type="button" className="room-link" aria-current={i === pose.room ? 'true' : undefined} onClick={() => go({ room: i, yaw: 0 })}>
                      {s.name}
                    </button>
                  </li>
                ))}
                <li>
                  <button type="button" className="room-link" onClick={() => go(OUTSIDE)}>
                    The entrance
                  </button>
                </li>
              </ul>
            )}
          </div>

          {!asking && !piece && (
            <div className="guide">
              <button type="button" className="guide-face" onClick={() => setAsking(true)} aria-label="Ask the guide a question">
                <Image src="/museum/guide.webp" alt="" width={1010} height={1259} unoptimized draggable={false} />
              </button>
              <div className="guide-says on-pine">
                <p>{stop.says}</p>
                <button type="button" className="text-button ui" onClick={() => setAsking(true)}>
                  Ask me something
                </button>
              </div>
            </div>
          )}

          {!asking && (
            <div className="steps" role="group" aria-label="Walk around">
              {button('up', 0)}
              {button('left', -90)}
              {button('down', 180)}
              {button('right', 90)}
            </div>
          )}
        </>
      )}

      {piece && !asking && (
        <section className="sheet on-white" aria-labelledby="piece-title">
          <h2 id="piece-title" className="statement">
            {piece.exhibit.title}
          </h2>
          {piece.exhibit.date && <p className="ui mt-2">{piece.exhibit.date}</p>}
          <p className="mt-4">{piece.exhibit.text}</p>
          <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            {piece.exhibit.href && (
              <Link href={piece.exhibit.href} className="btn">
                {piece.id === 'farewell' ? 'Say hello' : piece.id === 'striker' ? 'More about me' : 'Open it'}
              </Link>
            )}
            <button type="button" className="text-button ui min-h-[2.75rem]" onClick={() => press(moves.down)}>
              Step back
            </button>
          </p>
        </section>
      )}
      {asking && <Ask onClose={() => setAsking(false)} />}
    </section>
  );
}
