import type { Metadata } from 'next';
import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { researchEntries } from '@/content/research';
import { getAllProjects } from '@/content/projects';
import { PrintButton } from './PrintButton';
import { Arrow } from '@/components/Arrow';

export const metadata: Metadata = {
  title: 'CV',
  description: 'Curriculum vitae: education, research experience, projects, skills, and awards.',
  alternates: { canonical: '/cv' },
};

const { cv, personal } = siteData;

function H({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-3 border-b border-[rgb(var(--color-border))] pb-1 font-display text-lg text-chakra print:text-black">
      {children}
    </h2>
  );
}

export default function CvPage() {
  const projects = [...getAllProjects()].sort((a, b) => a.order - b.order);
  return (
    <div className="container-custom py-10 md:py-14">
      <div className="cv-actions mb-8 flex flex-wrap items-center gap-3 print:hidden">
        <a href={personal.resumePath} download className="btn-primary">
          Download PDF
        </a>
        <PrintButton />
        <Link href="/contact" className="link-primary text-sm font-medium">
          Contact <Arrow />
        </Link>
      </div>

      <article className="cv-sheet card mx-auto max-w-4xl space-y-8 p-6 md:p-10 print:border-0 print:bg-white print:p-0 print:text-black">
        <header>
          <h1 className="heading-display text-3xl md:text-4xl">{personal.name}</h1>
          <p className="mt-2 text-sm text-[rgb(var(--color-text-secondary))] print:text-black">
            <a href={`mailto:${personal.email}`} className="hover:text-accent">{personal.email}</a>
            {' · '}
            <a href={personal.linkedin} className="hover:text-accent">LinkedIn</a>
            {' · '}
            <a href={personal.github} className="hover:text-accent">GitHub</a>
          </p>
          <p className="mt-4 leading-7 text-[rgb(var(--color-text-secondary))] print:text-black">{cv.summary}</p>
        </header>

        <section aria-labelledby="cv-edu">
          <H><span id="cv-edu">Education</span></H>
          {cv.education.map((e) => (
            <div key={e.school}>
              <div className="flex flex-wrap justify-between gap-x-4">
                <h3 className="font-semibold">{e.school}</h3>
                <span className="text-sm text-[rgb(var(--color-text-secondary))] print:text-black">{e.date}</span>
              </div>
              <p className="text-sm">{e.degree} · GPA {e.gpa}</p>
              <p className="mt-1 text-sm text-[rgb(var(--color-text-secondary))] print:text-black">
                <span className="font-medium text-[rgb(var(--color-text-primary))] print:text-black">Coursework:</span> {e.coursework.join(' · ')}
              </p>
            </div>
          ))}
        </section>

        <section aria-labelledby="cv-exp">
          <H><span id="cv-exp">Research & Work Experience</span></H>
          <div className="space-y-5">
            {cv.experience.map((x) => (
              <div key={x.role + x.date} className="break-inside-avoid">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <h3 className="font-semibold">{x.role}</h3>
                  <span className="text-sm text-[rgb(var(--color-text-secondary))] print:text-black">{x.date}</span>
                </div>
                <p className="text-sm text-[rgb(var(--color-text-secondary))] print:text-black">{x.org} · {x.location}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
                  {x.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="cv-posters">
          <H><span id="cv-posters">Research Posters</span></H>
          <ul className="space-y-3 text-sm leading-6">
            {researchEntries.map((r) => (
              <li key={r.slug} className="break-inside-avoid">
                <Link href={`/research/${r.slug}`} className="font-semibold hover:text-accent">{r.title}</Link>
                <span className="text-[rgb(var(--color-text-secondary))] print:text-black"> — {r.venue}, {r.year}. {r.role}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cv-proj">
          <H><span id="cv-proj">Selected Projects</span></H>
          <ul className="space-y-3 text-sm leading-6">
            {projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <Link href={`/projects/${p.slug}`} className="font-semibold hover:text-accent">{p.title}</Link>
                <span className="text-[rgb(var(--color-text-secondary))] print:text-black"> — {p.tagline}. {p.statusLabel}. {p.tags.slice(0, 5).join(', ')}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cv-skills">
          <H><span id="cv-skills">Skills</span></H>
          <dl className="space-y-1.5 text-sm">
            {cv.skills.map((s) => (
              <div key={s.label} className="sm:flex sm:gap-3">
                <dt className="font-semibold sm:w-48 sm:shrink-0">{s.label}</dt>
                <dd className="text-[rgb(var(--color-text-secondary))] print:text-black">{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="cv-awards">
          <H><span id="cv-awards">Awards & Leadership</span></H>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
            {cv.awards.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </section>
      </article>
    </div>
  );
}
