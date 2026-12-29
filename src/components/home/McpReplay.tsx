'use client';

import { useEffect, useState } from 'react';
import type { ReplayStep } from '@/content/mcpReplay';

/** Beats after a question is picked: the call appears, then what came back, then what it means. */
const BEATS = [350, 1000, 1500];

/** Plays back recorded MCP calls. Nothing is sent anywhere, and the first one is already open. */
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
  const args = Object.entries(step.args)
    .map(([k, v]) => `${k}: "${v}"`)
    .join(', ');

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
      <div className="replay on-pine lg:col-span-7">
        <pre tabIndex={0} aria-label="The recorded call and its result">
          {beat > 0 && (
            <code className="block font-bold">
              {step.tool}({args})
            </code>
          )}
          {beat > 1 && <code className="mt-4 block text-white">{step.result}</code>}
        </pre>
        <p className="replay-note" aria-live="polite">
          {beat > 2 && step.note}
        </p>
      </div>
    </div>
  );
}
