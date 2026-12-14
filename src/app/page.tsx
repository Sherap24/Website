import { HeroTitleCard } from '@/components/home/HeroTitleCard';
import { StartHere } from '@/components/home/StartHere';
import { ArcsSection } from '@/components/home/ArcsSection';
import { TrophyCase } from '@/components/home/TrophyCase';
import { ResearchTeasers } from '@/components/home/ResearchTeasers';
import { ContactCta } from '@/components/home/ContactCta';

export default function HomePage() {
  return (
    <>
      <HeroTitleCard />
      <StartHere />
      <ResearchTeasers />
      <ArcsSection />
      <TrophyCase />
      <ContactCta />
    </>
  );
}
