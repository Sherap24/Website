'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { fireRasengan, RasenganOrb } from './RasenganEasterEgg';

/** Matches the growth of .charge-orb in globals.css */
const CHARGE_MS = 800;

/** Press and hold to charge a Rasengan, let go to release it. Letting go early lets it fizzle out. */
export function ChargeRasengan({
  label,
  className = '',
  children,
}: {
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const [state, setState] = useState<'idle' | 'charging' | 'charged'>('idle');
  const orb = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const charge = () => {
    clearTimeout(timer.current);
    setState('charging');
    timer.current = setTimeout(() => {
      setState('charged');
      navigator.vibrate?.(30);
    }, CHARGE_MS);
  };

  const drop = () => {
    clearTimeout(timer.current);
    setState('idle');
  };

  const fire = () => {
    const box = orb.current!.getBoundingClientRect();
    fireRasengan({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  const release = () => {
    if (state === 'charged') fire();
    drop();
  };

  const isPress = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';

  return (
    <button
      type="button"
      aria-label={label}
      data-charge={state}
      className={`charge ${className}`}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        charge();
      }}
      onPointerUp={release}
      onPointerCancel={drop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isPress(e)) return;
        e.preventDefault();
        if (!e.repeat) charge();
      }}
      onKeyUp={(e) => {
        if (!isPress(e)) return;
        e.preventDefault();
        release();
      }}
      onBlur={drop}
      // Screen readers activate a button without a press to hold
      onClick={(e) => {
        if (e.detail === 0) fire();
      }}
    >
      {children}
      <span ref={orb} className="charge-orb" aria-hidden>
        <RasenganOrb />
      </span>
    </button>
  );
}
