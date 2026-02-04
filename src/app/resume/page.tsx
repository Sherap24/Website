import type { Metadata } from 'next';
import { siteData } from '@/content/siteData';
import { SectionHeader } from '@/components/SectionHeader';
import { Badge } from '@/components/Badge';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'Experience, achievements, and skills in ML engineering and AI development.',
};

export default function ResumePage() {
  return (
    <div className="container-custom py-12">
      {/* Header */}
      <section className="py-8">
        <SectionHeader
          title="Resume"
          subtitle="ML engineering experience, competitive achievements, and technical leadership."
        />

        <div className="flex flex-wrap gap-4 mb-8">
          <a
            href={siteData.personal.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
              />
            </svg>
            View PDF
          </a>
          <a
            href={siteData.personal.resumePath}
            download
            className="btn-secondary"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download
          </a>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-8">
        <h2 className="text-2xl font-bold mb-6">Key Highlights</h2>
        <div className="card p-8">
          <ul className="space-y-4">
            {siteData.resumeHighlights.map((highlight, index) => (
              <li key={index} className="flex gap-4">
                <span className="text-accent font-bold">→</span>
                <span className="text-[rgb(var(--color-text-secondary))]">
                  {highlight}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projects Summary */}
      <section className="py-8">
        <h2 className="text-2xl font-bold mb-6">Projects</h2>
        <div className="space-y-4">
          {siteData.projects.map((project) => (
            <div key={project.slug} className="card p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-3">
                <div>
                  <h3 className="font-bold text-lg">{project.title}</h3>
                  <p className="text-sm text-accent">{project.tagline}</p>
                </div>
                <div className="flex gap-2">
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm link-primary"
                    >
                      GitHub
                    </a>
                  )}
                </div>
              </div>
              <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-3">
                {project.description}
              </p>
              <p className="text-sm font-medium text-accent mb-3">
                {project.metrics}
              </p>
              <div className="flex flex-wrap gap-2">
                {project.techTags.map((tag) => (
                  <Badge key={tag}>{tag}</Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Achievements */}
      <section className="py-8">
        <h2 className="text-2xl font-bold mb-6">Achievements & Recognition</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {siteData.achievements.map((achievement, index) => (
            <div key={index} className="card p-6">
              <Badge variant="accent">{achievement.category}</Badge>
              <h3 className="font-bold mt-3 mb-2">{achievement.title}</h3>
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                {achievement.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-8">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Interested in working together?</h2>
          <p className="text-[rgb(var(--color-text-secondary))] mb-6">
            I'm actively seeking AI/ML internship opportunities where I can build intelligent 
            systems that create real impact.
          </p>
          <a href="/contact" className="btn-primary">
            Get in Touch
          </a>
        </div>
      </section>
    </div>
  );
}
