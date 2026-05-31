'use client';

import { motion } from 'motion/react';

type ObjectiveBarProps = {
  objective?: string;
  status?: string;
};

export function ObjectiveBar({
  objective = 'Establish credibility',
  status = 'In progress',
}: ObjectiveBarProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut', delay: 0.05 }}
      className="container-custom"
    >
      <div className="mb-6 rounded-2xl border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-primary))]/90 px-4 py-4 shadow-[0_10px_30px_rgba(15,23,42,0.05)] backdrop-blur md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <p className="mb-1 text-[11px] uppercase tracking-[0.24em] text-[rgb(var(--color-text-secondary))]">
              Current Objective
            </p>
            <p className="truncate text-sm font-medium text-[rgb(var(--color-text-primary))] md:text-base">
              {objective}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-2 w-28 overflow-hidden rounded-full bg-[rgb(var(--color-border))]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '68%' }}
                transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                className="h-full rounded-full bg-accent"
              />
            </div>

            <span className="rounded-full border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg-secondary))] px-3 py-1 text-xs text-[rgb(var(--color-text-secondary))]">
              {status}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}