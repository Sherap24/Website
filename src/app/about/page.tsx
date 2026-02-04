import type { Metadata } from 'next';
import Image from 'next/image';
import { siteData } from '@/content/siteData';
import { SectionHeader } from '@/components/SectionHeader';
import { Badge } from '@/components/Badge';

export const metadata: Metadata = {
  title: 'About',
  description: 'Background, interests, and what drives me to build intelligent systems.',
};

export default function AboutPage() {
  return (
    <div className="container-custom py-12">
      {/* Hero */}
      <section className="py-8">
        <div className="grid md:grid-cols-5 gap-12 items-start">
          {/* Image */}
          <div className="md:col-span-2">
            <div className="relative aspect-square max-w-md mx-auto rounded-2xl overflow-hidden border-2 border-accent/20">
              <Image
                src={siteData.personal.headshot}
                alt={siteData.personal.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 40vw"
              />
            </div>
          </div>

          {/* Bio */}
          <div className="md:col-span-3 space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{siteData.personal.name}</h1>
              <p className="text-xl text-accent">{siteData.personal.tagline}</p>
            </div>

            <div className="prose prose-lg max-w-none text-[rgb(var(--color-text-secondary))]">
              {siteData.about.bio.split('\n\n').map((paragraph, index) => (
                <p key={index} className="mb-4">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-4">
              <a href="/contact" className="btn-primary">
                Let's Talk
              </a>
              <a
                href={siteData.personal.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                GitHub
              </a>
              <a
                href={siteData.personal.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Current Focus */}
      <section className="py-20">
        <SectionHeader
          title="Current Focus"
          subtitle="What I'm building and learning right now."
        />

        <div className="grid md:grid-cols-3 gap-6">
          {siteData.about.currentFocus.map((focus, index) => (
            <div key={index} className="card p-6">
              <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <p className="font-medium">{focus}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Skills & Interests */}
      <section className="py-12">
        <SectionHeader title="Technical Areas" />

        <div className="grid md:grid-cols-2 gap-8">
          {/* ML/AI */}
          <div className="card p-6">
            <h3 className="font-bold text-lg mb-4">Machine Learning & AI</h3>
            <div className="flex flex-wrap gap-2">
              {[
                'Probabilistic Modeling',
                'Deep Learning',
                'Computer Vision',
                'NLP',
                'Monte Carlo Simulation',
                'PyTorch',
                'Embeddings',
                'Vector Search',
              ].map((skill) => (
                <Badge key={skill}>{skill}</Badge>
              ))}
            </div>
          </div>

          {/* Engineering */}
          <div className="card p-6">
            <h3 className="font-bold text-lg mb-4">Engineering & Tools</h3>
            <div className="flex flex-wrap gap-2">
              {[
                'Python',
                'TypeScript',
                'Real-time Systems',
                'Data Analysis',
                'Production ML',
                'System Design',
                'API Development',
              ].map((skill) => (
                <Badge key={skill}>{skill}</Badge>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Beyond Code */}
      <section className="py-12">
        <SectionHeader title="Beyond Code" />

        <div className="grid md:grid-cols-3 gap-6">
          <div className="card p-6">
            <h3 className="font-bold text-lg mb-3">🏆 Competition</h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              2× National Debate Champion. I love the thrill of competition and proving 
              systems work under pressure.
            </p>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-lg mb-3">🔬 Research</h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              Presented research on particle physics (X-17 boson search) and biosignal 
              analysis for ADHD triage.
            </p>
          </div>

          <div className="card p-6">
            <h3 className="font-bold text-lg mb-3">🤝 Leadership</h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))]">
              Resident Advisor supporting 100+ residents. Led teams to optimize million-dollar 
              resource allocations.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12">
        <div className="card p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Want to build something together?</h2>
          <p className="text-[rgb(var(--color-text-secondary))] mb-6 max-w-2xl mx-auto">
            I'm looking for AI/ML internships where I can ship production systems and 
            work with teams solving real problems. Let's talk.
          </p>
          <a href="/contact" className="btn-primary">
            Get in Touch
          </a>
        </div>
      </section>
    </div>
  );
}
