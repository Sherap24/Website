const ITEMS = [
  'Construction vision: 0.940 held-out test accuracy, 0.20 on smartphone video',
  'NotADegen: 524 fixtures tracked, 0 bets placed',
  'Jutsunami: 6 jutsus, ~6 FPS on a laptop CPU, landmark-only evaluation capture',
  'All Net AI: 7 attempts, 6 estimated makes, 1 honest "uncertain"',
  '2× National IPDA Debate Champion',
  'World Cup predictor: 2nd place, two years running',
  '3 research posters: particle physics, sleep EEG, construction video',
  'Datathon runner-up: $1M+ resource-allocation problem',
];

export function LiveTicker() {
  const row = ITEMS.map((t) => (
    <li key={t} className="flex items-center gap-4 whitespace-nowrap px-6">
      <span aria-hidden className="h-2 w-2 rotate-45 bg-ink" />
      {t}
    </li>
  ));
  return (
    <div className="ticker relative overflow-hidden border-y-2 border-ink bg-chakra py-2.5 text-base font-semibold text-ink">
      <p className="sr-only">Highlights</p>
      <div className="flex">
        <span className="relative z-10 flex shrink-0 items-center gap-2 bg-ink px-4 font-display text-lg text-chakra">
          <span aria-hidden className="h-2 w-2 animate-pulse rounded-full bg-chakra" />
          LIVE
        </span>
        <div className="overflow-hidden">
          <ul className="ticker-track" aria-label="Highlights">
            {row}
            {ITEMS.map((t) => (
              <li key={`${t}-dup`} aria-hidden className="flex items-center gap-4 whitespace-nowrap px-6">
                <span className="h-2 w-2 rotate-45 bg-ink" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
