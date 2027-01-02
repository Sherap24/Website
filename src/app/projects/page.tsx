import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { Playbook } from '@/components/site/Playbook';
import { Shell } from '@/components/site/Shell';
import { ProjectMedia, projectPlay } from '@/components/work/exhibits';
import { pageMetadata } from '@/content/pageMetadata';
import { getAllProjects } from '@/content/projects';

export const metadata = pageMetadata({
  title: 'Projects',
  description:
    'NotADegen, Jutsunami and Airball: a football forecaster, a two-player webcam game and a shot-tracking app, with the tools, results and limits of each.',
  path: '/projects',
});

export default function ProjectsPage() {
  return (
    <Shell current="/projects">
      <PageHeader title="Projects">
        What each one does, how it was tested and what doesn&apos;t work yet.
      </PageHeader>
      {getAllProjects().map((p, i) => (
        <section key={p.slug} aria-labelledby={p.slug} className="overflow-x-clip pb-20 md:pb-28">
          <div className="wrap grid items-center gap-x-6 gap-y-16 lg:grid-cols-12">
            <div className={i === 1 ? 'lg:order-2 lg:col-span-5 lg:pl-12' : 'lg:col-span-5 lg:pr-12'}>
              <h2 id={p.slug} className="wide size-project">
                <Link href={`/projects/${p.slug}`} className="no-underline hover:underline">
                  {p.title}
                </Link>
              </h2>
              <p className="lead mt-5">{p.tagline}</p>
              {p.glance && <p className="mt-5 max-w-[52ch]">{p.glance.result}</p>}
              <p className="ui mt-5">{p.statusLabel}</p>
              {p.stack && <p className="ui mt-1 max-w-[44ch] !font-normal">{p.stack}</p>}
              <p className="links ui mt-2">
                <Link href={`/projects/${p.slug}`}>{p.title} case study</Link>
                {(p.actions ?? []).map((a) => (
                  <a key={a.href} href={a.href}>
                    {a.label}
                  </a>
                ))}
                {p.repo && <a href={p.repo}>Code</a>}
              </p>
            </div>
            <div className={`on-play on-play-${projectPlay(p.slug)} lg:col-span-7`}>
              <Playbook play={projectPlay(p.slug)} />
              <ProjectMedia project={p} sizes="(max-width: 1024px) 100vw, 58vw" linked />
            </div>
          </div>
        </section>
      ))}
      <p className="caption wrap py-10">
        {getAllProjects()
          .map((p) => p.credit)
          .filter(Boolean)
          .join(' ')}
      </p>
    </Shell>
  );
}
