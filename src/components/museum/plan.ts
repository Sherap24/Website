import { rooms, type Exhibit } from '@/content/gallery';
import { siteData } from '@/content/siteData';

/**
 * The floor plan. Rooms stand in a row, joined by doorways on the centre line, so the way on is always
 * straight ahead. Units are metres. You enter looking down -z, and a yaw above zero turns left.
 */
export const ROOM = { width: 12, depth: 11, height: 4.8, door: 3, spring: 2.2 };
export const EYE = 1.65;

export type Piece = {
  id: string;
  exhibit: Exhibit;
  /** Centre of the work on its wall, and the way it faces */
  at: [x: number, y: number, z: number];
  faces: number;
  size: [width: number, height: number];
};

export type Stop = {
  id: string;
  name: string;
  /** What the guide says when you walk in */
  says: string;
  /** Where you stand */
  at: [x: number, z: number];
  ground: 'white' | 'pink' | 'pine';
  pieces: Piece[];
  /** What you can turn to face, from left to right starting behind you */
  views: { yaw: number; piece?: string; way?: 'on' | 'back'; name: string }[];
};

const { about, footer } = siteData;

const lobbyPieces: Exhibit[] = [
  {
    kind: 'picture',
    hang: 'small',
    src: '/asahi-striker.webp',
    alt: 'Asahi in a red training top, about to strike a football',
    size: [789, 1067],
    title: 'Off the clock',
    text: about.bio[about.bio.length - 1],
    href: '/about',
  },
];

const farewell: Exhibit = {
  kind: 'plaque',
  words: "Let's talk",
  title: 'The way out',
  text: `${footer.line} ${siteData.contact.responseNote}`,
  href: '/contact',
};

/** The largest a work can be in its spot. */
const fit = (x: Exhibit, w: number, h: number): [number, number] => {
  if (x.kind === 'plaque') return [w, Math.min(h, 1.7)];
  const scale = Math.min(w / x.size[0], h / x.size[1]) * (x.hang === 'small' ? 0.85 : 1);
  return [x.size[0] * scale, x.size[1] * scale];
};

const turnTo = ([x, , z]: Piece['at'], [sx, sz]: Stop['at']) => Math.atan2(sx - x, sz - z);

function stop(index: number, id: string, name: string, says: string, ground: Stop['ground'], pieces: Piece[], next?: string, before?: string): Stop {
  const at: Stop['at'] = [0, -index * ROOM.depth - 4.6];
  const views: Stop['views'] = pieces.map((p) => ({ yaw: turnTo(p.at, at), piece: p.id, name: p.exhibit.title }));
  if (next) views.push({ yaw: 0, way: 'on', name: next });
  views.push({ yaw: Math.PI, way: 'back', name: before ?? 'The entrance' });
  views.sort((a, b) => b.yaw - a.yaw);
  return { id, name, says, at, ground, pieces, views };
}

const far = (index: number) => -(index + 1) * ROOM.depth + 0.2;

const lobby = stop(
  0,
  'lobby',
  'Lobby',
  "Welcome in. I'm Asahi, and I'll be your guide. Walk with the arrows, or ask me something first.",
  'white',
  [{ id: 'striker', exhibit: lobbyPieces[0], at: [3.3, 1.65, far(0) + 1.6], faces: 0, size: [1.55, 2.1] }],
  rooms[0].name,
);

const halls = rooms.map((r, i) => {
  const index = i + 1;
  const last = i === rooms.length - 1;
  // Two works flank the way on, a third hangs on the right-hand wall. The left wall carries the room's name.
  const spots: { at: Piece['at']; faces: number }[] = [
    { at: [-3.75, 2.05, far(index)], faces: 0 },
    { at: [3.75, 2.05, far(index)], faces: 0 },
    { at: [ROOM.width / 2 - 0.05, 2.05, -index * ROOM.depth - 5.5], faces: -Math.PI / 2 },
  ];
  const pieces = r.exhibits.map((x, n) => ({
    id: `${r.id}-${n}`,
    exhibit: x,
    ...spots[n],
    size: fit(x, n === 2 ? 4.4 : 3.5, 2.4),
  }));
  if (last) pieces.push({ id: 'farewell', exhibit: farewell, at: [0, 2.05, far(index)], faces: 0, size: [3, 1.7] });
  return stop(index, r.id, r.name, r.intro, r.ground, pieces, rooms[i + 1]?.name, i ? rooms[i - 1].name : 'Lobby');
});

/** Inside, in walking order. The street outside is stop -1. */
export const stops: Stop[] = [lobby, ...halls];

export const pieceById = (id: string) => stops.flatMap((s) => s.pieces).find((p) => p.id === id);
