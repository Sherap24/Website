'use client';

import { useEffect, useRef, useState } from 'react';
import { BLAST_EVENT, createRasengan, type Blast, type Rasengan } from './rasengan';

const SECRET = 'rasengan';
const WORD_MS = 1900;

let stage: Rasengan | null = null;
/** The one Rasengan on the page, once it is ready. */
export const getRasengan = () => stage;

/** The whole page takes the hit, then settles. */
function shake(power: number) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const far = 9 * power;
  const steps = Array.from({ length: 9 }, (_, i) => {
    const left = (1 - i / 8) ** 2 * far;
    const angle = i * 2.4;
    const x = Math.cos(angle) * left;
    const y = -Math.abs(Math.sin(angle) * left);
    // Upwards only, and a touch wider, so the edges of the page never show
    return { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${1 + (2 * left) / window.innerWidth})` };
  });
  document.getElementById('main-content')?.animate(steps, { duration: 480, easing: 'linear' });
}

/**
 * Hold the football or the footer hint (ChargeRasengan), or type "rasengan" anywhere outside a form field.
 * The word is cleared by a timer, so it always goes away even if the tab is throttled.
 */
export function RasenganEasterEgg() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [blast, setBlast] = useState<(Blast & { id: number }) | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let typed = '';
    const rasengan = createRasengan(canvas.current!, (hit) => {
      clearTimeout(timer);
      setBlast({ ...hit, id: Date.now() });
      timer = setTimeout(() => setBlast(null), WORD_MS);
      shake(hit.power);
      window.dispatchEvent(new CustomEvent<Blast>(BLAST_EVENT, { detail: hit }));
    });
    stage = rasengan;

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
      if (typed !== SECRET) return;
      typed = '';
      rasengan.perform();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
      rasengan.destroy();
      stage = null;
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} hidden aria-hidden className="rasengan-stage no-print" />
      <div role="status" className="no-print">
        {blast && (
          <p key={blast.id} className="rasengan-word wide" style={{ top: `${blast.y}px` }}>
            Rasengan!
          </p>
        )}
      </div>
    </>
  );
}
