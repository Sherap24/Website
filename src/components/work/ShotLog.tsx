/**
 * The 18 December test, one ball per real shot. Counts come from the project's results in
 * src/content/projects.ts: 8 makes (7 uncertain, 1 not detected) and 11 misses (9 called
 * missed, 1 uncertain, 1 not detected).
 */
type Call = 'right' | 'unsure' | 'unseen';

const ROWS: { label: string; result: string; calls: Call[] }[] = [
  { label: '11 misses', result: '9 called correctly', calls: [...Array<Call>(9).fill('right'), 'unsure', 'unseen'] },
  { label: '8 makes', result: '0 called correctly', calls: [...Array<Call>(7).fill('unsure'), 'unseen'] },
];

function Ball({ call }: { call: Call }) {
  const seams = call === 'right' ? '#E2A65A' : '#0B3B2E';
  return (
    <svg viewBox="0 0 40 40" className="block w-full" aria-hidden>
      <circle
        cx="20"
        cy="20"
        r="18"
        fill={call === 'right' ? '#0B3B2E' : 'none'}
        stroke="#0B3B2E"
        strokeWidth="2.5"
        strokeDasharray={call === 'unseen' ? '3 5' : undefined}
      />
      {call !== 'unseen' && (
        <g stroke={seams} strokeWidth="2" fill="none">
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
        All 19 real shots in the December test. Solid: called correctly. Outlined: marked uncertain. Dashed: not
        detected. No make was called a miss, or the reverse.
      </figcaption>
    </figure>
  );
}
