/** What travels between two players and the match server. Two phones, one small server, and very little in between. */
function Player({ name, you }: { name: string; you?: boolean }) {
  return (
    <div className="duel-player">
      <svg viewBox="0 0 120 84" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" aria-hidden>
        <rect x="14" y="4" width="92" height="60" rx="7" />
        <path d="M4 78h112" />
        {/* An open palm, or a fist */}
        {you ? (
          <path d="M48 42V24m8 16V18m8 22V17m8 25V23M48 40c0 12 5 17 12 17s12-5 12-15M48 44l-7-7" />
        ) : (
          <path d="M45 33c0-5 30-5 30 0v12c0 7-5 12-15 12s-15-5-15-12zM52 30v10m8-10v10m8-10v10" />
        )}
      </svg>
      <h3 className="text-2xl leading-tight">{name}</h3>
      <p>Hands are read here, on the device. The picture stays.</p>
    </div>
  );
}

const Signs = () => (
  <div className="duel-line">
    <span className="ui">signs up, score down</span>
  </div>
);

export function DuelMap() {
  return (
    <section aria-labelledby="duel-map" className="panel on-pine">
      <h2 id="duel-map" className="wide size-project">
        One duel, one small server
      </h2>
      <div className="duel-map mt-10 md:mt-14">
        <Player name="You" you />
        <Signs />
        <div className="duel-room">
          <h3 className="text-2xl leading-tight">The room</h3>
          <p>Whose turn, who finished first, how much it hurts. A browser can&apos;t name itself the winner.</p>
        </div>
        <Signs />
        <Player name="Your friend" />
        <p className="duel-video ui">Silent live video goes straight between you, if you both want it</p>
      </div>
      <dl className="duel-drop mt-10 grid gap-x-6 gap-y-6 md:mt-14 md:grid-cols-3">
        <div>
          <dt className="ui !text-xl !font-bold">Connection drops</dt>
          <dd className="mt-1">The room keeps your seat for 45 seconds. Your combo restarts, but hits that landed stay landed.</dd>
        </div>
        <div>
          <dt className="ui !text-xl !font-bold">300 duels at once</dt>
          <dd className="mt-1">In a local test, every one finished. That ran on one computer, so it says nothing about network delay.</dd>
        </div>
        <div>
          <dt className="ui !text-xl !font-bold">The free day runs out</dt>
          <dd className="mt-1">By my count that takes about 4,000 matches. Then duels pause until the limit resets, and the bot takes over.</dd>
        </div>
      </dl>
    </section>
  );
}
