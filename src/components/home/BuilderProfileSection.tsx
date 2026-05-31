'use client';

import { motion } from 'motion/react';

const stats = [
  {
    label: 'Systems Thinking',
    value: 92,
    note: 'Designing ML systems that survive production reality.',
  },
  {
    label: 'Execution',
    value: 88,
    note: 'Shipping working systems, not just notebooks.',
  },
  {
    label: 'Communication',
    value: 95,
    note: 'National debate champion level clarity.',
  },
  {
    label: 'Research Depth',
    value: 85,
    note: 'Mathematics + ML exploration and experimentation.',
  },
];

export function BuilderProfileSection() {
  return (
    <section className="section-atmosphere container-custom py-14 md:py-20">
      <div className="mb-8 rounded-[2rem] border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/60 px-6 py-6 backdrop-blur-sm md:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
              Current Objective
            </p>
            <p className="mt-2 text-xl font-semibold text-[rgb(var(--color-text-primary))]">
              Inspect selected systems and featured work
            </p>
          </div>

          <div className="flex items-center gap-4 md:min-w-[280px]">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[66%] rounded-full bg-accent" />
            </div>
            <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))]/70 px-4 py-2 text-sm text-[rgb(var(--color-text-secondary))]">
              Active
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="max-w-2xl">
          <p className="mb-4 text-xs uppercase tracking-[0.26em] text-[rgb(var(--color-text-secondary))]">
            Character Sheet
          </p>
          <h2 className="heading-display text-4xl md:text-6xl">
            The Builder Profile
          </h2>
          <p className="mt-6 max-w-xl text-lg leading-9 text-[rgb(var(--color-text-secondary))]">
            A snapshot of how I approach systems, teams, and problem solving.
            These aren’t self-ratings — they reflect the types of environments
            and challenges where I do my best work.
          </p>
        </div>

        <motion.div
          whileHover={{ y: -4, rotateX: 1.2, rotateY: -1.2 }}
          transition={{ duration: 0.3 }}
          className="glass-panel-dark glass-sheen glass-edge p-8 md:p-10"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div className="space-y-8">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="mb-3 flex items-center justify-between gap-4">
                  <h3 className="text-xl font-semibold text-white">{stat.label}</h3>
                  <span className="text-3xl text-white/65">{stat.value}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-white/12">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${stat.value}%` }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full bg-accent"
                  />
                </div>
                <p className="mt-3 text-lg leading-7 text-white/60">{stat.note}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
