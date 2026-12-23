import { stats } from '@/content/stats';

/** The December test, one ball per real shot, drawn from the counts in src/content/stats.ts. */
type Call = 'right' | 'unsure' | 'unseen';

const { misses, makes, testedOn } = stats.basketball;

function calls({ total, correct, unseen }: { total: number; correct: number; unseen: number }): Call[] {
  return [
    ...Array<Call>(correct).fill('right'),
    ...Array<Call>(total - correct - unseen).fill('unsure'),
    ...Array<Call>(unseen).fill('unseen'),
  ];
}

const ROWS = [
  { label: `${misses.total} misses`, result: `${misses.correct} called correctly`, calls: calls(misses) },
  { label: `${makes.total} makes`, result: `${makes.correct} called correctly`, calls: calls(makes) },
];

function Ball({ call }: { call: Call }) {
  return (
    <svg viewBox="0 0 40 40" className="block w-full" aria-hidden>
      <circle
        cx="20"
        cy="20"
        r="18"
        fill={call === 'right' ? '#FFA35C' : 'none'}
        stroke="#16265C"
        strokeWidth="2.5"
        strokeDasharray={call === 'unseen' ? '3 5' : undefined}
      />
      {call !== 'unseen' && (
        <g stroke="#16265C" strokeWidth="2" fill="none">
          <path d="M20 2v36M2 20h36M7 7.5c7.5 7 7.5 18 0 25M33 7.5c-7.5 7-7.5 18 0 25" />
        </g>
      )}
    </svg>
  );
}

export function ShotLog() {
  return (
    <figure>
      <dl className="space-y-5">
        {ROWS.map((row) => (
          <div key={row.label} className="grid items-center gap-x-6 gap-y-2 md:grid-cols-12">
            <dt className="ui md:col-span-3">
              {row.label}, {row.result}
            </dt>
            <dd className="grid grid-cols-11 gap-1.5 md:col-span-9 md:gap-3">
              {row.calls.map((call, i) => (
                <Ball key={i} call={call} />
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <figcaption className="caption mt-5 max-w-[70ch]">
        All {misses.total + makes.total} real shots in the {testedOn} test. Solid: called correctly. Outlined: marked
        uncertain. Dashed: not detected. No make was called a miss, or the reverse.
      </figcaption>
    </figure>
  );
}
