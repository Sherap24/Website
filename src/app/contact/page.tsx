import type { Metadata } from 'next';
import { siteData } from '@/content/siteData';
import { SectionHeader } from '@/components/SectionHeader';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch for AI/ML opportunities, collaborations, or just to chat.',
};

export default function ContactPage() {
  return (
    <div className="container-custom py-12">
      <section className="py-8 max-w-4xl mx-auto">
        <SectionHeader
          title="Get in Touch"
          subtitle="Looking for AI/ML internship opportunities or interesting collaborations. Let's talk."
        />

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="card p-6">
              <h3 className="font-bold text-lg mb-4">Direct Contact</h3>
              <div className="space-y-4">
                <a
                  href={`mailto:${siteData.personal.email}`}
                  className="flex items-center gap-3 text-[rgb(var(--color-text-secondary))] hover:text-accent transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[rgb(var(--color-text-primary))]">
                      Email
                    </p>
                    <p className="text-sm">{siteData.personal.email}</p>
                  </div>
                </a>

                <a
                  href={siteData.personal.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[rgb(var(--color-text-secondary))] hover:text-accent transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[rgb(var(--color-text-primary))]">
                      LinkedIn
                    </p>
                    <p className="text-sm">Connect with me</p>
                  </div>
                </a>

                <a
                  href={siteData.personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[rgb(var(--color-text-secondary))] hover:text-accent transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[rgb(var(--color-text-primary))]">
                      GitHub
                    </p>
                    <p className="text-sm">Check out my code</p>
                  </div>
                </a>
              </div>
            </div>

            <div className="card p-6">
              <h3 className="font-bold text-lg mb-3">Availability</h3>
              <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-3">
                Currently seeking AI/ML internship opportunities for Summer 2026.
              </p>
              <p className="text-sm text-[rgb(var(--color-text-secondary))]">
                I typically respond within 24 hours. For urgent matters, LinkedIn is fastest.
              </p>
            </div>
          </div>

          {/* Contact Form Alternative (mailto for now) */}
          <div className="card p-6">
            <h3 className="font-bold text-lg mb-4">Quick Message</h3>
            <p className="text-sm text-[rgb(var(--color-text-secondary))] mb-6">
              The easiest way to reach me is via email. Click below to open your email client.
            </p>
            
            <a
              href={`mailto:${siteData.personal.email}?subject=Hello from your portfolio&body=Hi Asahi,%0D%0A%0D%0AI'm reaching out regarding...`}
              className="btn-primary w-full"
            >
              Send Email
            </a>

            <div className="mt-6 p-4 bg-accent/5 border border-accent/20 rounded-lg">
              <p className="text-sm font-medium mb-2">📧 Alternative Form Setup</p>
              <p className="text-xs text-[rgb(var(--color-text-secondary))]">
                To add a custom contact form, integrate with services like:
              </p>
              <ul className="text-xs text-[rgb(var(--color-text-secondary))] mt-2 space-y-1">
                <li>• Formspree (formspree.io)</li>
                <li>• Basin (usebasin.com)</li>
                <li>• Web3Forms (web3forms.com)</li>
              </ul>
              <p className="text-xs text-[rgb(var(--color-text-secondary))] mt-2">
                Update the form action endpoint in this file.
              </p>
            </div>
          </div>
        </div>

        {/* What I'm Looking For */}
        <div className="mt-12 card p-8">
          <h2 className="text-2xl font-bold mb-4">What I'm Looking For</h2>
          <div className="grid md:grid-cols-2 gap-6 text-[rgb(var(--color-text-secondary))]">
            <div>
              <h3 className="font-bold text-[rgb(var(--color-text-primary))] mb-2">
                Ideal Opportunities
              </h3>
              <ul className="space-y-2 text-sm">
                <li>→ AI/ML internships at startups or research labs</li>
                <li>→ Building production ML systems that ship</li>
                <li>→ Working with teams solving real problems</li>
                <li>→ Opportunities to own projects end-to-end</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-[rgb(var(--color-text-primary))] mb-2">
                What I Bring
              </h3>
              <ul className="space-y-2 text-sm">
                <li>→ Experience shipping production ML systems</li>
                <li>→ Strong communication (debate champion background)</li>
                <li>→ Competitive drive (proven in tournaments)</li>
                <li>→ Ability to explain technical concepts clearly</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
