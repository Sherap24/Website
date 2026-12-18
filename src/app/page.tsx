import { HeroTitleCard } from '@/components/home/HeroTitleCard';
import { ArcsSection } from '@/components/home/ArcsSection';
import { ResearchTeasers } from '@/components/home/ResearchTeasers';
import { TrophyCase } from '@/components/home/TrophyCase';
import { ContactCta } from '@/components/home/ContactCta';

export default function HomePage() {
  return (
    <>
      <HeroTitleCard />
      <ArcsSection />
      <ResearchTeasers />
      <TrophyCase />
      <ContactCta />
    </>
  );
}
