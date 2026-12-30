'use client';

import { useEffect, useState } from 'react';
import type { ReplayStep } from '@/content/mcpReplay';

/** Beats after a question is picked: the tool call appears, then Claude's answer. Not the real waits. */
const BEATS = [350, 1100];

/** Plays back a recorded Claude session. Nothing is sent anywhere, and the first question is already open. */
export function McpReplay({ steps }: { steps: ReplayStep[] }) {
  const [picked, setPicked] = useState(0);
  const [beat, setBeat] = useState(BEATS.length);

  useEffect(() => {
    if (beat >= BEATS.length) return;
    const wait = BEATS[beat] - (BEATS[beat - 1] ?? 0);
    const timer = window.setTimeout(() => setBeat(beat + 1), wait);
    return () => window.clearTimeout(timer);
  }, [beat, picked]);

  const pick = (i: number) => {
    setPicked(i);
    setBeat(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? BEATS.length : 0);
  };

  const step = steps[picked];
  const { before, table, after = [] } = step.answer;

  return (
    <div className="grid gap-x-6 gap-y-6 lg:grid-cols-12">
      <ul className="lg:col-span-5" aria-label="Pick a question">
        {steps.map((s, i) => (
          <li key={s.question} className="border-t-2 border-pine last:border-b-2">
            <button type="button" className="ask" aria-pressed={i === picked} onClick={() => pick(i)}>
              {s.question}
            </button>
          </li>
        ))}
      </ul>
      <div className="replay picture on-pine lg:col-span-7">
        <p className="replay-call">{beat > 0 && (step.call ?? 'No tool called')}</p>
        <div className="replay-answer" aria-live="polite">
          {beat > 1 && (
            <>
              {before.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {table && (
                <table>
                  <thead>
                    <tr>
                      {table.head.map((h) => (
                        <th key={h} scope="col">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map(([outcome, chance]) => (
                      <tr key={outcome}>
                        <td>{outcome}</td>
                        <td>{chance}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              {after.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
