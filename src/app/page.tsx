import Image from 'next/image';
import Link from 'next/link';
import { SiteNav } from '@/components/site/Shell';
import { Footer } from '@/components/site/Footer';
import { ForecastGame } from '@/components/home/ForecastGame';
import { Clip } from '@/components/work/Clip';
import { ShotLog } from '@/components/work/ShotLog';
import { SignStrip } from '@/components/work/SignStrip';
import { TransferGap } from '@/components/work/TransferGap';
import { getProject } from '@/content/projects';
import { getResearch } from '@/content/research';
import { siteData } from '@/content/siteData';

const { personal } = siteData;

function WorkLinks({ slug }: { slug: string }) {
  const p = getProject(slug)!;
  return (
    <p className="links ui mt-3">
      <Link href={`/projects/${slug}`}>{p.title} case study</Link>
      {p.repo && <a href={p.repo}>Code</a>}
    </p>
  );
}

export default function HomePage() {
  const basketball = getProject('basketball-all-net-ai')!;
  const jutsunami = getProject('jutsunami')!;
  const construction = getResearch('construction-worker-activity')!;
  const others = [getResearch('adhd-sleep-biosignals')!, getResearch('x17-boson')!];

  return (
    <>
      <main id="main-content" tabIndex={-1} className="focus:outline-none">
        <section className="cover" aria-labelledby="name">
          <div className="cover-inner">
            <SiteNav current="/" />
            <h1 id="name" className="cover-name">
              Asahi<span className="sr-only"> Lama Sherpa</span>
            </h1>
            <div className="cover-text">
              <p className="ui !text-[clamp(1.125rem,1.7vw,1.5rem)] !font-bold !leading-[1.2]">{personal.fact}</p>
              <p className="lead mt-3">{personal.tagline}</p>
            </div>
            <div className="cover-ground">
              <p className="cover-links links ui">
                <a href="#work">See the work</a>
                <a href={personal.resumePath}>Résumé</a>
                <a href={`mailto:${personal.email}`}>Email</a>
              </p>
            </div>
            <Image
              src="/asahi-strike.webp"
              alt="Asahi in a red training top, about to strike a football"
              width={747}
              height={1074}
              preload
              unoptimized
              className="cover-figure"
            />
          </div>
        </section>

        <section id="work" className="on-pine band" aria-labelledby="notadegen">
          <div className="wrap">
            <div className="mb-14 grid gap-x-6 gap-y-5 border-b border-pink/40 pb-12 md:mb-16 md:grid-cols-12">
              <h2 id="notadegen" className="wide size-section md:col-span-7">
                NotADegen
              </h2>
              <div className="md:col-span-5 md:col-start-8">
                <p className="lead">
                  My football forecaster writes its numbers down before kickoff and gets scored after the match.
                  Here is one it got badly wrong.
                </p>
                <WorkLinks slug="notadegen" />
              </div>
            </div>
            <ForecastGame />
          </div>
        </section>

        <section className="on-maple band overflow-hidden" aria-labelledby="basketball">
          <div className="wrap">
            <div className="grid gap-x-6 gap-y-8 lg:grid-cols-12">
              <div className="lg:col-span-5 lg:pr-8">
                <h2 id="basketball" className="wide size-section !text-[clamp(2.3rem,4.6vw,4.2rem)]">
                  Basketball All Net AI
                </h2>
                <p className="statement mt-8">It finds the ball. It can&apos;t count a make yet.</p>
                <p className="mt-5 max-w-[46ch]">
                  Film a shooting session on your phone and get every shot back to review. The trained detector found
                  55 of 59 balls near the rim, up from 41 before training. It still called none of 8 makes
                  &ldquo;made&rdquo;.
                </p>
                <WorkLinks slug="basketball-all-net-ai" />
              </div>
              <figure className="lg:col-span-7 lg:mr-[calc(-2rem-max(0px,(100vw-90rem)/2))]">
                <Clip
                  src={basketball.video!}
                  poster={basketball.image}
                  label="Basketball All Net AI demo, earlier version"
                  className="aspect-[848/478]"
                />
                <figcaption className="caption mt-3 max-w-[60ch] lg:pr-8">{basketball.mediaCaption}</figcaption>
              </figure>
            </div>
            <div className="mt-14 md:mt-20">
              <ShotLog />
            </div>
          </div>
        </section>

        <section className="on-ice band" aria-labelledby="jutsunami">
          <div className="wrap">
            <h2 id="jutsunami" className="wide text-[clamp(2.9rem,14.1vw,13.2rem)] !leading-[0.8] !tracking-[-0.055em]">
              Jutsunami
            </h2>
            <div className="mt-10 grid gap-x-6 gap-y-8 md:mt-14 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Clip
                  src={jutsunami.video!}
                  poster={jutsunami.image}
                  label="Jutsunami demo: six anime moves recognized from a webcam"
                  className="aspect-[4/3]"
                />
              </div>
              <div className="lg:col-span-5 lg:pl-8">
                <p className="statement">Make a hand sign at your webcam. The jutsu fires.</p>
                <p className="mt-5 max-w-[46ch]">
                  It knows six moves and does nothing when it is unsure. It runs at about 6 frames per second on my
                  laptop, with the shadow clones on. I haven&apos;t measured its accuracy on real people yet.
                </p>
                <WorkLinks slug="jutsunami" />
              </div>
            </div>
            <div className="mt-10 md:mt-14">
              <SignStrip />
            </div>
          </div>
        </section>

        <section className="band" aria-labelledby="research">
          <div className="wrap">
            <div className="mb-12 grid gap-x-6 gap-y-4 md:mb-16 md:grid-cols-12">
              <h2 id="research" className="wide size-section md:col-span-7">
                Research
              </h2>
              <p className="lead md:col-span-5 md:col-start-8">
                Three undergraduate posters. This one asks whether a camera can recognize what a construction worker is
                doing.
              </p>
            </div>
            <TransferGap />
            <p className="links ui mt-8">
              <Link href={`/research/${construction.slug}`}>Read about the construction study</Link>
            </p>

            <ul className="mt-16 grid gap-x-6 gap-y-12 md:mt-24 md:grid-cols-12">
              {others.map((r, i) => (
                <li key={r.slug} className={i === 0 ? 'md:col-span-7' : 'md:col-span-5'}>
                  <Image
                    src={r.posterImage}
                    alt={`Poster: ${r.title}`}
                    width={1800}
                    height={1350}
                    sizes="(max-width: 768px) 100vw, 55vw"
                    className="block w-full"
                  />
                  <h3 className="mt-5 text-[clamp(1.35rem,2vw,1.75rem)] leading-tight">
                    <Link href={`/research/${r.slug}`}>{r.shortTitle}</Link>
                  </h3>
                  <p className="measure mt-2">{r.finding}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
