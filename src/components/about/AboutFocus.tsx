import { Badge } from '@/components/Badge';
import { siteData } from '@/content/siteData';

export function AboutFocus() {
  const { currentFocus, technicalAreas } = siteData.about;

  return (
    <>
      <section className="border-t border-[rgb(var(--color-border))] py-12 md:py-16">
        <div className="container-custom">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
              Right now
            </p>
            <h2 className="heading-display text-2xl md:text-3xl">Current focus</h2>
            <p className="mt-3 text-[rgb(var(--color-text-secondary))]">
              What I&apos;m researching, building, and learning right now.
            </p>
          </div>

          <ul className="grid gap-4 md:grid-cols-3">
            {currentFocus.map((focus) => (
              <li
                key={focus}
                className="card card-hover flex gap-4 p-5 md:p-6"
              >
                <span
                  className="mt-0.5 inline-block h-2 w-2 shrink-0 rounded-full bg-research"
                  aria-hidden
                />
                <p className="text-sm leading-6 text-[rgb(var(--color-text-primary))] md:text-[0.95rem]">
                  {focus}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-12 md:pb-16">
        <div className="container-custom">
          <div className="mb-8 max-w-2xl">
            <p className="mb-2 text-xs uppercase tracking-[0.22em] text-[rgb(var(--color-text-secondary))]">
              Technical depth
            </p>
            <h2 className="heading-display text-2xl md:text-3xl">Areas I work in</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {technicalAreas.map((area) => (
              <div key={area.title} className="card p-6">
                <h3 className="mb-4 text-lg font-semibold">{area.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {area.skills.map((skill) => (
                    <Badge key={skill}>{skill}</Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
