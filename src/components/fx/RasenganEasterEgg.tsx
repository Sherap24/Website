'use client';

import { useEffect, useRef, useState } from 'react';

const SECRET = 'rasengan';
const DURATION = 2200;

/** Type "rasengan" anywhere (outside form fields) for a small spinning chakra sphere. */
export function RasenganEasterEgg() {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buffer = useRef('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key.length !== 1) return;
      buffer.current = (buffer.current + e.key.toLowerCase()).slice(-SECRET.length);
      if (buffer.current === SECRET) {
        buffer.current = '';
        setActive(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = 360;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);
    const c = size / 2;
    const start = performance.now();
    let raf = 0;

    const draw = (now: number) => {
      const t = now - start;
      const k = reduce ? 1 : Math.min(1, t / 400);
      const fade = t > DURATION - 400 ? Math.max(0, (DURATION - t) / 400) : 1;
      ctx.clearRect(0, 0, size, size);
      ctx.globalAlpha = fade;
      const r = 70 * k;
      const core = ctx.createRadialGradient(c, c, 0, c, c, r);
      core.addColorStop(0, 'rgba(250, 252, 255, 1)');
      core.addColorStop(0.45, 'rgba(150, 215, 245, 0.95)');
      core.addColorStop(1, 'rgba(60, 140, 220, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        const a0 = (reduce ? 0 : t / 90) + (i * Math.PI * 2) / 14;
        ctx.strokeStyle = `rgba(220, 240, 255, ${0.35 + (i % 3) * 0.2})`;
        ctx.lineWidth = 1.5 + (i % 3);
        ctx.beginPath();
        ctx.arc(c, c, r * (0.55 + (i % 4) * 0.13), a0, a0 + 1.6);
        ctx.stroke();
      }
      if (t < DURATION) raf = requestAnimationFrame(draw);
      else setActive(false);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  if (!active) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[90] grid place-items-center" role="status" aria-live="polite">
      <div className="grid place-items-center">
        <canvas ref={canvasRef} style={{ width: 360, height: 360 }} aria-hidden />
        <p className="-mt-8 font-display text-4xl uppercase text-paper">Rasengan!</p>
      </div>
    </div>
  );
}
