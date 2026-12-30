'use client';

import Image from 'next/image';
import { MovingPicture, type Still } from './MovingPicture';

/** Four passes across the open grass, one for each Coventry goal, in the 1590 by 766 picture. */
const RUNS = ['M1640 236C1240 150 800 100 -60 52', 'M1640 420C1200 270 760 190 -60 132', 'M1640 150C1200 190 760 170 -60 212', 'M1640 330C1240 220 800 130 -60 14'];

/** The NotADegen picture: the forecast is written, four balls go by, and the result is written under it. */
export function MatchPicture(still: Still) {
  const words = { fill: true, sizes: still.sizes, className: 'object-cover' } as const;
  return (
    <MovingPicture {...still} className="match">
      {(ready) => (
        <>
          <Image {...words} alt="" src="/projects/notadegen/pitch.jpg" onLoad={ready} />
          <svg viewBox="0 0 1590 766" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
            {RUNS.map((run, i) => (
              <g key={run} style={{ '--turn': i } as React.CSSProperties}>
                <path className="match-trail" d={run} pathLength={100} />
                <g className="match-ball" style={{ offsetPath: `path('${run}')` }}>
                  <circle r="19" fill="#fff" stroke="#0b3b2e" strokeWidth="3" />
                  <path d="M0 -8L8 -2L5 7H-5L-8 -2Z" fill="#0b3b2e" stroke="none" />
                  <path d="M0 -8V-18M8 -2L17 -6M5 7L11 15M-5 7L-11 15M-8 -2L-17 -6" stroke="#0b3b2e" strokeWidth="3" />
                </g>
              </g>
            ))}
          </svg>
          <div className="match-words match-said">
            <Image {...words} alt="" src={still.poster} />
          </div>
          <div className="match-words match-won" data-last>
            <Image {...words} alt="" src={still.poster} />
          </div>
        </>
      )}
    </MovingPicture>
  );
}
