'use client';

import Image from 'next/image';
import { MovingPicture, type Still } from './MovingPicture';

/** Smoke around a clone, as puffs in the print's own yellow: x, y and radius in the 1760 by 990 picture. */
const PUFFS: [number, number, number][][] = [
  [[150, 480, 90], [280, 400, 120], [420, 500, 110], [180, 680, 120], [330, 640, 150], [470, 720, 90], [260, 840, 110]],
  [[1340, 480, 90], [1470, 400, 120], [1610, 500, 110], [1370, 680, 120], [1520, 640, 150], [1660, 700, 90], [1450, 840, 110]],
];

const PRINT = '/projects/jutsunami/poster.png';

/**
 * The Jutsunami picture: Asahi alone, then a puff of smoke, two clones, and a Rasengan in every hand.
 * With `game`, the poster is the online game's title screen, and the last Rasengan bursts into it.
 */
export function ClonePicture({ game = false, ...still }: Still & { game?: boolean }) {
  const print = { fill: true, sizes: still.sizes, className: 'object-cover' } as const;
  return (
    <MovingPicture {...still} className="clones">
      {(ready) => (
        <>
          <Image {...print} alt="" src="/projects/jutsunami/alone.png" onLoad={ready} />
          <div className="clone clone-left">
            <Image {...print} alt="" src={PRINT} />
          </div>
          <div className="clone clone-right">
            <Image {...print} alt="" src={PRINT} />
          </div>
          <div className="clone-ball" data-last={game ? undefined : true}>
            <Image {...print} alt="" src={PRINT} />
          </div>
          <svg viewBox="0 0 1760 990" fill="#f7e06e">
            {PUFFS.map((cloud, side) =>
              cloud.map(([x, y, r], i) => (
                <circle
                  key={`${side}${x}`}
                  className="clone-puff"
                  cx={x}
                  cy={y}
                  r={r}
                  style={{ '--i': i, '--dx': `${(x - (side ? 1500 : 300)) * 0.5}px`, '--dy': `${(y - 620) * 0.4}px` } as React.CSSProperties}
                />
              )),
            )}
            <g transform="translate(1146 286)" fill="none" stroke="#f7e06e" strokeWidth="7" strokeLinecap="round">
              <g className="clone-charge">
                <path d="M-190 0A190 190 0 0 1 -95 -165M190 0A190 190 0 0 1 95 165M95 -165A190 190 0 0 1 165 -95M-95 165A190 190 0 0 1 -165 95" />
                <path d="M-140 40A146 146 0 0 1 -60 -133M140 -40A146 146 0 0 1 60 133" />
              </g>
            </g>
          </svg>
          {game && (
            <div className="clone-game" data-last>
              <Image {...print} alt="" src={still.poster} />
            </div>
          )}
        </>
      )}
    </MovingPicture>
  );
}
