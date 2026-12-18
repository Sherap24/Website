import type { Metadata } from 'next';
import { ArcsSection } from '@/components/home/ArcsSection';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Basketball All Net AI, NotADegen and Jutsunami: a shot-tracking app, a football forecaster and a webcam gesture demo, with results and limits.',
};

export default function ProjectsPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden">
        <div className="speedlines -z-10 opacity-70" aria-hidden />
        <div className="container-custom pb-16 pt-16 md:pb-20 md:pt-24">
          <h1 className="heading-display text-[clamp(3.4rem,9vw,7.5rem)] uppercase">Projects</h1>
          <p className="mt-5 max-w-[58ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
            Each case study covers what the project does, how it is built, how it was tested and what does not work yet.
          </p>
        </div>
      </header>
      <ArcsSection showHeader={false} />
    </>
  );
}
