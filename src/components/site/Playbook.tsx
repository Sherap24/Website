export type Play = 'pitch' | 'court' | 'swirl' | 'orbit';

/** Two and a half turns, from the middle to the edge of the disc. */
const SWIRL = Array.from({ length: 101 }, (_, i) => {
  const turn = (i / 100) * 5 * Math.PI;
  const r = 8 + (i / 100) * 168;
  return `${i ? 'L' : 'M'}${(250 + r * Math.cos(turn)).toFixed(1)} ${(250 + r * Math.sin(turn)).toFixed(1)}`;
}).join('');

/** What is chalked on the disc: a pitch, a court, a jutsu or an atom. */
const LINES: Record<Play, React.ReactNode> = {
  pitch: (
    <>
      <circle cx="250" cy="250" r="184" />
      <path d="M66 250H434" />
      <circle cx="250" cy="250" r="72" />
      <circle cx="250" cy="250" r="4" fill="currentColor" />
      <path d="M176 82V128H324V82M176 418V372H324V418" />
    </>
  ),
  court: (
    <>
      <circle cx="250" cy="250" r="184" />
      <path d="M196 76V236H304V76M196 236A54 54 0 0 0 304 236" />
      <path d="M120 120V168A130 130 0 0 0 380 168V120" />
      <path d="M226 104H274" strokeWidth="6" />
      <circle cx="250" cy="121" r="13" />
      <path d="M178 418A72 72 0 0 1 322 418" />
    </>
  ),
  swirl: <path d={SWIRL} strokeWidth="7" />,
  orbit: (
    <>
      <ellipse cx="250" cy="250" rx="172" ry="62" />
      <ellipse cx="250" cy="250" rx="172" ry="62" transform="rotate(60 250 250)" />
      <ellipse cx="250" cy="250" rx="172" ry="62" transform="rotate(120 250 250)" />
      <circle cx="250" cy="250" r="16" fill="currentColor" />
      <circle cx="422" cy="250" r="9" fill="currentColor" />
      <circle cx="164" cy="101" r="9" fill="currentColor" />
    </>
  ),
};

/** The coach's marks around it: a run, the players and where they were. */
const MARKS: Record<Play, { run: string; head: string; crosses: [number, number][]; rings: [number, number][] }> = {
  pitch: { run: 'M392 398C486 352 500 254 456 164', head: 'M446 192L453 158L482 176', crosses: [[48, 96], [452, 88]], rings: [[70, 430]] },
  court: { run: 'M96 408C10 330 10 190 82 102', head: 'M50 118L86 97L92 137', crosses: [[446, 80], [56, 446]], rings: [[462, 396]] },
  swirl: { run: 'M108 94C196 14 330 16 404 86', head: 'M396 50L410 91L370 87', crosses: [[40, 398], [468, 200]], rings: [[446, 428]] },
  orbit: { run: 'M404 408C330 492 178 494 98 414', head: 'M104 452L93 409L134 417', crosses: [[446, 84], [38, 214]], rings: [[64, 70]] },
};

/**
 * The site's one ornament: an orange disc with the lines of whatever game the page is about, and a play drawn
 * around it. The disc is the only thing on the site in this orange.
 */
export function Playbook({ play, className = '' }: { play: Play; className?: string }) {
  const { run, head, crosses, rings } = MARKS[play];
  return (
    <svg
      viewBox="0 0 500 500"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`playbook ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      {/* A little wobble, so the lines look drawn by hand */}
      <filter id={`chalk-${play}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#chalk-${play})`}>
        <circle className="playbook-disc" cx="250" cy="250" r="200" />
        <g className="playbook-lines" stroke="currentColor" strokeWidth="4">
          {LINES[play]}
        </g>
        <g stroke="currentColor" strokeWidth="5">
          <path d={run} strokeDasharray="13 13" />
          <path d={head} />
          {crosses.map(([x, y]) => (
            <path key={x} className="playbook-mark" d={`M${x - 13} ${y - 13}l26 26m0 -26l-26 26`} />
          ))}
          {rings.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="14" />
          ))}
        </g>
      </g>
    </svg>
  );
}
