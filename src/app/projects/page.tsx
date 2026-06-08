import type { Metadata } from 'next';
import { getAllProjects, siteData } from '@/content/siteData';
import { ProjectGrid } from '@/components/ProjectGrid';
import { SectionHeader } from '@/components/SectionHeader';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'ML systems and intelligent applications built for production and impact.',
};

export default function ProjectsPage() {
  return (
    <div className="container-custom py-12">
      <section className="py-8">
        <SectionHeader
          title="All Projects"
          subtitle="Production ML systems, competitive predictors, and real-time AI applications."
        />
        
        <ProjectGrid projects={getAllProjects()} />
      </section>

      {/* Additional Context */}
      <section className="py-12">
        <div className="card p-8 max-w-3xl mx-auto">
          <h3 className="text-xl font-bold mb-4">Building in Public</h3>
          <p className="text-[rgb(var(--color-text-secondary))] mb-4">
            Every project here started with a real problem and ended with working code. 
            I focus on building systems that deliver measurable impact, whether that's 
            prediction accuracy, inference speed, or scale.
          </p>
          <p className="text-[rgb(var(--color-text-secondary))]">
            All code is open source on{' '}
            <a
              href={siteData.personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-primary"
            >
              GitHub
            </a>
            . Feel free to explore, fork, or reach out with questions.
          </p>
        </div>
      </section>
    </div>
  );
}
