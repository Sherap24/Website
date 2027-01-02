import Link from 'next/link';
import { GrowingPicture } from '@/components/work/GrowingPicture';
import { Playbook, type Play } from '@/components/site/Playbook';
import { ClonePicture } from '@/components/work/ClonePicture';
import { MatchPicture } from '@/components/work/MatchPicture';
import { ShotPicture } from '@/components/work/ShotPicture';
import { getProject, JUTSUNAMI_DEMO, JUTSUNAMI_ONLINE, JUTSUNAMI_ONLINE_CODE, MCP_QUESTIONS } from '@/content/projects';
import { stats } from '@/content/stats';

const { mcp } = stats.notadegen;
const { shots, makes, misses } = stats.basketball;
const { matchesAtOnce } = stats.jutsunami.online;
const stack = (slug: string) => getProject(slug)?.stack;
const called = makes.correct + misses.correct;

/** A project's picture, sitting on its own play. */
function OnPlay({
  play,
  href,
  label,
  shape = 'aspect-video',
  children,
}: {
  play: Play;
  href: string;
  label: string;
  shape?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`on-play on-play-${play}`}>
      <Playbook play={play} />
      {/* The text beside it has the same link, so the keyboard skips this one */}
      <Link href={href} aria-label={label} tabIndex={-1} className={`picture relative block ${shape}`}>
        {children}
      </Link>
    </div>
  );
}

/** The three projects, strongest evidence first. */
export function Work() {
  return (
    <section id="work" className="on-white band overflow-x-clip" aria-labelledby="work-title">
      <div className="wrap">
        <h2 id="work-title" className="wide size-section">
          Three things I built
        </h2>

        <article className="mt-10 grid items-center gap-x-6 gap-y-8 md:mt-14 lg:grid-cols-12" aria-labelledby="work-notadegen">
          <div className="lg:col-span-7 lg:order-2 lg:pl-10">
            <GrowingPicture path="/projects/notadegen">
              <div>
                <OnPlay play="pitch" href="/projects/notadegen" label="NotADegen case study" shape="aspect-[1590/766]">
                  <MatchPicture
                    poster="/projects/notadegen/keeper.jpg"
                    sizes="(max-width: 1023px) 100vw, 55vw"
                    eager={false}
                  />
                </OnPlay>
              </div>
            </GrowingPicture>
          </div>
          <div className="lg:col-span-5">
            <h3 id="work-notadegen" className="wide size-project">
              NotADegen
            </h3>
            <p className="lead mt-4">
              Soccer forecasts Claude can look up and cite. In one run on {mcp.questions} questions I wrote for it, Claude used my
              read-only MCP server to answer {mcp.answered} correctly, and rightly refused the other {mcp.refused}.
            </p>
            <p className="ui mt-4 max-w-[46ch]">{stack('notadegen')}</p>
            <p className="links ui mt-3">
              <Link href="/projects/notadegen#ask-claude">See it answer</Link>
              <a href={MCP_QUESTIONS}>The {mcp.questions} questions</a>
              <Link href="/projects/notadegen">Case study</Link>
              <a href="/notadegen/live">Live forecasts</a>
            </p>
          </div>
        </article>

        <div className="mt-16 grid gap-x-16 gap-y-14 md:mt-24 md:grid-cols-2">
          <article aria-labelledby="work-jutsunami">
            <OnPlay play="swirl" href="/projects/jutsunami" label="Jutsunami case study">
              <ClonePicture
                game
                poster="/projects/jutsunami/online.webp"
                sizes="(max-width: 767px) 100vw, 45vw"
                eager={false}
              />
            </OnPlay>
            <h3 id="work-jutsunami" className="wide size-project mt-8">
              Jutsunami Online
            </h3>
            <p className="mt-4 max-w-[46ch]">
              A live two-player game that reads hand signs from your webcam. In a local test, {matchesAtOnce} matches ran
              at once and all finished. The demo doesn&apos;t need a camera.
            </p>
            <p className="ui mt-4 max-w-[46ch]">{stack('jutsunami')}</p>
            <p className="links ui mt-3">
              <a href={JUTSUNAMI_DEMO}>Watch the demo</a>
              <a href={JUTSUNAMI_ONLINE}>Play it</a>
              <Link href="/projects/jutsunami">Case study</Link>
              <a href={JUTSUNAMI_ONLINE_CODE}>Code for the online game</a>
            </p>
          </article>
          <article aria-labelledby="work-airball">
            <GrowingPicture path="/projects/basketball-all-net-ai">
              <div>
                <OnPlay play="court" href="/projects/basketball-all-net-ai" label="Airball case study">
                  <ShotPicture
                    poster="/projects/basketball-all-net-ai/rooftop.jpg"
                    sizes="(max-width: 767px) 100vw, 45vw"
                    eager={false}
                  />
                </OnPlay>
              </div>
            </GrowingPicture>
            <h3 id="work-airball" className="wide size-project mt-8">
              Airball
            </h3>
            <p className="mt-4 max-w-[46ch]">
              Turns a phone video into a shot log you can correct. On the clips it was developed on, it found all{' '}
              {shots.found} shots, called {called} correctly and marked {shots.found - called} uncertain.
            </p>
            <p className="ui mt-4 max-w-[46ch]">{stack('basketball-all-net-ai')}</p>
            <p className="links ui mt-3">
              <Link href="/projects/basketball-all-net-ai">Case study</Link>
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
