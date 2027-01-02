import type { ComponentType } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { stats } from '@/content/stats';
import type { ProjectEntry } from '@/content/types';
import type { Play } from '@/components/site/Playbook';
import { AskClaude } from './AskClaude';
import { Clip } from './Clip';
import { ClonePicture } from './ClonePicture';
import { DuelMap } from './DuelMap';
import { ForecastGame } from './ForecastGame';
import { GrowingPicture } from './GrowingPicture';
import { MatchPicture } from './MatchPicture';
import type { Still } from './MovingPicture';
import { ShotPicture } from './ShotPicture';
import { ShotLog } from './ShotLog';

const PLAYS: Record<string, Play> = {
  notadegen: 'pitch',
  'basketball-all-net-ai': 'court',
  jutsunami: 'swirl',
};

/** The projects whose picture moves. */
const PICTURES: Record<string, ComponentType<Still>> = {
  notadegen: MatchPicture,
  'basketball-all-net-ai': ShotPicture,
  jutsunami: (still) => <ClonePicture game {...still} />,
};

/** Each project owns one play wherever it appears. */
export const projectPlay = (slug: string): Play => PLAYS[slug] ?? 'pitch';

/**
 * The main picture or clip for a project, with its caption. With `linked`, the picture opens the case study
 * and grows into the one at the top of it.
 */
export function ProjectMedia({
  project,
  sizes,
  linked = false,
}: {
  project: ProjectEntry;
  sizes: string;
  linked?: boolean;
}) {
  const path = `/projects/${project.slug}`;
  const link = linked ? { href: path, label: `${project.title} case study` } : undefined;
  const Moving = PICTURES[project.slug];
  const still = Moving && <Moving poster={project.image} sizes={sizes} eager={!linked} />;
  const picture = still ? (
    <span className={`picture relative block ${project.slug === 'notadegen' ? 'aspect-[1590/766]' : 'aspect-video'}`}>
      {still}
    </span>
  ) : (
    <Image
      src={project.image}
      alt={project.mediaCaption ?? `${project.title} screenshot`}
      width={1590}
      height={766}
      sizes={sizes}
      loading={linked ? 'lazy' : 'eager'}
      className="picture block w-full"
    />
  );
  return (
    <figure>
      <GrowingPicture path={path}>
        <div>
          {project.video ? (
            <Clip
              src={project.video}
              poster={project.image}
              label={`${project.title} demo`}
              sizes={sizes}
              className="aspect-video"
              link={link}
              eager={!linked}
              picture={still}
            />
          ) : link ? (
            // The text beside it has the same link, so the keyboard skips this one
            <Link href={link.href} aria-label={link.label} tabIndex={-1} className="block">
              {picture}
            </Link>
          ) : (
            picture
          )}
        </div>
      </GrowingPicture>
      {project.mediaCaption && (
        <figcaption className="caption mt-3 max-w-[75ch]">{project.mediaCaption}</figcaption>
      )}
    </figure>
  );
}

/** Log loss on the historical Champions League test. Same figures as the project's results. */
function LossTable() {
  const { logLoss, testMatches, testSeasons } = stats.notadegen;
  const rows = [
    ['Poisson', logLoss.poisson],
    ['Dixon-Coles', logLoss.dixonColes],
    ['Elo', logLoss.elo],
    ['League-average baseline', logLoss.baseline],
  ];
  return (
    <table className="w-full border-collapse text-left tabular-nums">
      <caption className="caption pb-3 text-left">
        Log loss over {testMatches} Champions League matches, {testSeasons}. Lower is better.
      </caption>
      <tbody className="font-sans">
        {rows.map(([name, loss], i) => (
          <tr key={name} className="border-t border-current">
            <th scope="row" className={`py-2.5 text-xl ${i < 3 ? 'font-bold' : 'font-normal'}`}>
              {name}
            </th>
            <td className={`text-right text-3xl ${i < 3 ? 'font-extrabold' : 'font-normal'}`}>{loss}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A second exhibit drawn from the project's own results. */
export function ProjectExhibit({ slug }: { slug: string }) {
  if (slug === 'notadegen')
    return (
      <div className="space-y-16 md:space-y-24">
        <AskClaude />
        <section aria-labelledby="beat-my-model" className="panel on-pine">
          <h2 id="beat-my-model" className="wide size-project">
            Beat my model
          </h2>
          <p className="lead mb-10 mt-4 max-w-[52ch]">
            It got this October match badly wrong, so you have a real shot. This is a look back that uses only earlier
            results, not a live forecast. <a href="/notadegen">Call more matches</a>
          </p>
          <ForecastGame />
        </section>
        <div className="grid gap-x-6 md:grid-cols-12">
          <div className="md:col-span-7 md:col-start-6">
            <LossTable />
          </div>
        </div>
      </div>
    );
  if (slug === 'basketball-all-net-ai') return <ShotLog />;
  if (slug === 'jutsunami') return <DuelMap />;
  return null;
}
