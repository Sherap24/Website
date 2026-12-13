/**
 * Semantic token contract for the Research Observatory design system.
 *
 * Color values intentionally remain CSS custom-property references so palette
 * tuning and contrast verification can happen without changing component APIs.
 * Nothing in the current application imports this module yet.
 */
export const colorTokens = {
  surface: {
    canvas: 'var(--ro-color-surface-canvas)',
    raised: 'var(--ro-color-surface-raised)',
    inset: 'var(--ro-color-surface-inset)',
    overlay: 'var(--ro-color-surface-overlay)',
  },
  text: {
    primary: 'var(--ro-color-text-primary)',
    secondary: 'var(--ro-color-text-secondary)',
    muted: 'var(--ro-color-text-muted)',
    inverse: 'var(--ro-color-text-inverse)',
  },
  border: {
    subtle: 'var(--ro-color-border-subtle)',
    strong: 'var(--ro-color-border-strong)',
  },
  focus: 'var(--ro-color-focus)',
  accent: {
    research: 'var(--ro-color-accent-research)',
    systems: 'var(--ro-color-accent-systems)',
    evidence: 'var(--ro-color-accent-evidence)',
    context: 'var(--ro-color-accent-context)',
    neutral: 'var(--ro-color-accent-neutral)',
    danger: 'var(--ro-color-accent-danger)',
    success: 'var(--ro-color-accent-success)',
    warning: 'var(--ro-color-accent-warning)',
  },
} as const;

export const spaceTokens = {
  1: '0.25rem',
  2: '0.5rem',
  3: '0.75rem',
  4: '1rem',
  5: '1.5rem',
  6: '2rem',
  7: '3rem',
  8: '4rem',
  9: '5rem',
  10: '7rem',
  11: '9rem',
} as const;

export const layoutTokens = {
  content: {
    wide: '80rem',
    standard: '65rem',
    prose: '70ch',
    artifact: '70rem',
  },
  viewportGutter: {
    compact: '1rem',
    medium: '1.5rem',
    spacious: 'clamp(2rem, 3vw, 3rem)',
  },
} as const;

export const typeTokens = {
  displayXl: 'clamp(2.5rem, 6vw, 4.5rem)',
  displayLg: 'clamp(2.25rem, 5vw, 3.5rem)',
  heading1: 'clamp(1.875rem, 4vw, 2.75rem)',
  heading2: 'clamp(1.5rem, 3vw, 2rem)',
  heading3: 'clamp(1.1875rem, 2vw, 1.5rem)',
  bodyLg: 'clamp(1.125rem, 1.5vw, 1.25rem)',
  body: 'clamp(1rem, 1.2vw, 1.125rem)',
  bodySm: 'clamp(0.875rem, 1vw, 1rem)',
  label: 'clamp(0.75rem, 0.9vw, 0.875rem)',
  code: 'clamp(0.8125rem, 0.9vw, 0.9375rem)',
} as const;

export const motionTokens = {
  instant: '80ms',
  fast: '140ms',
  standard: '240ms',
  reveal: '500ms',
  ambient: '10s',
} as const;

export type ContentWidth = keyof typeof layoutTokens.content;
export type AccentRole = keyof typeof colorTokens.accent;
