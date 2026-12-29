'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { BLAST_EVENT, type Blast } from '@/components/fx/rasengan';

/** Archivo's width axis: its two ends and the drawn width between them. Advances are linear between these. */
const WIDTHS = [62, 100, 125] as const;
/** The elastic is pinned this far outside the name, as a share of its width, so the end letters move too. */
const SLACK = 0.35;
/** How far either side of the finger may be squeezed or stretched. */
const LIMIT = 0.62;
/** Each letter's width in Archivo at its widest, in ems. Holds its place until the font has loaded. */
const LETTER_WIDTHS: Record<string, number> = { A: 0.878, s: 0.655, a: 0.721, h: 0.7, i: 0.26 };
const SPRING = { stiffness: 260, damping: 11 };
/** Looser, so letters hang in the air before a blast lets them back */
const THROWN = { stiffness: 62, damping: 6.5 };

type Letter = { el: HTMLElement; left: number; advances: number[] };
type Grab = { letters: Letter[]; width: number; at: number; startX: number; reach: number };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The width setting that makes a letter this wide, held to what the font can do. */
function widthFor(advances: number[], wanted: number) {
  const [narrow, normal, wide] = advances;
  if (wanted <= narrow) return WIDTHS[0];
  if (wanted >= wide) return WIDTHS[2];
  return wanted < normal
    ? WIDTHS[0] + ((wanted - narrow) / (normal - narrow)) * (WIDTHS[1] - WIDTHS[0])
    : WIDTHS[1] + ((wanted - normal) / (wide - normal)) * (WIDTHS[2] - WIDTHS[1]);
}

function advanceAt(advances: number[], width: number) {
  const [narrow, normal, wide] = advances;
  return width < WIDTHS[1]
    ? narrow + ((width - WIDTHS[0]) / (WIDTHS[1] - WIDTHS[0])) * (normal - narrow)
    : normal + ((width - WIDTHS[1]) / (WIDTHS[2] - WIDTHS[1])) * (wide - normal);
}

/**
 * The cover name as a piece of elastic. Drag it sideways and letters ahead of the pointer narrow while those
 * behind it widen, then it springs back. The type's own width axis does the work, as it does in the forecast
 * game below; only a pull past the widest drawing stretches the shapes themselves. A Rasengan that lands on
 * it scatters the letters, which spring back the same way.
 */
export function StretchName({ children }: { children: string }) {
  const name = useRef<HTMLSpanElement>(null);
  const grab = useRef<Grab | null>(null);
  const held = useRef(false);
  const pull = useRef({ x: 0, velocity: 0, time: 0 });
  const frame = useRef(0);


  const measure = (clientX: number): Grab => {
    const els = [...name.current!.children] as HTMLElement[];
    els.forEach((el) => (el.style.transform = ''));
    const [narrow, normal, wide] = WIDTHS.map((w) => {
      els.forEach((el) => (el.style.fontStretch = `${w}%`));
      return els.map((el) => el.getBoundingClientRect().width);
    });
    const letters: Letter[] = [];
    let left = 0;
    els.forEach((el, i) => {
      letters.push({ el, left, advances: [narrow[i], normal[i], wide[i]] });
      left += wide[i];
    });
    const box = name.current!.getBoundingClientRect();
    // Holds its place in the page while the letters change width
    name.current!.style.width = `${left}px`;
    const at = Math.min(Math.max(clientX - box.left, 0), left);
    return { letters, width: left, at, startX: clientX, reach: LIMIT * (Math.min(at, left - at) + SLACK * left) };
  };

  const draw = () => {
    const { letters, width, at } = grab.current!;
    const before = at + SLACK * width;
    const after = width - at + SLACK * width;
    const moved = pull.current.x;
    const place = (x: number) =>
      x + moved * (x < at ? (x + SLACK * width) / before : (width - x + SLACK * width) / after);

    let natural = 0;
    for (const { el, left, advances } of letters) {
      const start = place(left);
      const wanted = place(left + advances[2]) - start;
      const setting = widthFor(advances, wanted);
      const drawn = advanceAt(advances, setting);
      el.style.fontStretch = `${setting.toFixed(2)}%`;
      el.style.transform = `translateX(${(start - natural).toFixed(2)}px) scaleX(${(wanted / drawn).toFixed(4)})`;
      natural += drawn;
    }
  };

  const rest = useCallback(() => {
    ([...(name.current?.children ?? [])] as HTMLElement[]).forEach((el) => {
      el.style.fontStretch = '';
      el.style.transform = '';
    });
    if (name.current) name.current.style.width = '';
    grab.current = null;
    pull.current = { x: 0, velocity: 0, time: 0 };
  }, []);

  useEffect(() => {
    const letters = [...name.current!.children] as HTMLElement[];
    // From here on the letters take their width from the font, so they can be stretched
    document.fonts.ready.then(() => letters.forEach((el) => (el.style.width = '')));
  }, []);

  useEffect(() => {
    const scatter = (e: Event) => {
      const { x, y, power } = (e as CustomEvent<Blast>).detail;
      if (reducedMotion()) return;
      cancelAnimationFrame(frame.current);
      held.current = false;
      rest();
      const size = name.current!.offsetHeight;
      const letters = ([...name.current!.children] as HTMLElement[]).map((el) => {
        const box = el.getBoundingClientRect();
        const dx = box.left + box.width / 2 - x;
        const dy = box.top + box.height / 2 - y - size * (0.1 + Math.random() * 0.5);
        const far = Math.hypot(dx, dy) || 1;
        const speed = (size * 9 * power) / (1 + far / (size * 2));
        const turn = (Math.random() < 0.5 ? -1 : 1) * (150 + Math.random() * 260) * power;
        // Sideways, up or down, and round: each a [position, velocity] on its own spring
        return { el, box, springs: [[0, (dx / far) * speed], [0, (dy / far) * speed], [0, turn]] };
      });
      let last = performance.now();
      const fly = (time: number) => {
        let moving = false;
        for (const { el, box, springs } of letters) {
          for (const s of springs) {
            for (let left = Math.min((time - last) / 1000, 0.05); left > 0; left -= 0.004) {
              const dt = Math.min(left, 0.004);
              s[1] += (-THROWN.stiffness * s[0] - THROWN.damping * s[1]) * dt;
              s[0] += s[1] * dt;
            }
            if (Math.abs(s[0]) > 0.4 || Math.abs(s[1]) > 6) moving = true;
          }
          const [[dx], [dy], [turn]] = springs;
          const cx = box.width / 2;
          const cy = box.height / 2;
          el.style.transform = `translate(${dx + cx}px, ${dy + cy}px) rotate(${turn}deg) translate(${-cx}px, ${-cy}px)`;
        }
        last = time;
        if (!moving) return rest();
        frame.current = requestAnimationFrame(fly);
      };
      frame.current = requestAnimationFrame(fly);
    };
    window.addEventListener(BLAST_EVENT, scatter);
    return () => {
      window.removeEventListener(BLAST_EVENT, scatter);
      cancelAnimationFrame(frame.current);
    };
  }, [rest]);

  const spring = (time: number) => {
    const p = pull.current;
    // Small fixed steps keep the spring the same at any refresh rate
    for (let left = Math.min((time - p.time) / 1000, 0.05); left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      p.velocity += (-SPRING.stiffness * p.x - SPRING.damping * p.velocity) * dt;
      p.x += p.velocity * dt;
    }
    p.time = time;
    if (Math.abs(p.x) < 0.5 && Math.abs(p.velocity) < 8) return rest();
    draw();
    frame.current = requestAnimationFrame(spring);
  };

  const onPointerDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0 || !e.isPrimary) return;
    cancelAnimationFrame(frame.current);
    rest();
    grab.current = measure(e.clientX);
    held.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    draw();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!held.current || !grab.current || !e.isPrimary) return;
    const { startX, reach } = grab.current;
    // Pulls freely at first, then resists
    pull.current.x = reach * Math.tanh((e.clientX - startX) / reach);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(draw);
  };

  const release = () => {
    if (!held.current || !grab.current) return;
    held.current = false;
    cancelAnimationFrame(frame.current);
    if (reducedMotion()) return rest();
    pull.current.time = performance.now();
    frame.current = requestAnimationFrame(spring);
  };

  return (
    <span
      ref={name}
      aria-hidden
      data-rasengan-target
      className="stretch-name"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
    >
      {[...children].map((letter, i) => (
        <span key={i} style={{ width: LETTER_WIDTHS[letter] && `${LETTER_WIDTHS[letter]}em` }}>
          {letter}
        </span>
      ))}
    </span>
  );
}
