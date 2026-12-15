import type { Metadata } from 'next';
import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { PrintButton } from './PrintButton';
import { Arrow } from '@/components/Arrow';

export const metadata: Metadata = {
  title: 'CV',
  description:
    'Academic CV and industry résumé: education, research experience, posters, projects, skills and leadership.',
  alternates: { canonical: '/cv' },
};

const { cv, personal } = siteData;

const muted = 'text-[rgb(var(--color-text-secondary))] print:text-black';

function H({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      className="mb-3 border-b border-[rgb(var(--color-border))] pb-1 font-display text-lg text-chakra print:text-black"
    >
      {children}
    </h2>
  );
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="link-primary print:text-black">
      {children}
    </a>
  );
}

const DOWNLOADS = [
  {
    label: 'Academic CV · PDF',
    href: personal.academicCvPath,
    pages: '2 pages',
    blurb: 'Research experience, advisors, coursework and posters. The version for graduate applications.',
    primary: true,
  },
  {
    label: 'Industry résumé · PDF',
    href: personal.resumePath,
    pages: '1 page',
    blurb: 'Three research roles, then NotADegen, Basketball All Net AI and Jutsunami. The version for industry roles.',
    primary: false,
  },
];

export default function CvPage() {
  return (
    <div className="container-custom py-10 md:py-14">
      <section aria-labelledby="cv-downloads" className="cv-actions mx-auto mb-10 max-w-4xl print:hidden">
        <h1 id="cv-downloads" className="heading-display text-[clamp(2.4rem,5vw,3.6rem)] uppercase">
          CV &amp; résumé
        </h1>
        <p className={`mt-2 max-w-[62ch] ${muted}`}>
          Two documents for two audiences. Shared dates, roles and results are identical in both; the page below
          mirrors the academic CV.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {DOWNLOADS.map((d) => (
            <li key={d.href} className="card flex flex-col p-5">
              <p className="font-display text-xl">{d.label}</p>
              <p className={`text-sm ${muted}`}>{d.pages}</p>
              <p className={`mt-2 flex-1 text-sm leading-6 ${muted}`}>{d.blurb}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a
                  href={d.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={d.primary ? 'btn-primary' : 'btn-secondary'}
                >
                  Open <Arrow dir="out" />
                </a>
                <a href={d.href} download className="link-primary self-center text-sm font-medium">
                  Download
                </a>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <PrintButton />
          <Link href="/contact" className="link-primary text-sm font-medium">
            Contact <Arrow />
          </Link>
        </div>
      </section>

      <article className="cv-sheet card mx-auto max-w-4xl space-y-8 p-6 md:p-10 print:border-0 print:bg-white print:p-0 print:text-black">
        <header>
          <p className="heading-display text-3xl md:text-4xl">{personal.name}</p>
          <p className={`mt-2 text-sm ${muted}`}>
            {personal.location}
            {' · '}
            <a href={`mailto:${personal.email}`} className="hover:text-accent">{personal.email}</a>
            {' · '}
            <a href={personal.linkedin} className="hover:text-accent">LinkedIn</a>
            {' · '}
            <a href={personal.github} className="hover:text-accent">GitHub</a>
          </p>
          <p className={`mt-4 leading-7 ${muted}`}>{cv.summary}</p>
        </header>

        <section aria-labelledby="cv-edu">
          <H id="cv-edu">Education</H>
          {cv.education.map((e) => (
            <div key={e.school}>
              <div className="flex flex-wrap justify-between gap-x-4">
                <h3 className="font-semibold">{e.school}</h3>
                <span className={`text-sm ${muted}`}>{e.date}</span>
              </div>
              <p className="text-sm">{e.degree}</p>
              <p className="text-sm">
                {e.honors} · Overall GPA {e.gpa}
              </p>
              <p className={`mt-1 text-sm ${muted}`}>
                <span className="font-medium text-[rgb(var(--color-text-primary))] print:text-black">
                  Selected coursework:
                </span>{' '}
                {e.coursework.join(', ')}
              </p>
            </div>
          ))}
        </section>

        <section aria-labelledby="cv-interests">
          <H id="cv-interests">Research interests</H>
          <p className="text-sm leading-6">{cv.interests}</p>
        </section>

        <section aria-labelledby="cv-research">
          <H id="cv-research">Research experience</H>
          <div className="space-y-6">
            {cv.research.map((x) => (
              <div key={x.title} className="break-inside-avoid">
                <div className="flex flex-wrap justify-between gap-x-4">
                  <h3 className="font-semibold">
                    <Link href={x.dossier} className="hover:text-accent">
                      {x.title}
                    </Link>
                  </h3>
                  <span className={`text-sm ${muted}`}>{x.date}</span>
                </div>
                <p className={`text-sm ${muted}`}>{x.role}</p>
                <p className={`text-sm ${muted}`}>
                  {x.people}
                  {' · '}
                  <Link href={x.dossier} className="link-primary print:text-black">
                    Dossier &amp; poster
                  </Link>
                  {x.repo && (
                    <>
                      {' · '}
                      <ExtLink href={x.repo}>Code</ExtLink>
                    </>
                  )}
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
                  {x.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="cv-posters">
          <H id="cv-posters">Research posters and presentations</H>
          <ul className="space-y-3 text-sm leading-6">
            {cv.posters.map((p) => (
              <li key={p.href} className="break-inside-avoid">
                {p.citation}{' '}
                <Link href={p.href} className="link-primary whitespace-nowrap print:hidden">
                  Poster <Arrow />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cv-proj">
          <H id="cv-proj">Selected technical projects</H>
          <ul className="space-y-3 text-sm leading-6">
            {cv.projects.map((p) => (
              <li key={p.slug} className="break-inside-avoid">
                <Link href={`/projects/${p.slug}`} className="font-semibold hover:text-accent">
                  {p.name}.
                </Link>{' '}
                <span className={muted}>{p.text}</span>
                {p.repo && (
                  <>
                    {' '}
                    <ExtLink href={p.repo}>Code</ExtLink>
                  </>
                )}
              </li>
            ))}
          </ul>
          <p className={`mt-3 text-sm ${muted} print:hidden`}>
            More, including Jutsunami and Who&apos;s That?, on <Link href="/projects" className="link-primary">Projects</Link>.
          </p>
        </section>

        <section aria-labelledby="cv-industry">
          <H id="cv-industry">Industry research experience</H>
          {cv.industry.map((x) => (
            <div key={x.org} className="break-inside-avoid">
              <div className="flex flex-wrap justify-between gap-x-4">
                <h3 className="font-semibold">
                  {x.role}, {x.org}
                </h3>
                <span className={`text-sm ${muted}`}>{x.date}</span>
              </div>
              <p className={`text-sm ${muted}`}>{x.location}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6">
                {x.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        <section aria-labelledby="cv-honors">
          <H id="cv-honors">Honors and awards</H>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
            {cv.honors.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="cv-skills">
          <H id="cv-skills">Technical skills</H>
          <dl className="space-y-1.5 text-sm">
            {cv.skills.map((s) => (
              <div key={s.label} className="sm:flex sm:gap-3">
                <dt className="font-semibold sm:w-72 sm:shrink-0">{s.label}</dt>
                <dd className={muted}>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="cv-lead">
          <H id="cv-lead">Leadership and campus service</H>
          <ul className="space-y-1 text-sm leading-6">
            {cv.leadership.map((l) => (
              <li key={l.title}>
                <span className="font-semibold">{l.title}</span> <span className={muted}>({l.date}). {l.text}</span>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
