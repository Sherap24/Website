'use client';

import { stats } from '@/content/stats';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import Link from 'next/link';
import { forecastModels, homeWinLoss, shareToWidth, verdict } from '@/content/forecast';

const START = { first: 34, second: 67 };
const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/**
 * Split 100% between home win, draw and away win, then get scored on the same rule as the models.
 * The state is two boundaries on a 0-100 line, so the total can never drift from 100.
 */
export function ForecastGame() {
  const [first, setFirst] = useState(START.first);
  const [second, setSecond] = useState(START.second);
  const [locked, setLocked] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const firstHandle = useRef<HTMLDivElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const dragging = useRef<'first' | 'second' | null>(null);
  const restarted = useRef(false);

  useEffect(() => {
    if (locked) result.current?.focus();
    else if (restarted.current) firstHandle.current?.focus();
  }, [locked]);

  const home = first;
  const draw = second - first;
  const away = 100 - second;

  const move = (which: 'first' | 'second', to: number) => {
    if (which === 'first') setFirst(clamp(Math.round(to), 1, second - 1));
    else setSecond(clamp(Math.round(to), first + 1, 99));
  };

  const shareAt = (e: PointerEvent) => {
    const box = track.current!.getBoundingClientRect();
    return ((e.clientX - box.left) / box.width) * 100;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const at = shareAt(e);
    const grabbed = (e.target as HTMLElement).dataset.handle as 'first' | 'second' | undefined;
    const which = grabbed ?? (Math.abs(at - first) <= Math.abs(at - second) ? 'first' : 'second');
    dragging.current = which;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!grabbed) move(which, at);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (dragging.current) move(dragging.current, shareAt(e));
  };

  const stop = () => {
    dragging.current = null;
  };

  const onKeyDown = (which: 'first' | 'second') => (e: KeyboardEvent) => {
    const at = which === 'first' ? first : second;
    const to = {
      ArrowRight: at + 1,
      ArrowUp: at + 1,
      ArrowLeft: at - 1,
      ArrowDown: at - 1,
      PageUp: at + 10,
      PageDown: at - 10,
      Home: 0,
      End: 100,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    move(which, to);
  };

  if (locked) {
    const rows = [
      ...forecastModels.map((m) => ({ name: m.name, home: m.home, you: false })),
      { name: 'You', home, you: true },
    ].sort((a, b) => b.home - a.home || Number(b.you) - Number(a.you));
    return (
      <div>
        <h3 ref={result} tabIndex={-1} className="focus:outline-none">
          <span className="statement block">It finished Coventry 4, Newcastle 1.</span>{' '}
          <span className="wide mt-4 block text-[clamp(2.1rem,5.4vw,4.9rem)]">{verdict(home)}</span>
        </h3>
        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-6">
          <table className="w-full border-collapse text-left lg:col-span-7">
            <caption className="sr-only">Your forecast ranked against three models and the league average</caption>
            <thead className="ui">
              <tr>
                <th scope="col" className="pb-2 pl-2 font-semibold">
                  Forecast
                </th>
                <th scope="col" className="pb-2 pr-2 text-right font-semibold">
                  <span className="max-sm:hidden">Gave </span>Coventry
                </th>
                <th scope="col" className="pb-2 pr-2 text-right font-semibold">
                  Log loss
                </th>
              </tr>
            </thead>
            <tbody className="font-sans tabular-nums">
              {rows.map((r) => (
                <tr key={r.name} className={r.you ? 'bg-pink text-pine' : 'border-t border-pink/40'}>
                  <th
                    scope="row"
                    className="whitespace-nowrap py-2 pl-2 pr-1 text-[clamp(1.05rem,2.4vw,2rem)] font-bold leading-tight"
                    style={{ fontStretch: `${shareToWidth(r.home * 1.5)}%` }}
                  >
                    {r.name}
                  </th>
                  <td className="pr-2 text-right text-base sm:text-lg font-semibold">
                    {r.you ? r.home : r.home.toFixed(1)}%
                  </td>
                  <td className="pr-2 text-right text-base sm:text-lg font-semibold">
                    {homeWinLoss(r.home).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="lg:col-span-4 lg:col-start-9">
            <p>
              Lower log loss is better, and only the chance you gave the actual result counts. The league average
              ignores who is playing.
            </p>
            <p className="mt-4">
              One match proves nothing, and I picked this one because my main models missed it. Over {stats.notadegen.testMatches} Champions
              League matches, every team model beat the average.
            </p>
            <button
              type="button"
              className="btn mt-6"
              onClick={() => {
                restarted.current = true;
                setFirst(START.first);
                setSecond(START.second);
                setLocked(false);
              }}
            >
              Try another split
            </button>
          </div>
        </div>
      </div>
    );
  }

  const outcomes = [
    { name: 'Coventry', share: home },
    { name: 'Draw', share: draw },
    { name: 'Newcastle', share: away },
  ];

  return (
    <div>
      <div className="grid gap-x-6 gap-y-2 md:grid-cols-12">
        <h3 className="statement md:col-span-5">Coventry v Newcastle, 12 October 2026. What happens?</h3>
        <p className="md:col-span-5 md:col-start-8">
          Drag the two white handles to split 100% between the three results, then see how you did against three models
          and the league average. The dashboard&apos;s own warning: Coventry had only 5 matches on record in the last
          400 days.
        </p>
      </div>

      <dl className="mt-8">
        {outcomes.map((o) => (
          <div key={o.name} className="outcome">
            <dt style={{ fontStretch: `${shareToWidth(o.share)}%` }}>{o.name}</dt>
            <dd className="outcome-share">{o.share}%</dd>
          </div>
        ))}
      </dl>

      <div
        ref={track}
        className="split ui mt-8"
        role="group"
        aria-label="Split 100% between the three results"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <span className="split-part bg-pink pl-3 text-pine" style={{ width: `${home}%` }} aria-hidden>
          {home >= 16 && 'Coventry'}
        </span>
        <span
          className="split-part justify-center border-y-[3px] border-pink"
          style={{ width: `${draw}%` }}
          aria-hidden
        >
          {draw >= 18 && 'Draw'}
        </span>
        <span className="split-part justify-end bg-ice pr-3 text-pine" style={{ width: `${away}%` }} aria-hidden>
          {away >= 20 && 'Newcastle'}
        </span>
        <div
          ref={firstHandle}
          data-handle="first"
          role="slider"
          tabIndex={0}
          aria-label="Between Coventry win and draw"
          aria-valuemin={1}
          aria-valuemax={second - 1}
          aria-valuenow={first}
          aria-valuetext={`Coventry win ${home}%, draw ${draw}%`}
          onKeyDown={onKeyDown('first')}
          className="split-handle"
          style={{ left: `${first}%` }}
        />
        <div
          data-handle="second"
          role="slider"
          tabIndex={0}
          aria-label="Between draw and Newcastle win"
          aria-valuemin={first + 1}
          aria-valuemax={99}
          aria-valuenow={second}
          aria-valuetext={`Draw ${draw}%, Newcastle win ${away}%`}
          onKeyDown={onKeyDown('second')}
          className="split-handle"
          style={{ left: `${second}%` }}
        />
      </div>

      <button type="button" className="btn mt-9" onClick={() => setLocked(true)}>
        Lock it in
      </button>
      <noscript>
        <p className="mt-6">
          This needs JavaScript. The full forecast is in the <Link href="/projects/notadegen">case study</Link>.
        </p>
      </noscript>
    </div>
  );
}
