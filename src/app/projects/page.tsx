import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllProjects } from '@/content/projects';
import { siteData } from '@/content/siteData';
import { ProjectGrid } from '@/components/ProjectGrid';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Computer vision, machine learning and data systems: working prototypes with documented methods, limitations and evaluation plans.',
};

export default function ProjectsPage() {
  const projects = getAllProjects();
  return (
    <div className="container-custom py-12">
      <header className="mb-10 max-w-3xl">
        <p className="mb-3 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
          Systems · Engineering · Evidence
        </p>
        <h1 className="mb-4 text-4xl font-bold md:text-5xl">Projects</h1>
        <p className="text-lg text-[rgb(var(--color-text-secondary))]">
          Systems I design, build and evaluate. Each case study states the problem, the architecture,
          the engineering decisions, and an honest account of what is and is not yet validated.
        </p>
        <p className="mt-3 text-sm text-[rgb(var(--color-text-secondary))]">
          Looking for the research behind them?{' '}
          <Link href="/research" className="link-primary">
            See Research →
          </Link>
        </p>
      </header>

      <ProjectGrid projects={projects} />

      <section className="py-12">
        <div className="card mx-auto max-w-3xl p-8">
          <h2 className="mb-3 text-xl font-bold">Code and reproducibility</h2>
          <p className="text-[rgb(var(--color-text-secondary))]">
            Repositories include setup instructions, tests and documented limitations. Browse them on{' '}
            <a href={siteData.personal.github} target="_blank" rel="noopener noreferrer" className="link-primary">
              GitHub
            </a>
            .
          </p>
        </div>
      </section>
    </div>
  );
}
