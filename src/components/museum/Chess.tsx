'use client';

import { useRef } from 'react';
import type { Chess as Board, Match } from './chess';
import { PUZZLES } from './puzzles';

/** The words and the buttons beside the magician's chessboard. The board itself is in chess.ts. */
export function Chess({ match, solved, board }: { match: Match; solved: string[]; board: () => Board | undefined }) {
  const box = useRef<HTMLInputElement>(null);
  const { puzzle, step, says, busy } = match;
  const all = solved.length === PUZZLES.length;
  const next = (puzzle + 1) % PUZZLES.length;
  return (
    <div className="chess">
      <ul className="chess-tabs ui" aria-label="Puzzles">
        {PUZZLES.map((p, i) => (
          <li key={p.id}>
            <button type="button" aria-pressed={i === puzzle} onClick={() => board()?.setUp(i)}>
              {i + 1}
              {solved.includes(p.id) && (
                <>
                  <span aria-hidden> ♛</span>
                  <span className="sr-only">, solved</span>
                </>
              )}
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3">
        <b>{PUZZLES[puzzle].name}.</b> {PUZZLES[puzzle].hint}
      </p>
      <p className="chess-says" aria-live="polite">
        {says}
      </p>
      {step < 2 ? (
        <form
          className="chess-move"
          onSubmit={(e) => {
            e.preventDefault();
            if (box.current?.value && board()?.type(box.current.value)) box.current.value = '';
          }}
        >
          <label htmlFor="chess-move" className="ui">
            Touch a piece and a square, or type a move
          </label>
          <input ref={box} id="chess-move" type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} maxLength={8} placeholder="Qe8" />
          <button type="submit" className="btn btn-small" aria-disabled={busy || undefined}>
            Move
          </button>
          <button type="button" className="text-button ui" onClick={() => !busy && board()?.show()}>
            Show me
          </button>
        </form>
      ) : (
        <>
          {all && <p className="mt-3">All three. The queen by the wall has turned to gold for you.</p>}
          <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
            <button type="button" className="btn btn-small" onClick={() => board()?.setUp(next)}>
              {all ? 'Play them again' : 'Next puzzle'}
            </button>
          </p>
        </>
      )}
      <ul className="sr-only" aria-label="The position">
        <li>White: {PUZZLES[puzzle].men.split(' ').filter((m) => m[0] !== m[0].toLowerCase()).map((m) => m[0] + m.slice(1)).join(', ')}</li>
        <li>Black: {PUZZLES[puzzle].men.split(' ').filter((m) => m[0] === m[0].toLowerCase()).map((m) => m[0].toUpperCase() + m.slice(1)).join(', ')}</li>
      </ul>
    </div>
  );
}
