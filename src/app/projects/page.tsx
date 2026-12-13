import type { Metadata } from 'next';
import { ArcsSection } from '@/components/home/ArcsSection';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'NotADegen, Jutsunami, Basketball All Net AI and more: forecasting, computer vision and data systems with honest evaluation.',
};

export default function ProjectsPage() {
  return (
    <>
      <header className="relative isolate overflow-hidden">
        <div className="speedlines -z-10 opacity-70" aria-hidden />
        <div className="container-custom pb-16 pt-16 md:pb-20 md:pt-24">
          <p className="font-display text-xl text-chakra">Season 2026 · every episode</p>
          <h1 className="heading-display mt-3 text-[clamp(3.4rem,9vw,7.5rem)] uppercase">Projects</h1>
          <p className="mt-5 max-w-[58ch] text-lg leading-8 text-[rgb(var(--color-text-secondary))]">
            Forecasting, computer vision and data systems. Each case study covers the problem, the architecture, the
            trade-offs and what is not proven yet.
          </p>
        </div>
      </header>
      <ArcsSection showHeader={false} />
    </>
  );
}
