'use client';

import { useRef, useState } from 'react';
import { JUTSUNAMI_ONLINE } from '@/content/projects';
import { FIXTURES, MOVES, choices, wentTo, type Calls, type GameState, type Hoops, type Jutsu, type Play } from './games';

type Act = (what: string, n?: number) => void;

/** Buttons for the game on the wall, so it can be played without touching the picture */
export function Demo({ play, state, act, retry }: { play: Play; state?: GameState | null; act: Act; retry: () => void }) {
  if (state === null)
    return (
      <p className="demo" role="status">
        The game didn&apos;t load.{' '}
        <button type="button" className="text-button ui" onClick={retry}>
          Try again
        </button>
      </p>
    );
  if (!state)
    return (
      <p className="demo" role="status">
        Setting up the game…
      </p>
    );
  if (play === 'hoops') return <Shoot state={state as Hoops} act={act} />;
  if (play === 'match') return <Call state={state as Calls} act={act} />;
  return <Cast state={state as Jutsu} act={act} />;
}

function Shoot({ state, act }: { state: Hoops; act: Act }) {
  const [power, setPower] = useState(40);
  const [film, setFilm] = useState(false);
  const { taken, made, call, flying } = state;
  return (
    <div className="demo">
      <p aria-live="polite">
        {call === 'unsure'
          ? "Too close to call. Airball says so instead of guessing, and lets you settle it."
          : call === 'in'
            ? 'Nothing but net.'
            : call === 'missed'
              ? 'Short, long or unlucky. It still goes in the log.'
              : 'Play a simulated shot: pull the ball back on the picture and let go, or set the power here.'}
      </p>
      {call === 'unsure' ? (
        <p className="demo-row">
          <button type="button" className="btn btn-small" onClick={() => act('in')}>
            It went in
          </button>
          <button type="button" className="btn btn-small" onClick={() => act('missed')}>
            It missed
          </button>
        </p>
      ) : (
        <p className="demo-row">
          <label className="ui" htmlFor="power">
            Power
          </label>
          <input id="power" type="range" min={0} max={100} value={power} onChange={(e) => setPower(Number(e.target.value))} />
          <button type="button" className="btn btn-small" aria-disabled={flying || undefined} onClick={() => act('shoot', power)}>
            Shoot
          </button>
        </p>
      )}
      {taken > 0 && (
        <p className="ui demo-score">
          {made} of {taken} made
        </p>
      )}
      {film ? (
        <video className="demo-film" src="/projects/basketball-all-net-ai/airball-demo.mp4" controls autoPlay muted playsInline aria-label="Airball judging a real shooting session" />
      ) : (
        <button type="button" className="text-button ui" onClick={() => setFilm(true)}>
          Watch Airball judge a real session
        </button>
      )}
    </div>
  );
}

function Call({ state, act }: { state: Calls; act: Act }) {
  const { at, you, model, picked, over } = state;
  const f = FIXTURES[at];
  const row = useRef<HTMLParagraphElement>(null);
  return (
    <div className="demo">
      {over ? (
        <p aria-live="polite">
          {you > model ? `You win, ${you} to ${model}. The model would like a rematch.` : you === model ? `A draw, ${you} each. Football.` : `The model wins, ${model} to ${you}. It had no favourite team.`}
        </p>
      ) : (
        <p aria-live="polite">
          {picked === null
            ? `${f.home} against ${f.away}, ${f.date}. Who won?`
            : `${f.home} ${f.score[0]}, ${f.away} ${f.score[1]}. ${picked === wentTo(f) ? 'You had it.' : 'Not this time.'} The model gave it ${f.odds[wentTo(f)]}%.`}
        </p>
      )}
      <p className="demo-row" ref={row}>
        {picked === null && !over ? (
          choices(f).map((c, i) => (
            <button key={c} type="button" className="btn btn-small" onClick={() => act('pick', i)}>
              {c}
            </button>
          ))
        ) : (
          <button type="button" className="btn btn-small" onClick={() => act('next')}>
            {over ? 'Play again' : at + 1 < FIXTURES.length ? 'Next match' : 'Full time'}
          </button>
        )}
      </p>
      <p className="ui demo-score">
        You {you}, model {model}
      </p>
      <p className="ui demo-note">Real matches. The forecasts were worked out afterwards, using only what was known a day before kick-off.</p>
    </div>
  );
}

function Cast({ state, act }: { state: Jutsu; act: Act }) {
  const { cast } = state;
  return (
    <div className="demo">
      <p aria-live="polite">{cast.length === MOVES.length ? 'All six. Jutsunami Online is a duel with its own hand signs, and it reads those from your webcam.' : 'Pick a move. The real one reads your hands. This one takes your word for it.'}</p>
      <ul className="demo-moves">
        {MOVES.map((m, i) => (
          <li key={m}>
            <button type="button" className="ui" data-done={cast.includes(m) || undefined} onClick={() => act('cast', i)}>
              {m}
            </button>
          </li>
        ))}
      </ul>
      <p className="ui demo-score">
        {cast.length} of {MOVES.length} cast
      </p>
      <a href={JUTSUNAMI_ONLINE} className="text-button ui">
        Play it for real, with your webcam
      </a>
    </div>
  );
}
