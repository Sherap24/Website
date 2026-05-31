import { HeroSplit } from '@/components/home/HeroSplit';
import { ProjectTeasers } from '@/components/home/ProjectTeasers';
import { ProofStrip } from '@/components/home/ProofStrip';

// Homepage V2: HeroSplit → ProjectTeasers → ProofStrip (see handover.md)
export default function HomePage() {
  return (
    <div className="pb-10 md:pb-14">
      <HeroSplit />
      <ProjectTeasers />
      <ProofStrip />
    </div>
  );
}
