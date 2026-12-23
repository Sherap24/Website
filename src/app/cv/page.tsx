import { Shell } from '@/components/site/Shell';
import { pageMetadata } from '@/content/pageMetadata';
import { Documents } from './Documents';
import { Gallery } from './Gallery';

export const metadata = pageMetadata({
  title: 'Résumé & CV',
  description:
    'A small museum of my degrees, research, projects, work and trophies, with the résumé and academic CV to preview or download.',
  path: '/cv',
});

export default function CvPage() {
  return (
    <Shell current="/cv">
      <header className="wrap grid gap-x-6 gap-y-8 pb-10 pt-8 md:pb-12 md:pt-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-6">
          <h1 className="wide text-[clamp(2.3rem,7vw,6.5rem)]">Résumé</h1>
          <p className="lead mt-5 max-w-[34ch]">Stroll through it below, or take the paper version with you.</p>
        </div>
        <div className="lg:col-span-6">
          <Documents />
        </div>
      </header>
      <Gallery />
    </Shell>
  );
}
