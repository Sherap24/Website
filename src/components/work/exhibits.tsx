import Image from 'next/image';
import type { ProjectEntry } from '@/content/types';
import type { Ground } from '@/components/site/Shell';
import { Clip } from './Clip';
import { ShotLog } from './ShotLog';
import { SignStrip } from './SignStrip';

const GROUNDS: Record<string, Ground> = {
  notadegen: 'pine',
  'basketball-all-net-ai': 'maple',
  jutsunami: 'ice',
};

/** Each project owns one colour wherever it appears. */
export const projectGround = (slug: string): Ground => GROUNDS[slug] ?? 'pink';

/** The main picture or clip for a project, with its caption. */
export function ProjectMedia({
  project,
  sizes,
  dimensions = [2880, 1800],
}: {
  project: ProjectEntry;
  sizes: string;
  dimensions?: [width: number, height: number];
}) {
  return (
    <figure>
      {project.video ? (
        <Clip
          src={project.video}
          poster={project.image}
          label={`${project.title} demo`}
          sizes={sizes}
          className={project.slug === 'jutsunami' ? 'aspect-[4/3]' : 'aspect-[848/478]'}
        />
      ) : (
        <Image
          src={project.image}
          alt={project.mediaCaption ?? `${project.title} screenshot`}
          width={dimensions[0]}
          height={dimensions[1]}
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
  const rows = [
    ['Poisson', '0.930'],
    ['Dixon-Coles', '0.930'],
    ['Elo', '0.937'],
    ['League-average baseline', '1.009'],
  ];
  return (
    <table className="w-full border-collapse text-left tabular-nums">
      <caption className="caption pb-3 text-left">
        Log loss over 376 Champions League matches, 2024/25 and 2025/26. Lower is better.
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
