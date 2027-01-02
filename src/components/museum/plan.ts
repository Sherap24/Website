import { rooms, type Exhibit } from '@/content/gallery';
import { siteData } from '@/content/siteData';

/**
 * The floor plan: one hall two storeys high, the work on either side of it, and everything else up a straight
 * flight of stairs. Units are metres. x grows to the right and -z runs into the building, so you enter looking
 * down -z, and a yaw above zero turns left. scripts/museum/bake.py builds the same rooms from this file.
 */
export const EYE = 1.65;
export const UP = 4.2;

export type Point = [x: number, y: number, z: number];

export type Piece = {
  id: string;
  exhibit: Exhibit;
  /** Centre of the work on its wall, and the way it faces */
  at: Point;
  faces: number;
  size: [width: number, height: number];
  /** Lies on a table: how far down you look at it, in radians */
  down?: number;
  /** What to call it on the arrows */
  name: string;
};

export type Way = {
  to: string;
  /** Which way to look for the door, and which way you face once you are through */
  yaw: number;
  arrive: number;
  /** Corners on the way there, on the floor */
  path: Point[];
  /** Face the works early, because the last few steps lead away from them */
  early?: true;
};

export type View = { yaw: number; name: string; piece?: string; way?: Way };

export type Stop = {
  id: string;
  name: string;
  short: string;
  floor: 0 | 1 | 2;
  /** What the guide says when you walk in */
  says: string;
  /** Where you stand, on the floor. Upright screens see less to either side, so they may stand further back. */
  at: Point;
  tall?: Point;
  /** The way you face when nothing else decides it */
  front: number;
  pieces: Piece[];
  /** What you can turn to face, from left to right starting behind you */
  views: View[];
};

export type Area = { x: [west: number, east: number]; z: [south: number, north: number] };

/** The rooms on the map, drawn floor by floor. The stairs belong to both floors. */
export const areas: Record<string, Area> = {
  hall: { x: [-7.5, 7.5], z: [0, -10] },
  research: { x: [-9, -2.2], z: [-10.4, -19.2] },
  projects: { x: [2.2, 9], z: [-10.4, -19.2] },
  trophies: { x: [-3.4, 3.4], z: [-16.2, -21] },
  work: { x: [-10.2, -3.8], z: [-16.2, -22.6] },
  off: { x: [3.8, 10.2], z: [-16.2, -22.6] },
  degrees: { x: [-3.2, 3.2], z: [-21.4, -27.4] },
  garden: { x: [1.5, 9], z: [9.4, 2.4] },
};
export const stairs: Area = { x: [-1.8, 1.8], z: [-7.2, -16.2] };

/** Openings in the roof. The sun comes in through them. */
export const lanterns: Record<string, Area & { top: number; floor: number; wall: number }> = {
  hall: { x: [-2.4, 2.4], z: [-2, -7], top: 8.6, floor: 0, wall: -10 },
  trophies: { x: [-1.2, 1.2], z: [-16.8, -18.6], top: 8.6, floor: UP, wall: -21 },
  research: { x: [-8, -3.2], z: [-10.8, -12.5], top: 8.2, floor: 0, wall: -19.2 },
  projects: { x: [3.2, 8], z: [-10.8, -12.5], top: 8.2, floor: 0, wall: -19.2 },
  work: { x: [-9.4, -4.6], z: [-16.8, -18], top: 8.2, floor: UP, wall: -22.6 },
  off: { x: [4.6, 9.4], z: [-16.8, -18], top: 8.2, floor: UP, wall: -22.6 },
};

/**
 * Two degrees has no window. What light there is comes from strips along its walls, in two lines: one under the
 * ceiling, one along the panelling. Each runs from a to b with the room on its left.
 */
export const DARK_ROOM = { top: UP + 3.62, rail: UP + 0.93, in: 0.1, lines: [[-3.2, -21.4, -3.2, -27.4], [-3.2, -27.4, 3.2, -27.4], [3.2, -27.4, 3.2, -21.4]] as [number, number, number, number][] };
/** The magician's table: the middle of its top, and how big that is */
export const TABLE = { at: [0, UP + 0.82, -25.15] as Point, size: [2.1, 1.24] as [number, number], board: 0.98 };
/** Hangs in front of the arch to Two degrees */
export const CURTAIN = { at: [0, UP, -20.86] as Point, width: 2.56, height: 3.42 };
/** Where the two cards float, over their stand */
export const CARDS: Point = [-2.05, UP + 1.62, -26.05];

/** The oak, in rectangles: west, east, south, north. Doorways are part of the room you come from. */
export const oak: Record<string, { y: number; parts: [number, number, number, number][] }> = {
  hall: { y: 0, parts: [[-7.5, 7.5, 0.2, -10], [-6.7, -4.5, -10, -10.4], [4.5, 6.7, -10, -10.4]] },
  stairs: { y: UP, parts: [[-3.4, 3.4, -16.2, -21], [-1.8, 1.8, -16, -16.2], [-3.8, -3.4, -17.7, -19.5], [3.4, 3.8, -17.7, -19.5], [-1, 1, -21, -21.4]] },
  research: { y: 0, parts: [[-9, -2.2, -10.4, -19.2], [-2.2, 0, -16.7, -18.3]] },
  projects: { y: 0, parts: [[2.2, 9, -10.4, -19.2], [0, 2.2, -16.7, -18.3]] },
  work: { y: UP, parts: [[-10.2, -3.8, -16.2, -22.6]] },
  off: { y: UP, parts: [[3.8, 10.2, -16.2, -22.6]] },
  degrees: { y: UP, parts: [[-3.2, 3.2, -21.4, -27.4]] },
};

/** The goal on the lawn: its middle, on the grass, and how big it is. It faces -x. */
export const GOAL = { at: [15, 0, 8] as Point, width: 5, height: 2.1, spot: [9, 0, 8] as Point };

/** Where the glass case stands on the front desk: the middle of it */
export const CASE: Point = [-3.85, 1.42, -8.15];

const deg = (d: number) => (d * Math.PI) / 180;
const [NORTH, WEST, EAST, SOUTH] = [0, deg(90), deg(-90), Math.PI];

const { about, footer, contact } = siteData;

const striker: Exhibit = {
  kind: 'picture',
  hang: 'small',
  src: '/asahi-striker.webp',
  alt: 'Asahi in a red training top, about to strike a football',
  size: [789, 1067],
  title: 'Off the clock',
  text: about.bio[about.bio.length - 1],
  href: '/about',
};

const guitar: Exhibit = {
  kind: 'plaque',
  words: '',
  title: 'The house guitar',
  text: 'Six strings, all in tune. Touch one and it plays out loud.',
};

/** Glass, on the front desk, with a gold ball in it: see Case.tsx */
const showcase: Exhibit = {
  kind: 'plaque',
  words: '',
  title: 'The locked case',
  text: 'Four of my numbers open it. They are all written on the walls.',
  aside: true,
};

/** On the magician's table: see Chess.tsx */
const chess: Exhibit = {
  kind: 'plaque',
  words: '',
  title: 'Lose the queen',
  text: 'Three chess puzzles, and the same trick wins all of them.',
};

/** Two playing cards, face down: see Cards.tsx */
const cards: Exhibit = {
  kind: 'plaque',
  words: '',
  title: 'Pick a card',
  text: 'Each one is a degree. Touch the one I chose.',
};

const farewell: Exhibit = {
  kind: 'plaque',
  words: "Let's talk",
  title: 'Before you go',
  text: `${footer.line} ${contact.responseNote}`,
  href: '/contact',
};

/**
 * Where each work hangs: its centre, the way it faces and the most room it can take. In the order of the
 * exhibits in gallery.ts.
 */
type Spot = { at: Point; faces: number; most: [width: number, height: number] };
const spot = (x: number, y: number, z: number, faces: number, w: number, h: number): Spot => ({ at: [x, y, z], faces, most: [w, h] });
const spots: Record<string, Spot[]> = {
  research: [
    spot(-6.35, 2.07, -19.2, NORTH, 2.5, 2),
    spot(-3.75, 2.07, -19.2, NORTH, 1.4, 1.75),
    spot(-9, 2.12, -14, WEST, 2.7, 2.1),
    spot(-9, 2.12, -11.75, WEST, 1.4, 1.65),
    spot(-2.2, 2.12, -14, EAST, 2.7, 2.1),
    spot(-2.2, 2.12, -11.75, EAST, 1.4, 1.65),
    spot(-3.25, 2.12, -10.4, SOUTH, 1.45, 1.2),
  ],
  projects: [
    spot(5.6, 1.98, -19.2 + 0.24, NORTH, 3, 2),
    spot(9, 2.15, -13.9, EAST, 3.3, 2.1),
    spot(2.2, 2.15, -13.9, WEST, 3, 2.1),
  ],
  trophies: [
    spot(-2.24, UP + 2.05, -21, NORTH, 1.8, 1.8),
    spot(-3.4, UP + 2.0, -20.25, WEST, 1.05, 1.45),
    spot(3.4, UP + 2.0, -20.25, EAST, 1.2, 1.2),
  ],
  work: [
    spot(-10.2, UP + 1.8, -16.87, WEST, 0.95, 0.72),
    spot(-10.2, UP + 1.75, -20.95, WEST, 1.9, 0.95),
    spot(-9.1, UP + 2.02, -22.6, NORTH, 1.75, 1.7),
    spot(-7, UP + 2.02, -22.6, NORTH, 1.55, 1.7),
    spot(-5, UP + 2.02, -22.6, NORTH, 1.4, 1.7),
    spot(-3.8, UP + 2.02, -21.8, EAST, 1.1, 1.5),
    spot(-3.8, UP + 2.02, -20.42, EAST, 1.08, 1.5),
    spot(-9.3, UP + 2.02, -16.2, SOUTH, 1.4, 1.4),
  ],
  off: [
    spot(5, UP + 2.05, -22.6, NORTH, 1.5, 1.9),
    spot(7, UP + 2.05, -22.6, NORTH, 1.5, 1.9),
    spot(9, UP + 2.05, -22.6, NORTH, 1.5, 1.9),
    spot(3.8, UP + 2.05, -20.42, WEST, 1.06, 1.65),
    spot(3.8, UP + 2.05, -21.8, WEST, 1.1, 1.65),
    spot(4.75, UP + 2.05, -16.2, SOUTH, 1.2, 1.75),
  ],
  degrees: [
    spot(0, UP + 2.02, -27.4, NORTH, 1.35, 1.8),
    spot(-3.2, UP + 1.95, -23.5, WEST, 2.3, 1.35),
    spot(3.2, UP + 2.1, -23.3, EAST, 1.25, 1.95),
    spot(3.2, UP + 1.95, -25.6, EAST, 1.9, 0.5),
    spot(-2.28, UP + 2.02, -21.4, SOUTH, 1.1, 1.6),
  ],
};

/** The largest a work can be in its spot. */
const fit = (x: Exhibit, [w, h]: Spot['most']): [number, number] => {
  if (x.kind === 'plaque') return [w, h];
  const scale = Math.min(w / x.size[0], h / x.size[1]);
  return [x.size[0] * scale, x.size[1] * scale];
};

const turnTo = ([x, , z]: Point, [sx, , sz]: Point) => Math.atan2(sx - x, sz - z);

/* ── The ways between rooms, there and back ── */

type Link = { from: string; to: string; path: Point[]; out: number; there: number; back: number; home: number; early?: true };
const links: Link[] = [
  { from: 'front', to: 'hall', path: [[0, 0, 3], [0, 0, 0]], out: NORTH, there: NORTH, back: SOUTH, home: SOUTH },
  { from: 'hall', to: 'garden', path: [[0, 0, 0], [0, 0, 3.4]], out: SOUTH, there: EAST, back: deg(29), home: NORTH },
  { from: 'hall', to: 'research', path: [[-5.6, 0, -8.6], [-5.6, 0, -11]], out: deg(40), there: NORTH, back: SOUTH, home: NORTH },
  { from: 'hall', to: 'projects', path: [[5.6, 0, -8.6], [5.6, 0, -11]], out: deg(-40), there: NORTH, back: SOUTH, home: NORTH },
  { from: 'research', to: 'projects', path: [[-4, 0, -17.5], [4, 0, -17.5]], out: deg(-46), there: EAST, back: deg(46), home: WEST, early: true },
  { from: 'hall', to: 'trophies', path: [[0, 0, -6.95], [0, 2.1, -10.85], [0, 2.1, -12.15], [0, UP, -16.05]], out: NORTH, there: NORTH, back: SOUTH, home: SOUTH },
  { from: 'trophies', to: 'work', path: [[-1.2, UP, -18.6], [-3.6, UP, -18.6]], out: deg(63), there: WEST, back: EAST, home: EAST },
  { from: 'trophies', to: 'off', path: [[1.2, UP, -18.6], [3.6, UP, -18.6]], out: deg(-63), there: EAST, back: WEST, home: WEST },
  { from: 'trophies', to: 'degrees', path: [[0, UP, -20.2], [0, UP, -21.7]], out: NORTH, there: NORTH, back: SOUTH, home: SOUTH },
];

/* ── The stops ── */

type Base = Pick<Stop, 'id' | 'name' | 'short' | 'floor' | 'says' | 'at' | 'tall' | 'front'> & { pieces?: Piece[] };
const stands: Record<string, Pick<Stop, 'at' | 'tall' | 'front'>> = {
  research: { at: [-5.6, 0, -14.2], front: NORTH },
  projects: { at: [5.6, 0, -14.2], front: NORTH },
  trophies: { at: [0, UP, -16.9], front: NORTH },
  work: { at: [-6.6, UP, -18.6], front: WEST },
  off: { at: [6.6, UP, -18.6], front: EAST },
  degrees: { at: [0, UP, -23], front: NORTH },
};

const bases: Base[] = [
  { id: 'front', name: 'Front door', short: 'Front door', floor: 0, says: '', at: [0, 0, 12.5], tall: [0, 0, 17], front: NORTH },
  {
    id: 'hall',
    name: 'Hall',
    short: 'Hall',
    floor: 1,
    says: "I'm Asahi. My projects are on the right, research is on the left, and the guitar upstairs works. Where should we start?",
    at: [0, 0, -3.4],
    tall: [0, 0, -1],
    front: NORTH,
    pieces: [
      { id: 'striker', exhibit: striker, at: [3.1, 1.65, -9], faces: NORTH, size: [1.55, 2.1], name: 'the striker' },
      { id: 'case', exhibit: showcase, at: CASE, faces: deg(8), size: [0.62, 0.62], name: 'the locked case' },
      { id: 'farewell', exhibit: farewell, at: [4.5, 2.05, 0], faces: SOUTH, size: [2.8, 1.6], name: "Let's talk" },
    ],
  },
  ...rooms.map((r) => ({
    id: r.id,
    name: r.name,
    short: r.short,
    floor: r.floor,
    // At the top of the stairs a phone only shows the door ahead
    says: { trophies: `${r.intro} Work and campus is left, Off hours right. Behind the curtain: a surprise.`, projects: 'Real museums say do not touch. Here, you shall. All three of these are games.' }[r.id] ?? r.intro,
    ...stands[r.id],
    pieces: [
      ...r.exhibits.map((x, n) => {
        const { at, faces, most } = spots[r.id][n];
        return { id: `${r.id}-${n}`, exhibit: x, at, faces, size: fit(x, most), name: x.kind === 'plaque' && x.words ? x.words : x.title };
      }),
      ...(r.id === 'degrees'
        ? [
            { id: 'chess', exhibit: chess, at: TABLE.at, faces: NORTH, size: [1.16, 1.0] as [number, number], down: deg(54), name: 'the chess puzzles' },
            { id: 'cards', exhibit: cards, at: CARDS, faces: deg(34), size: [1.45, 1.05] as [number, number], name: 'the cards' },
          ]
        : []),
      ...(r.id === 'off' ? [{ id: 'guitar', exhibit: guitar, at: [10.4, UP + 1.25, -18.75] as Point, faces: EAST, size: [1.7, 1.3] as [number, number], name: 'the guitar' }] : []),
    ],
  })),
  {
    id: 'garden',
    name: 'Garden',
    short: 'Garden',
    floor: 1,
    says: "Three kicks. I'm the cardboard one.",
    at: [4.5, 0, 8],
    front: EAST,
  },
];

const ways = (id: string): Way[] =>
  links.flatMap((l): Way[] => {
    if (l.from === id) return [{ to: l.to, yaw: l.out, arrive: l.there, path: l.path, early: l.early }];
    // Nobody goes back to the street. The garden is the way out.
    if (l.to === id && l.from !== 'front') return [{ to: l.from, yaw: l.back, arrive: l.home, path: [...l.path].reverse(), early: l.early }];
    return [];
  });

export const stops: Record<string, Stop> = Object.fromEntries(
  bases.map((b): [string, Stop] => {
    const pieces = b.pieces ?? [];
    const views: View[] = [
      ...pieces.filter((p) => !p.exhibit.aside).map((p) => ({ yaw: turnTo(p.at, b.at), piece: p.id, name: p.name })),
      ...ways(b.id).map((way) => ({ yaw: way.yaw, way, name: bases.find((o) => o.id === way.to)!.name })),
    ];
    if (b.id === 'garden') views.push({ yaw: EAST, name: 'the goal' });
    return [b.id, { ...b, pieces, views: views.sort((x, y) => y.yaw - x.yaw) }];
  }),
);

/** Where you cross a room you are only passing through */
export const crossing: Record<string, Point> = { hall: [0, 0, -5], trophies: [0, UP, -18.6] };

/** Inside, in the order they are listed. */
export const indoors = ['hall', ...rooms.map((r) => r.id)];

export const pieceById = (id: string) => Object.values(stops).flatMap((s) => s.pieces).find((p) => p.id === id);

/** The corners to walk through from one stop to another, over as few rooms as it takes. */
export function route(from: string, to: string): { stops: string[]; ways: Way[] } {
  const seen = new Map<string, { stops: string[]; ways: Way[] }>([[from, { stops: [from], ways: [] }]]);
  for (const [id, sofar] of seen) {
    if (id === to) return sofar;
    for (const way of ways(id)) if (!seen.has(way.to)) seen.set(way.to, { stops: [...sofar.stops, way.to], ways: [...sofar.ways, way] });
  }
  return { stops: [from], ways: [] };
}
