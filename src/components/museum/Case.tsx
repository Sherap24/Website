'use client';

import Link from 'next/link';
import { useCallback, useRef, useState } from 'react';
import { LOCKS, isOpen, titleOf, type Lock } from './lock';

const HELLO = 'I opened the locked case in your museum. ';

/** The four numbers that open the glass case, and what you get when it opens */
export function Case({ got, onGot, onShow, onBall }: { got: string[]; onGot: (id: string) => void; onShow: (work: string) => void; onBall: () => void }) {
  const [wrong, setWrong] = useState<{ id: string; tried: string } | null>(null);
  const open = isOpen(got);
  /** The last box has just gone: hand the keyboard to the button and show the top of the sheet */
  const typed = useRef(false);
  const take = useCallback((button: HTMLButtonElement | null) => {
    if (!button || !typed.current) return;
    button.focus({ preventScroll: true });
    button.closest('.sheet')?.scrollTo(0, 0);
  }, []);

  const check = (lock: Lock, box: HTMLInputElement) => {
    const tried = (box.value = box.value.replace(/\D/g, ''));
    if (tried.length < 2) return setWrong(null);
    if (tried !== lock.answer) {
      box.select();
      return setWrong({ id: lock.id, tried });
    }
    setWrong(null);
    typed.current = true;
    onGot(lock.id);
    // On to the next number that is still missing
    const boxes = [...box.closest('ul')!.querySelectorAll<HTMLInputElement>('input')].filter((b) => b !== box);
    boxes[0]?.focus({ preventScroll: true });
  };

  if (open)
    return (
      <>
        <p className="mt-3">The gold ball is yours. Kick it round the rooms, or try it on the cardboard goalkeeper.</p>
        <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <button type="button" className="btn" ref={take} onClick={onBall}>
            Take the ball
          </button>
          <Link href={`/contact?ask=${encodeURIComponent(HELLO)}`} className="text-button ui min-h-[2.75rem]">
            Tell me you opened it
          </Link>
        </p>
      </>
    );
  return (
    <>
      <p className="mt-2">Four of my numbers open it. I&apos;ve turned the first one for you. The rest are on the walls.</p>
      <ul className="lock">
        {LOCKS.map((lock) => {
          const done = got.includes(lock.id);
          return (
            <li key={lock.id} data-done={done || undefined}>
              <span className="lock-dial wide">
                {done ? (
                  lock.answer
                ) : (
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={2}
                    placeholder="??"
                    id={`lock-${lock.id}`}
                    aria-invalid={wrong?.id === lock.id || undefined}
                    aria-describedby={`lock-${lock.id}-says`}
                    onInput={(e) => check(lock, e.currentTarget)}
                  />
                )}
              </span>
              <span>
                <label htmlFor={done ? undefined : `lock-${lock.id}`}>
                  {lock.ask}
                  {lock.before && !done ? `: ${lock.before}…` : ''}
                </label>
                {!done && (
                  <>
                    {' '}
                    <span id={`lock-${lock.id}-says`} className="lock-says" aria-live="polite">
                      {wrong?.id === lock.id && `Not ${wrong.tried}.`}
                    </span>{' '}
                    <button type="button" className="text-button ui lock-show" onClick={() => onShow(lock.work)}>
                      Show me<span className="sr-only"> where: {titleOf(lock)}</span>
                    </button>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </>
  );
}
