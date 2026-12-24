'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { getRasengan } from './RasenganEasterEgg';
import { READY_MS } from './rasengan';

/** Press and hold to charge a Rasengan, let go to throw it. Letting go early lets it fizzle out. */
export function ChargeRasengan({
  label,
  lift = 0,
  className = '',
  children,
}: {
  label?: string;
  /** How far above the button it forms, in pixels, where a thumb won't cover it */
  lift?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [holding, setHolding] = useState(false);
  const buzz = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(buzz.current), []);

  const place = () => {
    const box = button.current?.getBoundingClientRect();
    return box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 - lift } : { x: 0, y: 0 };
  };

  const charge = () => {
    clearTimeout(buzz.current);
    setHolding(true);
    getRasengan()?.charge(place);
    buzz.current = setTimeout(() => navigator.vibrate?.(30), READY_MS);
  };

  const end = (how: 'release' | 'drop') => {
    if (!holding) return;
    clearTimeout(buzz.current);
    setHolding(false);
    getRasengan()?.[how]();
  };

  const isPress = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';

  return (
    <button
      ref={button}
      type="button"
      aria-label={label}
      data-holding={holding || undefined}
      className={`charge ${className}`}
      onPointerDown={(e: PointerEvent<HTMLButtonElement>) => {
        if (e.button !== 0 || !e.isPrimary) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        charge();
      }}
      onPointerUp={() => end('release')}
      onPointerCancel={() => end('drop')}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isPress(e)) return;
        e.preventDefault();
        if (!e.repeat) charge();
      }}
      onKeyUp={(e) => {
        if (!isPress(e)) return;
        e.preventDefault();
        end('release');
      }}
      onBlur={() => end('drop')}
      // Screen readers activate a button without a press to hold
      onClick={(e) => {
        if (e.detail === 0) getRasengan()?.perform(place());
      }}
    >
      {children}
    </button>
  );
}
