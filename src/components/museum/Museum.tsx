'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { Side } from './ball';
import { Ask } from './Ask';
import { Case } from './Case';
import { Chess } from './Chess';
import type { Match } from './chess';
import { Demo } from './Demo';
import { Ball, FloorMap, markYou } from './FloorMap';
import type { GameState } from './games';
import { LOCKS, isOpen, lockFor } from './lock';
import { LINES, START, nextFor, recall, remember, worksHit, type Visit } from './pass';
import { pieceById, route, stops, type Piece } from './plan';
import type { Cover, Gait, MuseumScene, Pose } from './scene';
import { PUZZLES } from './puzzles';
import { CHORDS, STRINGS, sound } from './sound';

const OUTSIDE: Pose = { at: 'front', yaw: 0 };
const KICKS = 3;
/** The number 7 shirt, which has its own sound */
const SHIRT = 'off-2';
type Key = 'up' | 'left' | 'right' | 'down';
type Move = { label: string; to: Pose; gait?: Gait };
const norm = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const keepPaused = (on: boolean) => {
  try {
    localStorage.setItem('museum-paused', on ? '1' : '');
  } catch {
    // Private windows may refuse. It lasts for this visit then.
  }
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

const yawTo = (p: Piece, at: string) => {
  const [x, , z] = stops[at].at;
  return Math.atan2(x - p.at[0], z - p.at[2]);
};
/** Every work in a room, in the order you would meet them turning right */
const around = (at: string) => [...stops[at].pieces].sort((a, b) => yawTo(b, at) - yawTo(a, at));
/** An upright screen shows less of the hall, so it faces a little to the left, where the board and Research are */
const front = (id: string) => stops[id].front + (id === 'hall' && typeof window !== 'undefined' && window.innerWidth < window.innerHeight ? 0.07 : 0);
const near = (a: string, b: string) => route(a, b).ways.length === 1;

function Arrow({ turn }: { turn: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ rotate: `${turn}deg` }}>
      <path d="M12 20V5M5 11.5L12 4.5L19 11.5" />
    </svg>
  );
}

/**
 * The walk-through museum. The building is drawn by scene.ts, which loads after the page. Everything you can do in
 * it is also a real button here, so a keyboard or a screen reader gets the same visit.
 */
export function Museum() {
  const stage = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const plan = useRef<HTMLDialogElement>(null);
  const scene = useRef<MuseumScene | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'none' | 'failed'>('loading');
  const [pose, setPose] = useState<Pose>(OUTSIDE);
  const [asking, setAsking] = useState(false);
  const [dip, setDip] = useState(false);
  const [quiet, setQuiet] = useState(false);
  const [noise, setNoise] = useState(false);
  /** Scrolled down to the rest of the page, out of reach of the sound button */
  const [away, setAway] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visit, setVisit] = useState<Visit>(START);
  /** Back after an earlier visit, and told so once */
  const [back, setBack] = useState(false);
  /** What the last kick had to say, and where the ball went */
  const [kicked, setKicked] = useState<{ line?: string; to: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [shots, setShots] = useState<boolean[]>([]);
  const [report, setReport] = useState(false);
  const [games, setGames] = useState<Record<string, GameState | null>>({});
  /** Counts up when the drawing has to start over */
  const [take, setTake] = useState(0);
  const [match, setMatch] = useState<Match | null>(null);
  /** The card that was picked: it is always the first degree */
  const [card, setCard] = useState<number | null>(null);
  const [both, setBoth] = useState(false);
  const live = useRef(pose);
  /** The ball says hello the first time you walk in */
  const met = useRef(false);
  const calm = useRef(false);
  const book = useRef(visit);
  const picked = useRef<(what: string) => void>(() => {});

  const stop = stops[pose.at];
  const outside = pose.at === 'front';
  const piece = pose.piece ? pieceById(pose.piece) : undefined;
  /** Shown beside the title, so a phone has it in sight without scrolling */
  const caseStudy = piece?.exhibit.href && /^\/(projects|research)/.test(piece.exhibit.href) ? piece.exhibit.href : undefined;

  const note = useCallback((change: Partial<Visit>) => {
    book.current = { ...book.current, ...change };
    setVisit(book.current);
    remember(book.current);
  }, []);

  /** What the sheet covers, so the scene can centre a work beside it */
  const cover = useCallback((withPiece: boolean): Cover => {
    const el = stage.current;
    if (!withPiece || !el) return { right: 0, bottom: 0 };
    if (el.clientWidth < 1100 && el.clientHeight < 480) return { right: el.clientWidth / 2, bottom: 0 };
    if (el.clientWidth < 1100) return { right: 0, bottom: el.querySelector<HTMLElement>('.sheet')?.offsetHeight ?? el.clientHeight / 2 };
    const dock = el.querySelector('.dock');
    return { right: dock ? el.getBoundingClientRect().right - dock.getBoundingClientRect().left + 12 : 556, bottom: 0 };
  }, []);

  const go = useCallback(
    async (next: Pose, gait: Gait = 'walk') => {
      const from = live.current;
      live.current = next;
      // Drawn now, so the picture can be centred in what the sheet leaves free
      flushSync(() => {
        setPose(next);
        if (next.at !== from.at) {
          setKicked(null);
          setReport(false);
          if (next.at !== 'hall') setBack(false);
        }
      });
      const cut = still() || gait === 'cut';
      if (cut && next.at !== from.at) {
        setDip(true);
        await wait(still() ? 0 : 220);
      }
      // Two quick presses: only the last one counts
      if (live.current === next) {
        // The music turns as the curtain opens
        const inside = next.at === 'degrees';
        if (inside !== (from.at === 'degrees') && !cut) sound.curtain();
        sound.mood(inside ? 'boss' : 'calm');
      }
      if (live.current === next) await scene.current?.go(next, cover(Boolean(next.piece)), cut ? 'cut' : gait).catch(() => {});
      setDip(false);
      if (live.current !== next) return;
      const { seen, passed, ball } = book.current;
      if (next.at !== 'front' && !seen.includes(next.at)) note({ seen: [...seen, next.at] });
      if (next.at === 'garden') {
        scene.current?.ball.rest('garden');
        if (!still()) scene.current?.ball.play(true, 0);
        setShots([]);
      } else if (next.at !== from.at) {
        scene.current?.ball.play(false, 0);
        // The ball turns up in any room it hasn't been round yet
        if (next.at in LINES && !passed.includes(next.at) && ball !== next.at) {
          note({ ball: next.at });
          scene.current?.ball.rest(next.at);
        }
      }
      if (next.at === 'hall' && !next.piece && !met.current) {
        met.current = true;
        if (book.current.ball === 'hall' && !still()) void scene.current?.ball.drop();
      }
      if (next.piece === SHIRT) sound.siu();
      if (next.piece) void scene.current?.begin(next.piece);
      if (next.piece && !still() && !calm.current) void scene.current?.animate(next.piece);
    },
    [cover, note],
  );

  useEffect(() => {
    let off = false;
    let made: MuseumScene | null = null;
    const start = async () => {
      book.current = recall();
      setVisit(book.current);
      if (!take) setBack(book.current.passed.length > 0);
      try {
        if (localStorage.getItem('museum-paused')) setPaused(true);
      } catch {
        // Private windows may refuse
      }
      try {
        const [{ createScene }] = await Promise.all([import('./scene'), document.fonts.ready]);
        if (off || !canvas.current) return;
        const css = getComputedStyle(document.body);
        const sans = `${css.getPropertyValue('--font-archivo')}, Arial, sans-serif`;
        const serif = `${css.getPropertyValue('--font-stix')}, Georgia, serif`;
        // A fallback face that is missing on this machine rejects, and that is fine
        await Promise.allSettled([document.fonts.load(`800 40px ${sans}`), document.fonts.load(`600 40px ${sans}`)]);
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
          onMove: (x, y, z, yaw) => stage.current && markYou(stage.current, x, y, z, yaw),
          onStep: sound.step,
          onHear: sound.heard,
          onLost: () => {
            if (off) return;
            setGames({});
            setTake((n) => n + 1);
          },
          onGame: (piece, s) => setGames((all) => ({ ...all, [piece]: s })),
          onChess: (m) => {
            setMatch(m);
            const { id } = PUZZLES[m.puzzle];
            if (m.step !== 2 || book.current.solved.includes(id)) return;
            note({ solved: [...book.current.solved, id] });
            made?.chess()?.trophies(book.current.solved);
          },
        });
        // Left while it was loading
        if (off) return built.dispose();
        made = built;
        scene.current = made;
        made.resize({ right: 0, bottom: 0 });
        made.ball.colour(book.current.passed.length);
        made.ball.rest(book.current.ball);
        made.showcase.numbers(book.current.got);
        if (isOpen(book.current.got)) {
          made.showcase.open(true);
          made.ball.gold(true);
        }
        made.live(!still());
        made.rest.then(() => made?.chess()?.trophies(book.current.solved)).catch(() => {});
        await made.go(live.current, cover(Boolean(live.current.piece)), 'cut');
        if (live.current.piece) void made.begin(live.current.piece);
        if (!off) setState('ready');
      } catch {
        // No WebGL, or the rooms never arrived: the same collection hangs further down the page
        if (!off) setState(document.createElement('canvas').getContext('webgl2') ? 'failed' : 'none');
      }
    };
    start();
    const watch = new ResizeObserver(() => made?.resize(cover(Boolean(live.current.piece))));
    const inSight = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    if (stage.current) {
      watch.observe(stage.current);
      inSight.observe(stage.current);
    }
    return () => {
      off = true;
      sound.music(false);
      inSight.disconnect();
      watch.disconnect();
      made?.dispose();
      scene.current = null;
    };
  }, [cover, note, take]);

  /* ── What the arrows do from here ── */

  const { views } = stop;
  const gap = (yaw: number) => Math.abs(norm(yaw - pose.yaw));
  const facing = views.length ? views.reduce((a, b) => (gap(b.yaw) < gap(a.yaw) ? b : a)) : undefined;
  const index = facing ? views.indexOf(facing) : 0;
  const beside = (step: 1 | -1) => {
    const all = around(pose.at);
    return all[(all.findIndex((p) => p.id === pose.piece) + step + all.length) % all.length];
  };
  const turn = (step: 1 | -1): Move => {
    const to = views[(index + step + views.length) % views.length];
    return { label: `Turn ${step < 0 ? 'left' : 'right'} to ${to.name}`, to: { at: pose.at, yaw: to.yaw } };
  };
  const show = (p: Piece): Move => ({ label: p.name, to: { at: pose.at, yaw: yawTo(p, pose.at), piece: p.id } });
  /** Where a step back takes you: out of the room, towards the front door */
  const out = outside ? undefined : pose.at === 'hall' ? 'garden' : pose.at === 'garden' ? 'hall' : stop.floor === 2 && pose.at !== 'trophies' ? 'trophies' : 'hall';

  const moves: Partial<Record<Key, Move>> = outside
    ? { up: { label: 'Walk in', to: { at: 'hall', yaw: front('hall') } } }
    : piece
      ? {
          left: stop.pieces.length > 1 ? show(beside(-1)) : undefined,
          right: stop.pieces.length > 1 ? show(beside(1)) : undefined,
          down: { label: 'Back to the room', to: { at: pose.at, yaw: pose.yaw } },
        }
      : {
          up: facing?.piece
            ? { label: `Step up to ${facing.name}`, to: { ...pose, piece: facing.piece } }
            : facing?.way
              ? { label: facing.way.to === 'degrees' ? 'Open the curtain' : `${facing.way.to === 'trophies' && pose.at === 'hall' ? 'Climb' : 'Walk'} to ${facing.name}`, to: { at: facing.way.to, yaw: facing.way.arrive } }
              : undefined,
          left: turn(-1),
          right: turn(1),
          down: out ? { label: out === 'garden' ? 'Go out to the garden' : `Go back to ${stops[out].name}`, to: { at: out, yaw: stops[out].front }, gait: out === 'garden' || pose.at === 'garden' ? 'walk' : 'back' } : undefined,
        };

  const press = (move?: Move) => {
    if (!move) return;
    setAsking(false);
    go(move.to, move.gait);
  };
  /** Picked from a map or a board: walk next door, or be there */
  const visitRoom = async (id: string) => {
    plan.current?.close();
    setAsking(false);
    // The first time, everyone gets to open the curtain
    if (id === 'degrees' && !book.current.seen.includes(id) && !still() && !near(pose.at, id)) {
      await go({ at: 'trophies', yaw: front('trophies') }, 'cut');
      if (live.current.at !== 'trophies') return;
      return void go({ at: id, yaw: front(id) });
    }
    if (id === pose.at) return void go({ at: id, yaw: front(id) });
    go({ at: id, yaw: front(id) }, near(pose.at, id) ? 'walk' : 'cut');
  };

  /* ── Pass the ball ── */

  const ballHere = visit.ball === pose.at && pose.at !== 'garden' && !outside;
  const kick = async () => {
    const s = scene.current;
    if (!s || busy || !ballHere) return;
    const from = pose.at;
    const { work, line } = LINES[from] ?? {};
    const passed = work && !visit.passed.includes(from) ? [...visit.passed, from] : visit.passed;
    const to = nextFor(passed);
    setBusy(true);
    setAsking(false);
    const target = work ? pieceById(work) : undefined;
    if (target) await go({ at: from, yaw: yawTo(target, from) });
    else if (pose.piece) await go({ at: from, yaw: stop.front });
    const landed = () => {
      sound.wall();
      s.ball.colour(passed.length);
      note({ passed, ball: to });
      setQuiet(false);
      setKicked({ line, to });
    };
    sound.kick();
    if (still()) {
      landed();
      s.ball.rest(to);
    } else {
      const rolling = s.ball.kick(from, to, work, landed);
      await Promise.race([rolling, wait(1100)]);
    }
    setBusy(false);
  };
  const shoot = async (side: Side) => {
    const s = scene.current;
    if (!s || busy || pose.at !== 'garden' || shots.length >= KICKS) return;
    setBusy(true);
    sound.kick();
    const goal = s.ball.shoot(side, still());
    if (!still()) await wait(600);
    if (goal) sound.net();
    else sound.saved();
    const taken = [...shots, goal];
    setShots(taken);
    await wait(still() ? 0 : 950);
    if (live.current.at === 'garden') {
      if (taken.length < KICKS) {
        s.ball.rest('garden');
        if (!still()) s.ball.play(true, taken.length);
      } else {
        s.ball.play(false, 0);
        note({ ball: 'garden', done: true });
        setReport(true);
      }
    }
    setBusy(false);
  };
  const again = () => {
    note({ passed: [], ball: 'hall', done: false });
    setBack(false);
    setShots([]);
    setReport(false);
    scene.current?.ball.colour(0);
    scene.current?.ball.rest('hall');
    go({ at: 'hall', yaw: front('hall') });
  };

  useEffect(() => {
    picked.current = (what) => {
      if (what === 'guide') return setAsking(true);
      if (what === 'ball') return void (pose.at === 'garden' ? shoot('middle') : kick());
      if (what.startsWith('wizard:')) return (sound.heard('knock'), scene.current?.poke(Number(what.slice(7))));
      if (what.startsWith('card:') && pose.piece === 'cards') return choose(Number(what.slice(5)));
      if (what.startsWith('card:')) what = 'cards';
      if (what.startsWith('aim:')) return void shoot(what.slice(4) as Side);
      setAsking(false);
      if (what.startsWith('go:')) return visitRoom(what.slice(3));
      // A work seen through a doorway: go into its room first
      const home = Object.values(stops).find((s) => s.pieces.some((p) => p.id === what));
      if (!home) return;
      if (home.id !== pose.at) return visitRoom(home.id);
      const p = pieceById(what)!;
      go({ at: pose.at, yaw: yawTo(p, pose.at), piece: what });
    };
  });

  /* ── Pick a card ── */

  const choose = (i: number) => {
    sound.heard('throw');
    scene.current?.flip(i, card === null);
    if (card === null) setCard(i);
    else if (i !== card) setBoth(true);
  };

  /* ── The locked case ── */

  const unlocked = isOpen(visit.got);
  const gotNumber = (id: string) => {
    const got = [...visit.got, id];
    note({ got });
    scene.current?.showcase.numbers(got);
    if (!isOpen(got)) return sound.right();
    sound.opened();
    scene.current?.showcase.open(still());
    scene.current?.ball.gold(true);
  };
  /** To a work, from wherever you are */
  const visitWork = async (id: string) => {
    const home = Object.values(stops).find((s) => s.pieces.some((p) => p.id === id))!.id;
    const pose = { at: home, yaw: yawTo(pieceById(id)!, home) };
    setAsking(false);
    if (live.current.at !== home) await go(pose, near(live.current.at, home) ? 'walk' : 'cut');
    // Somewhere else by now: the visitor changed their mind on the way
    if (live.current.at === home) go({ ...pose, piece: id });
  };
  const walkIn = (loud: boolean) => {
    sound.hushed = !loud;
    setNoise(loud);
    press(moves.up);
  };

  useEffect(() => {
    sound.on = noise;
    sound.music(noise && !away);
  }, [noise, away]);
  useEffect(() => {
    calm.current = paused;
    if (state === 'ready') scene.current?.live(!paused && !still());
  }, [paused, state]);

  // A button that goes away or switches off takes the focus with it. Keep it here, so the arrow keys go on working.
  useEffect(() => {
    const on = document.activeElement;
    const lost = !on || on === document.body || (stage.current?.contains(on) && !on.checkVisibility());
    if (pose !== OUTSIDE && lost) stage.current?.focus({ preventScroll: true });
  }, [pose, asking, kicked, shots, report, quiet]);

  // Holding an arrow, on screen or on the keyboard, keeps you walking. It never steps up to a work by itself.
  const hold = useRef<{ timer: number; held: boolean }>({ timer: 0, held: false });
  const onward = useRef<(key: Key) => void>(() => {});
  useEffect(() => {
    onward.current = (key) => {
      const move = moves[key];
      if (move && !piece && !move.to.piece && !outside && move.to.at !== 'garden' && scene.current?.near()) press(move);
    };
  });
  const letGo = () => {
    window.clearInterval(hold.current.timer);
    // The click that follows a hold is not another step
    window.setTimeout(() => (hold.current.held = false));
  };
  useEffect(() => () => window.clearInterval(hold.current.timer), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const el = e.target as Element;
    if (el.closest('dialog') || (e.key !== 'Escape' && el.closest('input, textarea')) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') {
      if (asking) setAsking(false);
      else if (report) setReport(false);
      else if (piece) press(moves.down);
      return;
    }
    const key = ({ ArrowUp: 'up', ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down' } as Record<string, Key>)[e.key];
    if (state !== 'ready' || !key || outside) {
      if (key === 'up' && outside && state === 'ready') (e.preventDefault(), press(moves.up));
      return;
    }
    e.preventDefault();
    if (e.repeat) onward.current(key);
    else press(moves[key]);
  };

  const button = (key: Key, angle: number) => {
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
        aria-disabled={!move || undefined}
        aria-label={move?.label ?? { up: 'Forward', left: 'Left', right: 'Right', down: 'Back' }[key]}
      >
        <Arrow turn={angle} />
        {key === 'down' && piece && <span className="step-name">Back to the room</span>}
      </button>
    );
  };

  /* ── What the guide says ── */

  const name = (id: string) => stops[id].name;
  const goals = shots.filter(Boolean).length;
  const penalty = !kicked && !visit.done && visit.passed.length >= 2 && pose.at !== 'garden';
  /** The three kicks only make sense with the buttons in sight */
  const hushed = quiet && pose.at !== 'garden';
  const talk = (() => {
    if (pose.at === 'garden') {
      const last = shots[shots.length - 1];
      if (!shots.length) return { says: stop.says, aim: true };
      if (visit.done) return { says: `Full time: ${goals} out of ${KICKS}.` };
      return { says: `${last ? 'Goal.' : 'Saved. By cardboard.'} ${shots.length < KICKS ? `${shots.length} of ${KICKS} taken.` : ''}`, aim: shots.length < KICKS };
    }
    if (kicked) return { says: kicked.line ?? 'Off it goes, through the left arch.', follow: kicked.to };
    if (pose.at === 'hall' && !unlocked && !back && !visit.done)
      return { says: visit.got.length > 1 ? `${visit.got.length} of the ${LOCKS.length} numbers are in. The gold ball is getting nervous.` : stop.says, start: true, unlock: true };
    if (pose.at === 'hall' && visit.done) return { says: back ? 'Welcome back. Fancy another round?' : stop.says };
    if (back && pose.at === 'hall' && visit.ball !== 'hall') return { says: `Welcome back. The ball is still in ${visit.ball === 'garden' ? 'the garden' : name(visit.ball)}.`, follow: visit.ball };
    return { says: stop.says, follow: visit.done ? undefined : visit.ball };
  })();

  const map = { here: pose.at, ahead: piece ? undefined : moves.up?.to.at === pose.at ? undefined : moves.up?.to.at, seen: visit.seen, passed: visit.passed, ball: visit.ball };
  const where = stop.floor ? `${stop.name}, floor ${stop.floor}` : stop.name;
  const pause = (
    <button type="button" className="text-button ui" onClick={() => {
        keepPaused(!paused);
        setPaused(!paused);
      }}>
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>
  );
  const extras = (
    <p className="plan-extras ui">
      {pause}
      <a href="#collection" className="text-button" onClick={() => plan.current?.close()}>
        See it all on one wall
      </a>
    </p>
  );

  return (
    <section ref={stage} tabIndex={-1} className="stage on-white" aria-label="Walk-through museum" onKeyDown={onKeyDown} data-state={state} data-at={pose.at} data-piece={piece ? '' : undefined} data-report={report || undefined}>
      {/* The same view the scene opens with, upright or wide, so nothing jumps when it takes over */}
      <picture>
        <source media="(orientation: portrait)" srcSet="/museum/front-tall.webp" />
        <img src="/museum/front-wide.webp" alt="" fetchPriority="high" className="stage-still" />
      </picture>
      <canvas key={take} ref={canvas} className="stage-canvas" aria-hidden onPointerDown={() => stage.current?.focus({ preventScroll: true })} />
      <div className="stage-dip" data-on={dip || undefined} />

      <p className="sr-only" aria-live="polite">
        {outside ? 'Outside the museum' : piece ? `${piece.exhibit.title}. ${piece.exhibit.text}` : report ? `Full time: ${goals} out of ${KICKS}.` : `${where}. Facing ${facing?.name}`}
      </p>

      {/* First in reading order: what you stepped up to comes before the map and the arrows */}
      {piece && !asking && (
        <section className="sheet on-white" aria-labelledby="piece-title" key={piece.id}>
          <h2 id="piece-title" className="statement">
            {piece.id === 'case' && unlocked ? "It's open" : piece.exhibit.title}
          </h2>
          {(piece.exhibit.date || caseStudy) && (
            <p className="sheet-top ui">
              {piece.exhibit.date && <span>{piece.exhibit.date}</span>}
              {caseStudy && (
                <Link href={caseStudy} className="btn btn-small">
                  {caseStudy.startsWith('/research') ? 'Read the research' : 'See the project'}
                </Link>
              )}
            </p>
          )}
          {piece.exhibit.kind === 'picture' && piece.exhibit.plays && <Demo play={piece.exhibit.plays} state={games[piece.id]} act={(what, n) => scene.current?.act(piece.id, what, n)} retry={() => {
            setGames(({ [piece.id]: _, ...rest }) => rest);
            void scene.current?.begin(piece.id);
          }} />}
          {piece.id !== 'case' && piece.id !== 'chess' && <p className="mt-3">{piece.exhibit.text}</p>}
          {piece.id === 'guitar' && <Guitar />}
          {piece.id === 'chess' && match && <Chess match={match} solved={visit.solved} board={() => scene.current?.chess()} />}
          {piece.id === 'cards' && (
            <>
              <p className="mt-3" aria-live="polite">
                {card === null ? 'Go on. I will know which one you take.' : both ? 'And mathematics. Trick question: I took both.' : 'Computer science, with a concentration in AI. I knew it. Now look at the other one.'}
              </p>
              {!both && (
                <p className="mt-4 flex flex-wrap gap-3">
                  {[0, 1].filter((i) => i !== card).map((i) => (
                    <button key={i} type="button" className="btn btn-small" onClick={() => choose(i)}>
                      {card === null ? (i ? 'The right one' : 'The left one') : 'Turn the other one'}
                    </button>
                  ))}
                </p>
              )}
            </>
          )}
          {piece.id === SHIRT && (
            <p className="mt-4">
              <button type="button" className="btn btn-small" onClick={() => sound.siu(true)}>
                Again (plays sound)
              </button>
            </p>
          )}
          {piece.id === 'case' && <Case got={visit.got} onGot={gotNumber} onShow={visitWork} onBall={() => go({ at: visit.ball, yaw: front(visit.ball) }, near(pose.at, visit.ball) || pose.at === visit.ball ? 'walk' : 'cut')} />}
          {lockFor(piece.id, visit.got) && (
            <p className="lock-hint ui">
              One of the numbers here helps open the locked case in the hall.{' '}
              <button type="button" className="text-button ui" onClick={() => visitWork('case')}>
                Try it
              </button>
            </p>
          )}
          <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            {piece.exhibit.href && !caseStudy && (
              <Link href={piece.exhibit.href} className="btn">
                {piece.id === 'farewell' ? 'Say hello' : 'More about me'}
              </Link>
            )}
            <button type="button" className="sheet-back text-button ui min-h-[2.75rem]" onClick={() => press(moves.down)}>
              Back to the room
            </button>
          </p>
        </section>
      )}
      {report && !asking && (
        <section className="sheet on-white" aria-labelledby="report-title">
          <h2 id="report-title" className="statement">
            Full time: {goals} out of {KICKS}
          </h2>
          {(goals === 0 || goals === KICKS) && <p className="mt-3">{goals ? 'The cardboard wants a rematch.' : 'The cardboard is thrilled.'}</p>}
          {worksHit(visit.passed).length > 0 ? (
            <>
              <p className="mt-3">What your ball hit on the way:</p>
              <ul className="report ui">
                {worksHit(visit.passed).map(({ work, line }) => (
                  <li key={work.id}>
                    {work.exhibit.href ? <Link href={work.exhibit.href}>{work.exhibit.title}</Link> : <b>{work.exhibit.title}</b>}
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-3">Kick off again from the hall, and the ball will show you round the rooms.</p>
          )}
          <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/contact" className="btn">
              Say hello
            </Link>
            <a href="/resume.pdf" className="text-button ui min-h-[2.75rem]">
              Résumé (PDF)
            </a>
            <button type="button" className="text-button ui min-h-[2.75rem]" onClick={again}>
              Kick off again
            </button>
            <button type="button" className="text-button ui min-h-[2.75rem]" onClick={() => setReport(false)}>
              Close
            </button>
          </p>
        </section>
      )}

      {outside ? (
        <div className="stage-door on-pine">
          <h1 className="wide text-[clamp(2rem,4.6vw,3.75rem)]">Asahi&apos;s museum</h1>
          <p className="lead mt-3">
            {state === 'none'
              ? "Your browser can't draw the rooms, but the whole collection is on one wall just below."
              : state === 'failed'
                ? "The rooms didn't load. That is usually the connection."
                : 'Play with my work, meet me back home in Nepal, or try the guitar upstairs. Four numbers hidden in the exhibits unlock the gold ball.'}
          </p>
          <p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1">
            {state === 'none' ? (
              <a href="#collection" className="btn">
                See the collection
              </a>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (state !== 'failed') return walkIn(false);
                  setState('loading');
                  setTake((n) => n + 1);
                }}
                disabled={state === 'loading'}>
                {{ ready: 'Walk in quietly', failed: 'Try again', loading: 'Opening the doors…' }[state]}
              </button>
            )}
            {state === 'ready' && (
              <button type="button" className="text-button ui min-h-[2.75rem]" onClick={() => walkIn(true)}>
                With music
              </button>
            )}
          </p>
          <p className="door-links ui">
            <button type="button" className="text-button" onClick={() => setAsking(true)}>
              Ask the guide
            </button>
            {state !== 'none' && (
              <a href="#collection" className="text-button">
                Browse exhibits
              </a>
            )}
            <a href="/resume.pdf" className="text-button">
              Résumé PDF
            </a>
          </p>
        </div>
      ) : (
        <>
          <h1 className="sr-only">Asahi&apos;s museum</h1>

          {!asking && !piece && !report && (
            <div className="guide on-pine" data-quiet={hushed || undefined}>
              <button type="button" className="guide-face" onClick={() => (hushed ? setQuiet(false) : setAsking(true))} aria-label={hushed ? 'Hear the guide' : 'Ask me a question'}>
                <span>
                  <Image src="/museum/guide.webp" alt="" width={1010} height={1259} unoptimized draggable={false} />
                </span>
                {!hushed && <b className="ui">Ask me</b>}
              </button>
              {!hushed && (
                <div className="guide-says">
                  <p aria-live="polite">{talk.says}</p>
                  {talk.aim ? (
                    <p className="guide-do guide-aim">
                      {(['left', 'middle', 'right'] as Side[]).map((side) => (
                        <button key={side} type="button" className="btn btn-small" onClick={() => shoot(side)} aria-disabled={busy || undefined}>
                          {side[0].toUpperCase() + side.slice(1)}
                        </button>
                      ))}
                    </p>
                  ) : (
                    <p className="guide-do">
                      {talk.follow && talk.follow !== pose.at && (
                        <button type="button" className="btn btn-small" onClick={() => go({ at: talk.follow!, yaw: stops[talk.follow!].front }, route(pose.at, talk.follow!).ways.length <= 2 ? 'walk' : 'cut')}>
                          {talk.follow === 'garden' ? 'Take the penalty' : kicked || back ? `Follow it to ${name(talk.follow)}` : 'Find the ball'}
                        </button>
                      )}
                      {talk.start &&
                        ['projects', 'off'].map((id) => (
                          <button key={id} type="button" className="btn btn-small" onClick={() => visitRoom(id)}>
                            {name(id)}
                          </button>
                        ))}
                      {talk.unlock && (
                        <button type="button" className="text-button ui" onClick={() => visitWork('case')}>
                          Find the gold ball
                        </button>
                      )}
                      {ballHere && !kicked && (
                        <button type="button" className={talk.unlock ? 'text-button ui' : 'btn btn-small'} onClick={kick} aria-disabled={busy || undefined}>
                          Kick the ball
                        </button>
                      )}
                      {visit.done && (pose.at === 'garden' || pose.at === 'hall') && (
                        <button type="button" className="btn btn-small" onClick={again}>
                          Kick off again
                        </button>
                      )}
                      {penalty && (
                        <button type="button" className="text-button ui" onClick={() => go({ at: 'garden', yaw: stops.garden.front }, 'cut')}>
                          Take the penalty
                        </button>
                      )}
                    </p>
                  )}
                </div>
              )}
              {!hushed && !talk.aim && (
                <button type="button" className="guide-hide" onClick={() => setQuiet(true)} aria-label="Hide the guide">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
                    <path d="M7 7L17 17M17 7L7 17" />
                  </svg>
                </button>
              )}
            </div>
          )}

          {!asking && (
            <div className="dock">
              <nav className="dock-map" aria-label="Museum map">
                <FloorMap {...map} onGo={visitRoom} />
                {pause}
              </nav>
              <button type="button" className="dock-mini" onClick={() => plan.current?.showModal()} aria-label={`Map. You are in ${where}`}>
                <span className="ui" aria-hidden>
                  Map: {stop.short}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 4H20V10M20 4L13 11M10 20H4V14M4 20L11 13" />
                  </svg>
                </span>
                <FloorMap {...map} small />
              </button>
              <div className="steps" role="group" aria-label="Walk around">
                <p className="steps-to ui" aria-hidden>
                  {(moves.up ?? (piece ? moves.down : undefined))?.label ?? `Facing ${facing?.name}`}
                </p>
                {visit.passed.length > 0 && (
                  <span className="steps-ball ui" title="Rooms the ball has been through">
                    <Ball />
                    <span className="sr-only">The ball has been through </span>
                    {visit.passed.length}/6
                  </span>
                )}
                {button('up', 0)}
                <button type="button" className="steps-sound" aria-pressed={noise} aria-label="Music and sound" onClick={() => {
                    sound.hushed = noise;
                    setNoise(!noise);
                  }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M4 9.5V14.5H7.5L12 18.5V5.5L7.5 9.5Z" fill="currentColor" />
                    <path d={noise ? 'M15.5 9.2a4 4 0 0 1 0 5.6M18 6.5a8 8 0 0 1 0 11' : 'M16 9.5L21 14.5M21 9.5L16 14.5'} />
                  </svg>
                </button>
                {button('left', -90)}
                {button('down', 180)}
                {button('right', 90)}
              </div>
            </div>
          )}

          <dialog ref={plan} className="plan-full on-white" aria-labelledby="plan-title" onClick={(e) => e.target === e.currentTarget && plan.current?.close()}>
            <header>
              <h2 id="plan-title" className="statement">
                Map
              </h2>
              <button type="button" className="text-button ui" onClick={() => plan.current?.close()}>
                Close
              </button>
            </header>
            <FloorMap {...map} onGo={visitRoom} />
            {extras}
          </dialog>
        </>
      )}

      {asking && <Ask onClose={() => setAsking(false)} />}
    </section>
  );
}

/** Six strings you can pick or drag across, and a strum that moves through four chords */
function Guitar() {
  const chord = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const shake = (i: number, after = 0) => {
    const el = box.current?.querySelectorAll<HTMLElement>('[data-string] i')[i];
    if (el && !still()) el.animate({ transform: [0, 2, -2, 1.5, -1, 0.5, 0].map((y) => `translateY(${y}px)`) }, { duration: 420, delay: after });
  };
  const play = (i: number) => {
    sound.string(i);
    shake(i);
  };
  return (
    <div className="guitar" role="group" aria-label="Guitar" ref={box}>
      <button
        type="button"
        className="btn btn-small"
        onClick={() => {
          const frets = CHORDS[chord.current++ % CHORDS.length];
          sound.strum(frets);
          frets.forEach((f, i) => f >= 0 && shake(i, i * 45));
        }}
      >
        Strum (plays sound)
      </button>
      {STRINGS.map((s, i) => (
        <button
          key={s.name}
          type="button"
          data-string
          style={{ '--thick': `${5.5 - i * 0.8}px` } as React.CSSProperties}
          onPointerDown={(e) => {
            // A finger belongs to the first string it touches. Let it go, so it can drag over the rest.
            if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
            play(i);
          }}
          onPointerEnter={(e) => e.buttons && play(i)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && play(i)}
          aria-label={`${i === 5 ? 'High' : i === 0 ? 'Low' : ''} ${s.name.toUpperCase()} string`.trim()}
        >
          {s.name}
          <i aria-hidden />
        </button>
      ))}
    </div>
  );
}
