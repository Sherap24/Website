import { HeroSplit } from '@/components/home/HeroSplit';
import { FeaturedPair } from '@/components/home/FeaturedPair';
import { ResearchTeasers } from '@/components/home/ResearchTeasers';
import { SystemsShowcase } from '@/components/home/SystemsShowcase';
import { MethodsStrip } from '@/components/home/MethodsStrip';
import { EducationEvidence } from '@/components/home/EducationEvidence';
import { ContactCta } from '@/components/home/ContactCta';

export default function HomePage() {
  return (
    <div className="pb-6 md:pb-10">
      <HeroSplit />
      <FeaturedPair />
      <ResearchTeasers />
      <SystemsShowcase />
      <MethodsStrip />
      <EducationEvidence />
      <ContactCta />
    </div>
  );
}
