'use client';

import { motion } from 'motion/react';

const stats = [
  {
    label: 'Systems Thinking',
    value: 92,
    description: 'Designing ML systems that survive production reality.',
  },
  {
    label: 'Execution',
    value: 88,
    description: 'Shipping working systems, not just notebooks.',
  },
  {
    label: 'Communication',
    value: 95,
    description: 'National debate champion level clarity.',
  },
  {
    label: 'Research Depth',
    value: 85,
    description: 'Mathematics + ML exploration and experimentation.',
  },
];

export function RpgStatsCard() {
  return (
    <section className="container-custom py-16 md:py-20">
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">

        <div>
          <p className="mb-3 text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
            Character Sheet
          </p>

          <h2 className="heading-display mb-4 text-3xl md:text-4xl">
            The Builder Profile
          </h2>

          <p className="max-w-xl text-lg text-[rgb(var(--color-text-secondary))]">
            A snapshot of how I approach systems, teams, and problem solving.
            These aren’t self-ratings — they reflect the types of environments
            and challenges where I do my best work.
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))] p-6 shadow-[0_12px_40px_rgba(15,23,42,0.06)] md:p-8">
          <div className="space-y-6">
            {stats.map((stat, index) => (
              <div key={stat.label}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-[rgb(var(--color-text-primary))]">
                    {stat.label}
                  </span>

                  <span className="text-[rgb(var(--color-text-secondary))]">
                    {stat.value}
                  </span>
                </div>

                <div className="mt-2 h-2 w-full rounded-full bg-[rgb(var(--color-border))]">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${stat.value}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: 'easeOut', delay: index * 0.1 }}
                    className="h-full rounded-full bg-accent"
                  />
                </div>

                <p className="mt-2 text-xs text-[rgb(var(--color-text-secondary))]">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}