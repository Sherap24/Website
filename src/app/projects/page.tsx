import Link from 'next/link';
import { Shell } from '@/components/site/Shell';
import { ProjectMedia, projectGround } from '@/components/work/exhibits';
import { pageMetadata } from '@/content/pageMetadata';
import { getAllProjects } from '@/content/projects';

export const metadata = pageMetadata({
  title: 'Projects',
  description:
    'Jutsunami, NotADegen and Airball: a webcam gesture game, a football forecaster and a shot-tracking app, with results and limits.',
  path: '/projects',
});

export default function ProjectsPage() {
  return (
    <Shell current="/projects">
      <header className="wrap pb-12 pt-10 md:pb-16 md:pt-16">
        <h1 className="wide size-title">Projects</h1>
        <p className="lead mt-6 max-w-[42ch]">What each one does, how it was tested and what doesn&apos;t work yet.</p>
      </header>
      {getAllProjects().map((p, i) => (
        <section key={p.slug} aria-labelledby={p.slug} className={`on-${projectGround(p.slug)} band`}>
          <div className="wrap grid gap-x-6 gap-y-8 lg:grid-cols-12">
            <div className={i === 1 ? 'lg:order-2 lg:col-span-5 lg:pl-6' : 'lg:col-span-5 lg:pr-6'}>
              <h2 id={p.slug} className="wide text-[clamp(2.2rem,4.4vw,4rem)]">
                <Link href={`/projects/${p.slug}`} className="no-underline hover:underline">
                  {p.title}
                </Link>
              </h2>
              <p className="lead mt-5">{p.tagline}</p>
              {p.glance && <p className="mt-5 max-w-[52ch]">{p.glance.result}</p>}
              <p className="ui mt-5">{p.statusLabel}</p>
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
            <div className="reveal lg:col-span-7">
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
