'use client';

import { areas, indoors, stairs, stops, type Area } from './plan';

/** Floors in the order you meet them. `z` is the stretch of ground each drawing covers, `x` its sides. */
const FLOORS = [
  { floor: 1, name: 'Floor 1', box: { x: [-9, 9], z: [5.6, -19.2] } as Area, rooms: ['garden', ...indoors] },
  { floor: 2, name: 'Floor 2', box: { x: [-10.2, 10.2], z: [-9.6, -27.4] } as Area, rooms: indoors },
];
/** The lawn is bigger than this, but the map only has to say that it is there */
const drawn: Record<string, Area> = { ...areas, garden: { x: [-4.6, 4.6], z: [5.6, 1] } };
/** Gaps in the walls: middle, and whether the wall runs across */
const DOORS: Record<number, [x: number, z: number, across: boolean, wide: number][]> = {
  1: [[0, 0, true, 3], [-5.6, -10.2, true, 2.2], [5.6, -10.2, true, 2.2], [-2.2, -17.5, false, 1.6], [2.2, -17.5, false, 1.6]],
  2: [[0, -16.2, true, 3.2], [-3.6, -18.6, false, 1.8], [3.6, -18.6, false, 1.8], [0, -21.2, true, 2]],
};
const m = (v: number) => `calc(var(--u) * ${Math.round(v * 100) / 100})`;
const box = ({ x, z }: Area, on: Area): React.CSSProperties => ({
  left: m(x[0] - on.x[0]),
  top: m(z[1] - on.z[1]),
  width: m(x[1] - x[0]),
  height: m(z[0] - z[1]),
});

type Props = {
  here: string;
  /** The room the forward arrow leads to */
  ahead?: string;
  seen: string[];
  passed: string[];
  ball: string | null;
  onGo?: (id: string) => void;
  /** Just the drawing, for the button that opens the real one */
  small?: boolean;
};

/**
 * Both floors, always the same way up, with the front door at the bottom. Only the marker turns. On the full map
 * every room is a button.
 */
export function FloorMap({ here, ahead, seen, passed, ball, onGo, small }: Props) {
  const plans = FLOORS.map(({ floor, name, box: on, rooms }) => {
    const shown = rooms.filter((id) => stops[id].floor === floor);
    return (
      <div key={floor} className="plan-floor">
        {!small && <p className="plan-name ui">{name}</p>}
        <div className="plan" style={{ width: m(on.x[1] - on.x[0]), height: m(on.z[0] - on.z[1]) }}>
          <ul>
            {shown.map((id) => {
              const s = stops[id];
              const face = (
                <>
                  {!small && <span>{s.short}</span>}
                  {passed.includes(id) && <i className="plan-hit" aria-hidden />}
                </>
              );
              const props = {
                className: 'plan-room',
                'data-room': id,
                'data-seen': seen.includes(id) || undefined,
                'data-here': here === id || undefined,
                'data-ahead': ahead === id || undefined,
                style: box(drawn[id], on),
              };
              return small ? (
                <li key={id}>
                  <div {...props}>{face}</div>
                </li>
              ) : (
                <li key={id}>
                  <button
                    type="button"
                    {...props}
                    aria-current={here === id ? 'location' : undefined}
                    aria-label={`${s.name}${seen.includes(id) ? ', visited' : ''}${ball === id ? ', the ball is here' : ''}`}
                    title={s.name}
                    onClick={(e) => {
                      // A mouse leaves its ring behind. A keyboard needs it.
                      if (e.detail) e.currentTarget.blur();
                      onGo?.(id);
                    }}
                  >
                    {face}
                  </button>
                </li>
              );
            })}
          </ul>
          <span className="plan-stairs" style={box(floor === 1 ? stairs : { x: stairs.x, z: [-9.8, -16.2] }, on)} aria-hidden />
          {DOORS[floor].map(([x, z, across, wide]) => (
            <span
              key={`${x} ${z}`}
              className="plan-door"
              aria-hidden
              style={box(across ? { x: [x - wide / 2, x + wide / 2], z: [z + 0.45, z - 0.45] } : { x: [x - 0.45, x + 0.45], z: [z + wide / 2, z - wide / 2] }, on)}
            />
          ))}
          {ball && stops[ball].floor === floor && (
            <span className="plan-ball" aria-hidden style={{ left: m(drawn[ball].x[1] - on.x[0]), top: m(drawn[ball].z[0] - on.z[1]) }}>
              <Ball />
            </span>
          )}
          <span className="plan-you" data-floor={floor} style={{ '--x0': on.x[0], '--z0': on.z[1] } as React.CSSProperties} aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M12 2L21 21L12 16.5L3 21Z" />
            </svg>
          </span>
        </div>
      </div>
    );
  });

  return (
    <div className="plans" data-small={small || undefined}>
      {plans}
    </div>
  );
}

/**
 * Where the visitor is, as CSS variables on the stage, so every map on it follows without React drawing again.
 * Out on the lawn the marker stays on the part that is drawn, and in a room it stays off the name.
 */
export function markYou(stage: HTMLElement, x: number, y: number, z: number, yaw: number) {
  const up = y > 2.1;
  const room = indoors.find((id) => stops[id].floor === (up ? 2 : 1) && x > areas[id].x[0] && x < areas[id].x[1] && z < areas[id].z[0] && z > areas[id].z[1]);
  const [px, pz] = z > 0 ? [Math.max(-3, Math.min(3, x)), Math.min(3.6, z)] : [x, room ? Math.max(z, areas[room].z[1] + 2.3) : z];
  stage.dataset.floor = up ? '2' : '1';
  stage.style.setProperty('--you-x', px.toFixed(2));
  stage.style.setProperty('--you-z', pz.toFixed(2));
  stage.style.setProperty('--you-turn', `${((-yaw * 180) / Math.PI).toFixed(1)}deg`);
}

export function Ball() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="10.5" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M12 7L16.8 10.4L15 16H9L7.2 10.4Z" fill="currentColor" />
      <path d="M12 7V2M16.8 10.4L21.5 8.6M15 16L18 20M9 16L6 20M7.2 10.4L2.5 8.6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
