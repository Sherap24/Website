import Link from 'next/link';
import { siteData } from '@/content/siteData';
import { Arrow } from '@/components/Arrow';

/**
 * Reviewer fast path: the three strongest pieces of evidence, each with role, one verified
 * number and its artifacts, then reading orders for different programs. Every row has an id
 * so an application can deep-link straight to it, e.g. /#path-statistics.
 */
const FEATURED = [
  {
    kind: 'Research · lead author',
    title: 'Construction Worker Activity Recognition',
    href: '/research/construction-worker-activity',
    stat: '0.940',
    statLabel: 'held-out test accuracy on unseen participants (macro-F1 0.914), falling to 0.20 on smartphone video',
    links: [
      { label: 'Poster', href: '/research/construction-activity-poster.pdf' },
      { label: 'Code', href: 'https://github.com/Sherap24/rula-worker-activity' },
    ],
  },
  {
    kind: 'Project · sole developer',
    title: 'NotADegen',
    href: '/projects/notadegen',
    stat: '0.07–0.08',
    statLabel: 'log-loss gain over a naive baseline on a 376-match Champions League test set, bootstrap intervals excluding zero',
    links: [
      { label: 'Evaluation report', href: 'https://github.com/Sherap24/NotADegen/blob/main/docs/champions_league.md' },
      { label: 'Code', href: 'https://github.com/Sherap24/NotADegen' },
    ],
  },
  {
    kind: 'Project · sole developer',
    title: 'Basketball All Net AI',
    href: '/projects/basketball-all-net-ai',
    stat: '7',
    statLabel: 'shot attempts grouped in the demo clip: 6 estimated makes, 1 flagged uncertain; no accuracy claimed yet',
    links: [{ label: 'Code', href: 'https://github.com/Sherap24/All-Net-AI' }],
  },
];

const PATHS = [
  {
    id: 'path-cs',
    audience: 'Applied CS / ML',
    steps: [
      { label: 'Construction vision', href: '/research/construction-worker-activity' },
      { label: 'NotADegen', href: '/projects/notadegen' },
      { label: 'Basketball All Net AI', href: '/projects/basketball-all-net-ai' },
    ],
  },
  {
    id: 'path-research',
    audience: 'Thesis or research assistantship',
    steps: [
      { label: 'Construction vision', href: '/research/construction-worker-activity' },
      { label: 'X-17 event analysis', href: '/research/x17-boson' },
      { label: 'NotADegen', href: '/projects/notadegen' },
    ],
  },
  {
    id: 'path-statistics',
    audience: 'Statistics',
    steps: [
      { label: 'Sleep EEG', href: '/research/adhd-sleep-biosignals' },
      { label: 'NotADegen', href: '/projects/notadegen' },
      { label: 'Construction vision', href: '/research/construction-worker-activity' },
    ],
  },
  {
    id: 'path-quant',
    audience: 'Financial engineering',
    steps: [
      { label: 'LonePine internship', href: '/cv#cv-industry' },
      { label: 'NotADegen', href: '/projects/notadegen' },
    ],
  },
];

const isExternal = (href: string) => href.startsWith('http') || href.endsWith('.pdf');

export function StartHere() {
  return (
    <section id="start" aria-labelledby="start-heading" className="scroll-mt-20">
      <div className="container-custom pb-4 pt-[clamp(3.5rem,6vw,5rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <div className="max-w-2xl">
            <h2 id="start-heading" className="heading-display text-[clamp(2.6rem,5.5vw,4.5rem)] uppercase">
              Start here
            </h2>
            <p className="mt-3 max-w-[60ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
              Reviewing an application? These are the three pieces to read first, each with what I built and the
              number that backs it.
            </p>
          </div>
          <a
            href={siteData.personal.academicCvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary mb-2"
          >
            Academic CV (PDF) <Arrow dir="out" />
          </a>
        </div>

        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {FEATURED.map((f, i) => (
            <li key={f.href} className="card flex flex-col p-5">
              <p className="text-sm text-ki">
                <span className="stat-num mr-2 text-chakra">0{i + 1}</span>
                {f.kind}
              </p>
              <h3 className="mt-2 font-display text-2xl leading-tight">
                <Link href={f.href} className="hover:text-chakra">
                  {f.title}
                </Link>
              </h3>
              <p className="mt-4">
                <span className="stat-num block text-3xl font-bold text-paper">{f.stat}</span>
                <span className="mt-1 block text-sm leading-6 text-[rgb(var(--color-text-secondary))]">
                  {f.statLabel}
                </span>
              </p>
              <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-5 text-sm font-medium">
                <li>
                  <Link href={f.href} className="link-primary">
                    Case study <Arrow />
                  </Link>
                </li>
                {f.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-primary">
                      {l.label} <Arrow dir="out" />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>

        <div className="mt-10">
          <h3 className="font-display text-xl uppercase">Reading order by program</h3>
          <ul className="mt-3 border-t border-[rgb(var(--color-border))]">
            {PATHS.map((p) => (
              <li
                key={p.id}
                id={p.id}
                className="grid scroll-mt-24 gap-1 border-b border-[rgb(var(--color-border))] py-3 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-6"
              >
                <span className="font-semibold">{p.audience}</span>
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[rgb(var(--color-text-secondary))]">
                  {p.steps.map((s, k) => (
                    <li key={s.href} className="flex items-center gap-2">
                      {k > 0 && <span aria-hidden>→</span>}
                      {isExternal(s.href) ? (
                        <a href={s.href} className="link-primary">
                          {s.label}
                        </a>
                      ) : (
                        <Link href={s.href} className="link-primary">
                          {s.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
