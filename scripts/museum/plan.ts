/** Prints the floor plan as JSON, so bake.py builds exactly the rooms the site walks through. */
import { GOAL, UP, areas, lanterns, oak, stops } from '../../src/components/museum/plan';

console.log(
  JSON.stringify({
    UP,
    GOAL,
    areas,
    lanterns,
    oak,
    stops: Object.fromEntries(
      Object.values(stops).map((s) => [
        s.id,
        {
          name: s.name,
          at: s.at,
          pieces: s.pieces.map((p) => ({ id: p.id, at: p.at, faces: p.faces, size: p.size, kind: p.exhibit.kind, src: 'src' in p.exhibit ? p.exhibit.src : '' })),
        },
      ]),
    ),
  }),
);
