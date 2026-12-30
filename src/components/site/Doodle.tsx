/** Two more drawings from the same hand as the Playbook discs, in the same orange. */
const DRAWINGS = {
  bulb: {
    box: '0 0 240 300',
    art: (
      <>
        <g className="doodle-rays" stroke="var(--orange)" strokeWidth="8">
          <path d="M120 6V28M34 40L50 56M206 40L190 56M4 126H26M236 126H214M30 208L46 194M210 208L194 194" />
        </g>
        <path
          className="doodle-fill"
          d="M120 48C74 48 44 82 44 124C44 156 62 174 76 192C84 203 87 212 87 224H153C153 212 156 203 164 192C178 174 196 156 196 124C196 82 166 48 120 48Z"
        />
        <path d="M98 222V152L86 132L104 144L120 128L136 144L154 132L142 152V222" stroke="var(--paper)" strokeWidth="6" />
        <path d="M66 118C68 94 82 78 100 72" stroke="var(--paper)" strokeWidth="6" />
        <path d="M90 240H150M93 258H147M108 276H132" stroke="currentColor" strokeWidth="9" />
      </>
    ),
  },
  bird: {
    box: '0 0 560 420',
    art: (
      <>
        <path d="M14 330C70 404 178 396 206 338C224 300 176 286 170 324C164 372 250 384 306 334" stroke="currentColor" strokeWidth="5" strokeDasharray="13 13" />
        <path className="doodle-fill" d="M46 262C88 246 112 226 132 200C168 156 236 138 300 158C312 124 366 112 396 146L448 160L398 180C396 236 336 278 262 274C196 272 132 252 46 262Z" />
        <g className="doodle-wing">
          <path className="doodle-fill" d="M196 214C158 160 128 92 140 26C214 46 292 108 310 196C286 238 224 246 196 214Z" stroke="var(--paper)" strokeWidth="7" />
          <path d="M170 74C190 128 210 166 240 200M216 82C236 122 252 150 276 178" stroke="var(--paper)" strokeWidth="5" />
        </g>
        <circle cx="366" cy="152" r="7" fill="currentColor" />
        <path d="M444 162L410 220M444 162L506 212" stroke="currentColor" strokeWidth="4" />
        <g transform="rotate(-5 458 252)">
          <rect x="390" y="212" width="136" height="88" rx="6" fill="var(--paper)" stroke="currentColor" strokeWidth="6" />
          <path d="M394 218L458 264L522 218" stroke="currentColor" strokeWidth="6" />
          <circle cx="458" cy="268" r="13" fill="var(--orange)" />
        </g>
      </>
    ),
  },
};

export function Doodle({ of, className = '' }: { of: keyof typeof DRAWINGS; className?: string }) {
  const { box, art } = DRAWINGS[of];
  return (
    <svg
      viewBox={box}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`doodle doodle-${of} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <filter id={`doodle-${of}`} x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
        <feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <g filter={`url(#doodle-${of})`}>{art}</g>
    </svg>
  );
}
