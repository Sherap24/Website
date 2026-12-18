import type { Metadata } from 'next';
import { siteData } from '@/content/siteData';
import { AboutHero } from '@/components/about/AboutHero';
import { LifeMoments } from '@/components/about/LifeMoments';
import { AboutFocus } from '@/components/about/AboutFocus';
import { AboutCta } from '@/components/about/AboutCta';

export const metadata: Metadata = {
  title: 'About',
  description: siteData.about.subtitle,
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <AboutHero />
      <LifeMoments />
      <AboutFocus />
      <AboutCta />
    </>
  );
}
