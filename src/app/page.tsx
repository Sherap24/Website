import Link from 'next/link';
import Image from 'next/image';
import { siteData } from '@/content/siteData';
import { ProjectGrid } from '@/components/ProjectGrid';
import { SectionHeader } from '@/components/SectionHeader';
import { Badge } from '@/components/Badge';

export default function HomePage() {
  const featuredProjects = siteData.projects.filter((p) => p.featured);

  return (
    <div className="container-custom py-12">
      {/* Hero Section */}
      <section className="min-h-[80vh] flex flex-col justify-center py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Column - Text */}
          <div className="space-y-6 animate-fade-in">
            <div className="space-y-2">
              <p className="text-accent font-medium">
                Hey, I'm {siteData.personal.name}
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                {siteData.personal.headline}
              </h1>
            </div>
            
            <p className="text-xl text-[rgb(var(--color-text-secondary))] leading-relaxed">
              {siteData.personal.intro}
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <Link href="/resume" className="btn-primary">
                View Resume
              </Link>
              <Link href="/projects" className="btn-secondary">
                See Projects
              </Link>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div>
                <p className="text-2xl font-bold text-accent">3</p>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Production Systems
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">2×</p>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                  National Champion
                </p>
              </div>
              <div>
                <p className="text-2xl font-bold text-accent">1K+</p>
                <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                  Articles/Day
                </p>
              </div>
            </div>
          </div>

          {/* Right Column - Image */}
          <div className="relative animate-slide-up">
            <div className="relative aspect-square max-w-md mx-auto">
              <div className="absolute inset-0 bg-gradient-to-br from-accent to-accent-dark rounded-2xl opacity-20 blur-3xl" />
              <div className="relative aspect-square rounded-2xl overflow-hidden border-2 border-accent/20">
                <Image
                  src={siteData.personal.headshot}
                  alt={siteData.personal.name}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-20">
        <SectionHeader
          title="Featured Work"
          subtitle="Production systems that solve real problems with measurable impact."
        />
        <ProjectGrid projects={featuredProjects} />
        
        <div className="text-center mt-12">
          <Link href="/projects" className="btn-secondary">
            View All Projects →
          </Link>
        </div>
      </section>

      {/* Key Achievements Preview */}
      <section className="py-20">
        <SectionHeader
          title="Recent Highlights"
          subtitle="Competition wins, research, and leadership."
        />
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {siteData.achievements.slice(0, 3).map((achievement, index) => (
            <div key={index} className="card p-6">
              <Badge variant="accent">{achievement.category}</Badge>
              <h3 className="font-bold text-lg mt-4 mb-2">
                {achievement.title}
              </h3>
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                {achievement.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center mt-12">
          <Link href="/resume" className="link-primary text-lg">
            See full resume →
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="card p-12 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Let's build something together
          </h2>
          <p className="text-lg text-[rgb(var(--color-text-secondary))] mb-8 max-w-2xl mx-auto">
            Looking for AI/ML internships where I can ship intelligent systems that create real impact.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/contact" className="btn-primary">
              Get in Touch
            </Link>
            <a
              href={siteData.personal.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              View GitHub
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
