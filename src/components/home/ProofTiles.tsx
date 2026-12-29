import Image from 'next/image';
import Link from 'next/link';
import { JUTSUNAMI_DEMO, JUTSUNAMI_ONLINE } from '@/content/projects';
import { stats } from '@/content/stats';

const { mcp } = stats.notadegen;
const { shots } = stats.basketball;

/** The three strongest things to look at, each in its project's colours. */
export function ProofTiles() {
  return (
    <section aria-label="Start here" className="grid lg:grid-cols-12">
      <article className="on-plum flex flex-col lg:col-span-7 lg:row-span-2" aria-labelledby="tile-jutsunami">
        <a href={JUTSUNAMI_DEMO} tabIndex={-1} aria-hidden className="relative block aspect-video overflow-hidden">
          <Image
            src="/projects/jutsunami/online.webp"
            alt=""
            fill
            sizes="(max-width: 1023px) 100vw, 58vw"
            className="object-cover"
          />
        </a>
        <div className="tile grow">
          <h2 id="tile-jutsunami" className="wide text-[clamp(2.1rem,4.4vw,4rem)]">
            Jutsunami Online
          </h2>
          <p className="lead mt-4 max-w-[40ch]">
            A live multiplayer game that reads hand signs from your webcam, in the browser. Duel a friend or a bot.
          </p>
          <p className="mt-3 max-w-[52ch]">Free, with no account. The demo doesn&apos;t need a camera.</p>
          <p className="links ui mt-3">
            <a href={JUTSUNAMI_DEMO}>Watch the demo</a>
            <a href={JUTSUNAMI_ONLINE}>Play Jutsunami Online</a>
            <Link href="/projects/jutsunami">How the original works</Link>
          </p>
        </div>
      </article>

      <article className="on-pine tile lg:col-span-5" aria-labelledby="tile-notadegen">
        <h2 id="tile-notadegen" className="wide text-[clamp(2.1rem,3.6vw,3.25rem)]">
          NotADegen
        </h2>
        <p className="lead mt-4">
          Football forecasts you can question through Claude. Its MCP server got {mcp.right} of {mcp.questions} test
          questions right in one run, including {mcp.refused} it had to refuse.
        </p>
        <p className="links ui mt-3">
          <a href="#agents">See it answer</a>
          <a href="/notadegen/live">Live forecasts</a>
        </p>
      </article>

      <article className="on-navy tile lg:col-span-5" aria-labelledby="tile-airball">
        <h2 id="tile-airball" className="wide text-[clamp(2.1rem,3.6vw,3.25rem)]">
          Airball
        </h2>
        <p className="lead mt-4">
          Turns a phone video into a shot log. It found {shots.found} of {shots.total} real shots in the clips it was
          developed on, with no false alarms.
        </p>
        <p className="links ui mt-3">
          <Link href="/projects/basketball-all-net-ai">Airball case study</Link>
        </p>
      </article>
    </section>
  );
}
