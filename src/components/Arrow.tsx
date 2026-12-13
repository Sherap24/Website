const PATHS = {
  right: 'M3 8h10M9 4l4 4-4 4',
  down: 'M8 3v10M4 9l4 4 4-4',
  out: 'M5 11l6-6M6 5h5v5',
  left: 'M13 8H3M7 4L3 8l4 4',
} as const;

/** Stroke arrow that nudges toward where it points when its link is hovered. */
export function Arrow({ dir = 'right', className = '' }: { dir?: keyof typeof PATHS; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="square"
      className={`arrow-nudge arrow-nudge--${dir} inline-block align-[-0.125em] h-[0.95em] w-[0.95em] shrink-0 ${className}`}
    >
      <path d={PATHS[dir]} />
    </svg>
  );
}
