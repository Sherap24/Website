/** Prints the floor plan as JSON, so bake.py builds exactly the rooms the site walks through. */
import { ROOM, stops } from '../../src/components/museum/plan';

console.log(
  JSON.stringify({
    ROOM,
    stops: stops.map((s) => ({
      name: s.name,
      ground: s.ground,
      pieces: s.pieces.map((p) => ({ id: p.id, at: p.at, faces: p.faces, size: p.size, kind: p.exhibit.kind, src: 'src' in p.exhibit ? p.exhibit.src : '' })),
    })),
  }),
);
