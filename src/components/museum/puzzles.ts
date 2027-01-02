/**
 * Three chess puzzles with one idea: White gives the queen away and mates on the next move. Each first move is the
 * only one that mates in two, and Black has one legal answer to it (checked with python-chess). `men` are the pieces
 * as in FEN, capitals for White, with their squares. `legal` lists every move White may make at each turn.
 */
export type Puzzle = { id: string; name: string; hint: string; men: string; line: string[]; says: string[]; legal: [string, string] };

export const PUZZLES: Puzzle[] = [
  {
    id: 'back',
    name: 'The back door',
    hint: 'The king has no window to climb out of.',
    men: 'kg8 rc8 ph7 pg7 pf7 Qe3 Ph2 Pg2 Pf2 Kg1 Re1',
    line: ['e3e8', 'c8e8', 'e1e8'],
    says: ['Qe8+', 'Rxe8', 'Rxe8#'],
    legal: [
      'Qe8:e3e8 Qe7:e3e7 Qa7:e3a7 Qh6:e3h6 Qe6:e3e6 Qb6:e3b6 Qg5:e3g5 Qe5:e3e5 Qc5:e3c5 Qf4:e3f4 Qe4:e3e4 Qd4:e3d4 Qh3:e3h3 Qg3:e3g3 Qf3:e3f3 Qd3:e3d3 Qc3:e3c3 Qb3:e3b3 Qa3:e3a3 Qe2:e3e2 Qd2:e3d2 Qc1:e3c1 Kh1:g1h1 Kf1:g1f1 Re2:e1e2 Rf1:e1f1 Rd1:e1d1 Rc1:e1c1 Rb1:e1b1 Ra1:e1a1 h3:h2h3 g3:g2g3 f3:f2f3 h4:h2h4 g4:g2g4 f4:f2f4',
      'Kh1:g1h1 Kf1:g1f1 Rxe8:e1e8 Re7:e1e7 Re6:e1e6 Re5:e1e5 Re4:e1e4 Re3:e1e3 Re2:e1e2 Rf1:e1f1 Rd1:e1d1 Rc1:e1c1 Rb1:e1b1 Ra1:e1a1 h3:h2h3 g3:g2g3 f3:f2f3 h4:h2h4 g4:g2g4 f4:f2f4',
    ],
  },
  {
    id: 'smother',
    name: 'The crowded corner',
    hint: "The king's own pieces are standing very close.",
    men: 'kh8 rf8 ph7 pg7 Nh6 Qc4 Ph2 Pg2 Pf2 Kg1',
    line: ['c4g8', 'f8g8', 'h6f7'],
    says: ['Qg8+', 'Rxg8', 'Nf7#'],
    legal: [
      'Ng8:h6g8 Nf7:h6f7 Nf5:h6f5 Ng4:h6g4 Qg8:c4g8 Qc8:c4c8 Qf7:c4f7 Qc7:c4c7 Qe6:c4e6 Qc6:c4c6 Qa6:c4a6 Qd5:c4d5 Qc5:c4c5 Qb5:c4b5 Qh4:c4h4 Qg4:c4g4 Qf4:c4f4 Qe4:c4e4 Qd4:c4d4 Qb4:c4b4 Qa4:c4a4 Qd3:c4d3 Qc3:c4c3 Qb3:c4b3 Qe2:c4e2 Qc2:c4c2 Qa2:c4a2 Qf1:c4f1 Qc1:c4c1 Kh1:g1h1 Kf1:g1f1 h3:h2h3 g3:g2g3 f3:f2f3 h4:h2h4 g4:g2g4 f4:f2f4',
      'Nxg8:h6g8 Nf7:h6f7 Nf5:h6f5 Ng4:h6g4 Kh1:g1h1 Kf1:g1f1 h3:h2h3 g3:g2g3 f3:f2f3 h4:h2h4 g4:g2g4 f4:f2f4',
    ],
  },
  {
    id: 'opera',
    name: 'A night at the opera',
    hint: 'How Paul Morphy finished a game in a Paris opera box in 1858. The knight must be made to move.',
    men: 'rh8 bf8 ke8 ph7 pg7 pf7 nd7 pa7 qe6 Bg5 pe5 Pe4 Qb3 Ph2 Pg2 Pf2 Pc2 Pb2 Pa2 Rd1 Kc1',
    line: ['b3b8', 'd7b8', 'd1d8'],
    says: ['Qb8+', 'Nxb8', 'Rd8#'],
    legal: [
      'Bd8:g5d8 Be7:g5e7 Bh6:g5h6 Bf6:g5f6 Bh4:g5h4 Bf4:g5f4 Be3:g5e3 Bd2:g5d2 Qb8:b3b8 Qb7:b3b7 Qxe6:b3e6 Qb6:b3b6 Qd5:b3d5 Qb5:b3b5 Qc4:b3c4 Qb4:b3b4 Qa4:b3a4 Qh3:b3h3 Qg3:b3g3 Qf3:b3f3 Qe3:b3e3 Qd3:b3d3 Qc3:b3c3 Qa3:b3a3 Rxd7:d1d7 Rd6:d1d6 Rd5:d1d5 Rd4:d1d4 Rd3:d1d3 Rd2:d1d2 Rh1:d1h1 Rg1:d1g1 Rf1:d1f1 Re1:d1e1 Kd2:c1d2 Kb1:c1b1 h3:h2h3 g3:g2g3 f3:f2f3 c3:c2c3 a3:a2a3 h4:h2h4 g4:g2g4 f4:f2f4 c4:c2c4 a4:a2a4',
      'Bd8:g5d8 Be7:g5e7 Bh6:g5h6 Bf6:g5f6 Bh4:g5h4 Bf4:g5f4 Be3:g5e3 Bd2:g5d2 Rd8:d1d8 Rd7:d1d7 Rd6:d1d6 Rd5:d1d5 Rd4:d1d4 Rd3:d1d3 Rd2:d1d2 Rh1:d1h1 Rg1:d1g1 Rf1:d1f1 Re1:d1e1 Kd2:c1d2 Kb1:c1b1 h3:h2h3 g3:g2g3 f3:f2f3 c3:c2c3 b3:b2b3 a3:a2a3 h4:h2h4 g4:g2g4 f4:f2f4 c4:c2c4 b4:b2b4 a4:a2a4',
    ],
  },
];
