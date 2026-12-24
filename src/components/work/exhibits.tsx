import Image from 'next/image';
import Link from 'next/link';
import { stats } from '@/content/stats';
import type { ProjectEntry } from '@/content/types';
import type { Ground } from '@/components/site/Shell';
import { Clip } from './Clip';
import { GrowingPicture } from './GrowingPicture';
import { ShotPicture } from './ShotPicture';
import { ShotLog } from './ShotLog';
import { SignStrip } from './SignStrip';

const GROUNDS: Record<string, Ground> = {
  notadegen: 'pine',
  'basketball-all-net-ai': 'navy',
  jutsunami: 'plum',
};

/** Each project owns one colour wherever it appears. */
export const projectGround = (slug: string): Ground => GROUNDS[slug] ?? 'pink';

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
  const picture = (
    <Image
      src={project.image}
      alt={project.mediaCaption ?? `${project.title} screenshot`}
      width={1590}
      height={766}
      sizes={sizes}
      loading={linked ? 'lazy' : 'eager'}
      className="block w-full"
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
              picture={
                project.slug === 'basketball-all-net-ai' ? (
                  <ShotPicture poster={project.image} sizes={sizes} eager={!linked} />
                ) : undefined
              }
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
      {(project.demoCaption ?? project.mediaCaption) && (
        <figcaption className="caption mt-3 max-w-[75ch]">{project.demoCaption ?? project.mediaCaption}</figcaption>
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
      <div className="grid gap-x-6 md:grid-cols-12">
        <div className="md:col-span-7 md:col-start-6">
          <LossTable />
        </div>
      </div>
    );
  if (slug === 'basketball-all-net-ai') return <ShotLog />;
  if (slug === 'jutsunami') return <SignStrip />;
  return null;
}
