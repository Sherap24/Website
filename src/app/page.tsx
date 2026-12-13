import { HeroTitleCard } from '@/components/home/HeroTitleCard';
import { ArcsSection } from '@/components/home/ArcsSection';
import { TrophyCase } from '@/components/home/TrophyCase';
import { ResearchTeasers } from '@/components/home/ResearchTeasers';
import { ContactCta } from '@/components/home/ContactCta';

export default function HomePage() {
  return (
    <>
      <HeroTitleCard />
      <ArcsSection />
      <TrophyCase />
      <ResearchTeasers />
      <ContactCta />
    </>
  );
}
