import Link from 'next/link';
import { Shell } from '@/components/site/Shell';
import { pageMetadata } from '@/content/pageMetadata';
import { getAllProjects } from '@/content/projects';
import { siteData } from '@/content/siteData';
import { DocumentViewer, type CvDocument } from './DocumentViewer';
import { PrintButton } from './PrintButton';

/** Hidden projects have no case study page, so their names are not linked. */
const visibleSlugs = new Set(getAllProjects().map((p) => p.slug));

export const metadata = pageMetadata({
  title: 'Résumé & CV',
  description: 'Résumé and academic CV: education, research experience, posters, projects, skills and leadership.',
  path: '/cv',
});

const { cv, personal } = siteData;

const DOCUMENTS: CvDocument[] = [
  {
    id: 'resume',
    label: 'Résumé',
    href: personal.resumePath,
    filename: 'Asahi-Lama-Sherpa-Resume.pdf',
    pages: 'one page',
  },
  {
    id: 'cv',
    label: 'Academic CV',
    href: personal.academicCvPath,
    filename: 'Asahi-Lama-Sherpa-CV.pdf',
    pages: 'two pages, with advisors, coursework and citations',
  },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-6 gap-y-3 border-t-2 border-pine py-7 md:grid-cols-12 print:block print:py-3"
    >
      <h2 id={id} className="text-xl leading-tight md:col-span-3 print:mb-1 print:text-base">
        {title}
      </h2>
      <div className="space-y-6 md:col-span-9 print:space-y-3">{children}</div>
    </section>
  );
}

function Entry({ title, date, children }: { title: React.ReactNode; date?: string; children?: React.ReactNode }) {
  return (
    <div>
      <div className="ui flex break-after-avoid flex-wrap justify-between gap-x-6">
        <h3>{title}</h3>
        {date && <span className="font-medium">{date}</span>}
      </div>
      {children}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="prose-list mt-2 max-w-[72ch] [&>li+li]:mt-1.5">
      {items.map((b) => (
        <li key={b}>{b}</li>
      ))}
    </ul>
  );
}

export default function CvPage() {
  return (
    <Shell current="/cv">
      <div className="wrap pb-20 pt-10 text-[1.0625rem] md:pb-28 print:p-0 print:text-[10pt] md:pt-16">
        <h1 className="wide size-title print:hidden">Résumé</h1>
        <p className="hidden text-3xl font-bold print:block">{personal.name}</p>
        <ul className="no-print mt-8 space-y-1">
          {DOCUMENTS.map((d) => (
            <li key={d.id}>
              <a href={d.href} download={d.filename} className="ui inline-flex min-h-[2.75rem] items-center">
                Download {d.label} (PDF)
              </a>
              <span>, {d.pages}</span>
            </li>
          ))}
        </ul>

        <article className="mt-12 print:mt-1">
          <header className="grid gap-x-6 gap-y-3 pb-10 md:grid-cols-12 print:block print:pb-3">
            <p className="lead md:col-span-9 md:col-start-4">{cv.summary}</p>
            <p className="links md:col-span-9 md:col-start-4">
              <span className="inline-flex items-center">{personal.location}</span>
              <a href={`mailto:${personal.email}`}>{personal.email}</a>
              <a href={personal.linkedin}>LinkedIn</a>
              <a href={personal.github}>GitHub</a>
            </p>
          </header>

          <Section id="cv-edu" title="Education">
            {cv.education.map((e) => (
              <Entry key={e.school} title={e.school} date={e.date}>
                <p>{e.degree}</p>
                <p>
                  {e.honors}. Overall GPA {e.gpa}
                </p>
                <p className="mt-2 max-w-[72ch]">Selected coursework: {e.coursework.join(', ')}</p>
              </Entry>
            ))}
          </Section>

          <Section id="cv-interests" title="Research interests">
            <p className="max-w-[72ch]">{cv.interests}</p>
          </Section>

          <Section id="cv-research" title="Research experience">
            {cv.research.map((x) => (
              <Entry key={x.title} title={<Link href={x.dossier}>{x.title}</Link>} date={x.date}>
                <p className="break-after-avoid">{x.role}</p>
                <p className="break-after-avoid">
                  {x.people}
                  {x.repo && (
                    <>
                      . <a href={x.repo}>Code</a>
                    </>
                  )}
                </p>
                <Bullets items={x.bullets} />
              </Entry>
            ))}
          </Section>

          <Section id="cv-posters" title="Research posters and presentations">
            <ul className="max-w-[72ch] space-y-3">
              {cv.posters.map((p) => (
                <li key={p.href} className="break-inside-avoid">
                  {p.citation} <Link href={p.href}>Poster page</Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section id="cv-proj" title="Selected technical projects">
            {cv.projects.map((p) => (
              <Entry
                key={p.slug}
                title={visibleSlugs.has(p.slug) ? <Link href={`/projects/${p.slug}`}>{p.name}</Link> : p.name}
              >
                <p className="max-w-[72ch]">
                  {p.text}
                  {p.repo && (
                    <>
                      {' '}
                      <a href={p.repo}>Code</a>
                    </>
                  )}
                </p>
              </Entry>
            ))}
            <p className="no-print">
              Jutsunami, a webcam gesture demo, is on the <Link href="/projects">projects page</Link>.
            </p>
          </Section>

          <Section id="cv-industry" title="Industry research experience">
            {cv.industry.map((x) => (
              <Entry key={x.org} title={`${x.role}, ${x.org}`} date={x.date}>
                <p className="break-after-avoid">{x.location}</p>
                <Bullets items={x.bullets} />
              </Entry>
            ))}
          </Section>

          <Section id="cv-honors" title="Honors and awards">
            <Bullets items={cv.honors} />
          </Section>

          <Section id="cv-skills" title="Technical skills">
            <dl className="space-y-3">
              {cv.skills.map((s) => (
                <div key={s.label}>
                  <dt className="ui">{s.label}</dt>
                  <dd>{s.items.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="cv-lead" title="Leadership and campus service">
            {cv.leadership.map((l) => (
              <Entry key={l.title} title={l.title} date={l.date}>
                <p>{l.text}</p>
              </Entry>
            ))}
          </Section>
        </article>

        <div className="no-print border-t-2 border-pine pt-7">
          <DocumentViewer documents={DOCUMENTS} />
          <PrintButton />
        </div>
      </div>
    </Shell>
  );
}
