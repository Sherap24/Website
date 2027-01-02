import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Playbook } from '@/components/site/Playbook';
import { Shell } from '@/components/site/Shell';
import { CaseSection, SourceLinks, Stages, TextList } from '@/components/work/CaseParts';
import { Clip } from '@/components/work/Clip';
import { SignStrip } from '@/components/work/SignStrip';
import { ProjectExhibit, ProjectMedia, projectPlay } from '@/components/work/exhibits';
import { pageMetadata } from '@/content/pageMetadata';
import { getAllProjects, getProject } from '@/content/projects';
import { getResearch } from '@/content/research';
import { siteData } from '@/content/siteData';

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p || p.hidden) return { title: 'Project not found' };
  return pageMetadata({ title: p.title, description: p.summary, path: `/projects/${p.slug}`, image: p.cardImage ?? p.image });
}

export default async function ProjectPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  if (project.hidden) redirect('/projects');

  const all = getAllProjects();
  const next = all[(all.findIndex((p) => p.slug === slug) + 1) % all.length];
  const play = projectPlay(slug);
  const related = (project.relatedResearch ?? []).map(getResearch).filter((r) => r !== undefined);

  return (
    <Shell current="/projects">
      <article>
        <header className="overflow-x-clip pt-8 md:pt-14">
          <div className="wrap">
            <h1 className="wide size-title max-w-[11ch]">{project.title}</h1>
            <div className="mt-8 grid gap-x-6 gap-y-6 md:mt-12 md:grid-cols-12">
              <div className="md:col-span-6">
                <p className="statement">{project.tagline}</p>
              </div>
              <div className="md:col-span-5 md:col-start-8">
                <p>{project.summary}</p>
                <p className="ui mt-5">
                  {project.statusLabel} ({project.year})
                </p>
                <p className="links ui mt-1">
                  {(project.actions ?? []).map((a) => (
                    <a key={a.href} href={a.href}>
                      {a.label}
                    </a>
                  ))}
                  {project.repo && <a href={project.repo}>Code on GitHub</a>}
                </p>
              </div>
            </div>
            {project.glance && (
              <CaseSection id="summary" title="In short">
                <div className="space-y-4">
                  <p>{project.glance.result}</p>
                  <p>{project.glance.contribution}</p>
                </div>
              </CaseSection>
            )}
            <div id="demo" className={`on-play on-play-${play} on-play-wide`}>
              <Playbook play={play} />
              <ProjectMedia project={project} sizes="(max-width: 1440px) 100vw, 1376px" />
            </div>
          </div>
        </header>

        <div className="wrap pb-20 md:pb-28">
          {project.demoClip?.video && (
            <figure className="pt-14 md:pt-20">
              <Clip
                src={project.demoClip.video}
                poster={project.demoClip.src}
                label={project.demoClip.alt ?? project.demoClip.caption}
                sizes="(max-width: 1440px) 100vw, 1376px"
                className="aspect-video"
              />
              <figcaption className="caption mt-3">{project.demoClip.caption}</figcaption>
            </figure>
          )}
          {project.why && (
            <CaseSection id="why" title="Why I built it">
              <div className="space-y-4">
                {project.why.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </CaseSection>
          )}

          <CaseSection id="decisions" title="Three decisions">
            <TextList items={project.decisions.slice(0, 3)} />
            <p className="ui mt-8">Would you have decided differently?</p>
            <p className="links ui">
              <a href={`mailto:${siteData.personal.email}?subject=${encodeURIComponent(`About ${project.title}`)}`}>
                Email me about {project.title}
              </a>
              <a href={siteData.personal.resumePath}>Résumé (PDF)</a>
            </p>
          </CaseSection>

          <div className="on-white mt-14 md:mt-20">
            <ProjectExhibit slug={slug} />
          </div>

          {project.origin && (
            <>
              <CaseSection id="origin" title={project.origin.title}>
                <div className="space-y-4">
                  {project.origin.paragraphs.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  <p className="ui">{project.origin.stack}</p>
                  <p className="links ui">
                    <a href={project.origin.repo}>Code for the desktop version</a>
                  </p>
                </div>
              </CaseSection>
              <div className="mt-8 md:ml-auto md:mt-12 md:w-10/12">
                <Clip
                  src={project.origin.video}
                  poster={project.origin.poster}
                  label={`${project.title} on the desktop`}
                  className="aspect-video"
                />
              </div>
              <div className="mt-10 md:mt-16">
                <SignStrip />
              </div>
            </>
          )}

          {project.gallery && project.gallery.length > 0 && (
            <section aria-labelledby="gallery" className="pt-14 md:pt-20">
              <h2 id="gallery" className="statement">
                More from the project
              </h2>
              <div className={`mt-6 grid gap-6 ${project.gallery.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
                {project.gallery.map((g) => (
                  <figure key={g.src}>
                    {g.video ? (
                      <Clip src={g.video} poster={g.src} label={g.alt ?? g.caption} className="aspect-[4/3]" />
                    ) : (
                      <Image
                        src={g.src}
                        alt={g.alt ?? g.caption}
                        width={g.size?.[0] ?? 960}
                        height={g.size?.[1] ?? 720}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="picture block h-auto w-full"
                      />
                    )}
                    <figcaption className="caption mt-3">{g.caption}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          <details className="write-up mt-14 md:mt-20">
            <summary>
              <h2 className="statement">Full write-up</h2>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                <path d="M3 8l9 9 9-9" />
              </svg>
            </summary>

            <CaseSection id="problem" title="The problem">
              <p>{project.problem}</p>
            </CaseSection>

            {project.whatItDoes && (
              <CaseSection id="what-it-does" title="What you can do with it">
                <TextList items={project.whatItDoes} />
              </CaseSection>
            )}

            <CaseSection id="approach" title="How it works">
              <TextList items={project.approach} />
              <h3 className="mb-4 mt-9 text-2xl leading-tight">The parts</h3>
              <Stages stages={project.architecture} />
            </CaseSection>

            {project.decisions.length > 3 && (
              <CaseSection id="more-decisions" title="More decisions and trade-offs">
                <TextList items={project.decisions.slice(3)} />
              </CaseSection>
            )}

            <CaseSection id="results" title="Tests and results">
              {project.glance && <p className="mb-5">{project.glance.evaluated}</p>}
              <TextList items={project.results} />
              {project.evidence && (
                <div className="mt-8">
                  <h3 className="ui mb-2 !font-bold">Where the numbers come from</h3>
                  <SourceLinks links={project.evidence} />
                </div>
              )}
            </CaseSection>

            <CaseSection id="limitations" title="Limits and next steps">
              <TextList items={project.limitations} />
              {project.disclaimer && <p className="mt-6 italic">{project.disclaimer}</p>}
            </CaseSection>
          </details>

          {(related.length > 0 || project.tags.length > 0) && (
            <CaseSection id="built-with" title="Built with">
              <p>{project.tags.join(', ')}.</p>
              {related.map((r) => (
                <p key={r.slug} className="mt-4">
                  Related research: <Link href={`/research/${r.slug}`}>{r.shortTitle}</Link>
                </p>
              ))}
            </CaseSection>
          )}
          {project.credit && <p className="caption mt-14 md:mt-20">{project.credit}</p>}
        </div>
      </article>

      <nav aria-label="Next project" className="wrap next-up">
        <Link href={`/projects/${next.slug}`} className="block no-underline">
          <span className="ui block">Next project</span>
          <span className="wide mt-2 block text-[clamp(2rem,6.2vw,5.5rem)] underline decoration-[0.04em] underline-offset-[0.12em]">
            {next.title}
          </span>
        </Link>
        <Playbook play={projectPlay(next.slug)} />
      </nav>
    </Shell>
  );
}
