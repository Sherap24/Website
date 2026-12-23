import Image from 'next/image';
import { stats } from '@/content/stats';
import type { ProjectEntry } from '@/content/types';
import type { Ground } from '@/components/site/Shell';
import { Clip } from './Clip';
import { ShotLog } from './ShotLog';
import { SignStrip } from './SignStrip';

const GROUNDS: Record<string, Ground> = {
  notadegen: 'pine',
  'basketball-all-net-ai': 'navy',
  jutsunami: 'plum',
};

/** Each project owns one colour wherever it appears. */
export const projectGround = (slug: string): Ground => GROUNDS[slug] ?? 'pink';

/** The main picture or clip for a project, with its caption. */
export function ProjectMedia({ project, sizes }: { project: ProjectEntry; sizes: string }) {
  return (
    <figure>
      {project.video ? (
        <Clip
          src={project.video}
          poster={project.image}
          label={`${project.title} demo`}
          sizes={sizes}
          className="aspect-video"
        />
      ) : (
        <Image
          src={project.image}
          alt={project.mediaCaption ?? `${project.title} screenshot`}
          width={1590}
          height={766}
          sizes={sizes}
          className="block w-full"
        />
      )}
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
