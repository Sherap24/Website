import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Shell } from '@/components/site/Shell';
import { CaseSection, SourceLinks, Stages, TextList } from '@/components/work/CaseParts';
import { GrowingPicture } from '@/components/work/GrowingPicture';
import { pageMetadata } from '@/content/pageMetadata';
import { getProject } from '@/content/projects';
import { getResearch, researchEntries } from '@/content/research';
import { stats } from '@/content/stats';

const { accuracyPercent, testVideos } = stats.construction;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return researchEntries.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = getResearch(slug);
  if (!e) return { title: 'Research' };
  return pageMetadata({
    title: e.shortTitle,
    description: e.oneLiner,
    path: `/research/${e.slug}`,
    image: e.posterImage,
  });
}

export default async function ResearchDossier({ params }: Props) {
  const { slug } = await params;
  const entry = getResearch(slug);
  if (!entry) notFound();
  const next = researchEntries[(researchEntries.indexOf(entry) + 1) % researchEntries.length];
  const related = (entry.relatedProjects ?? []).map(getProject).filter((p) => p && !p.hidden);

  return (
    <Shell current="/research">
      {/* On phones the poster comes straight after the title, where it can be seen growing into place */}
      <article className="wrap pb-20 max-md:flex max-md:flex-col pt-8 md:pb-28 md:pt-14">
        <header className="max-md:contents">
          <h1 className="max-md:-order-2 max-w-[24ch] text-[clamp(2rem,4.6vw,4.1rem)] leading-[1.04] tracking-[-0.03em]">
            {entry.title}
          </h1>
          <div className="mt-10 grid gap-x-6 gap-y-8 md:mt-14 md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="lead">{entry.question}</p>
              <p className="lead mt-5 !font-semibold">{entry.finding}</p>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <dl className="space-y-3">
                <Fact label="Status">{entry.status}</Fact>
                <Fact label="Presented at">
                  {entry.venue}, {entry.year}
                </Fact>
                <Fact label="Mentors and collaborators">
                  {[...entry.mentors.map((m) => m.name), ...(entry.collaborators ?? [])].join(', ')}
                </Fact>
              </dl>
              <p className="links ui mt-3">
                <a href={entry.posterPdf}>Poster (PDF)</a>
                {entry.repo && <a href={entry.repo}>Code</a>}
              </p>
            </div>
          </div>
        </header>

        {slug === 'construction-worker-activity' && (
          <div className="mt-14 md:mt-20">
            <p className="wide text-[clamp(6rem,24vw,21rem)] !leading-[0.8]">{accuracyPercent}</p>
            <p className="lead mt-5 max-w-[34ch]">
              accuracy on {testVideos} test videos of people the model had never seen
            </p>
          </div>
        )}

        {entry.story && (
          <section aria-labelledby="story" className="mt-14 grid items-start gap-x-6 gap-y-8 md:mt-20 md:grid-cols-12">
            <div className="measure md:col-span-6">
              <h2 id="story" className="statement">
                {entry.story.title}
              </h2>
              {entry.story.paragraphs.map((p) => (
                <p key={p} className="mt-4">
                  {p}
                </p>
              ))}
            </div>
            <figure className="md:col-span-5 md:col-start-8">
              <Image
                src={entry.story.figure.src}
                alt={entry.story.figure.alt ?? ''}
                width={entry.story.figure.size![0]}
                height={entry.story.figure.size![1]}
                sizes="(max-width: 768px) 100vw, 40vw"
                className="block h-auto w-full"
              />
              <figcaption className="caption mt-3">{entry.story.figure.caption}</figcaption>
            </figure>
          </section>
        )}

        <figure className="mt-8 max-md:-order-1 md:mt-20">
          <GrowingPicture path={`/research/${slug}`}>
            <a href={entry.posterPdf} aria-label={`Open the poster PDF: ${entry.shortTitle}`} className="block">
              <Image
                src={entry.posterImage}
                alt={`Research poster: ${entry.title}`}
                width={entry.posterSize[0]}
                height={entry.posterSize[1]}
                sizes="(max-width: 1440px) 100vw, 1376px"
                loading="eager"
                className="block h-auto w-full border border-pine/30"
              />
            </a>
          </GrowingPicture>
          <figcaption className="caption mt-3">The poster. Select it to open the full PDF.</figcaption>
        </figure>

        <CaseSection id="role" title="What I did">
          <p>{entry.role}</p>
          {entry.glance && <p className="mt-4">{entry.glance.evaluated}</p>}
        </CaseSection>

        <CaseSection id="background" title="Background">
          <div className="space-y-4">
            {entry.background.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </CaseSection>

        <CaseSection id="method" title="Method">
          <Stages stages={entry.methods} />
        </CaseSection>

        <CaseSection id="results" title="Results">
          <TextList items={entry.findings} />
          <table className="mt-8 w-full border-collapse text-left">
            <caption className="sr-only">Key numbers</caption>
            <tbody>
              {entry.keyResults.map((m) => (
                <tr key={m.label} className="border-t border-pine/40 align-baseline">
                  <th scope="row" className="py-2.5 pr-4 font-normal">
                    {m.label}
                    {m.note && <span className="caption block">{m.note}</span>}
                  </th>
                  <td className="whitespace-nowrap text-right font-sans text-xl font-bold tabular-nums">{m.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CaseSection>

        <CaseSection id="limitations" title="Limitations">
          <TextList items={entry.limitations} />
        </CaseSection>

        <CaseSection id="next" title="Next steps">
          <TextList items={entry.nextSteps} />
        </CaseSection>

        {((entry.links && entry.links.length > 0) || related.length > 0) && (
          <CaseSection id="references" title="References and links">
            {entry.links && <SourceLinks links={entry.links} />}
            {related.length > 0 && (
              <p className="mt-5">
                Related projects:{' '}
                {related.map((p, i) => (
                  <span key={p!.slug}>
                    {i > 0 && ', '}
                    <Link href={`/projects/${p!.slug}`}>{p!.title}</Link>
                  </span>
                ))}
              </p>
            )}
          </CaseSection>
        )}
      </article>

      <nav aria-label="Next poster" className="wrap border-t-[3px] border-pine py-12 md:py-16">
        <span className="ui block">Next poster</span>
        <Link href={`/research/${next.slug}`} className="statement mt-2 inline-block">
          {next.shortTitle}
        </Link>
      </nav>
    </Shell>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="ui !font-bold">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
