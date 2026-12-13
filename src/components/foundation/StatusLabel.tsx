import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

type StatusTone =
  | 'neutral'
  | 'research'
  | 'systems'
  | 'evidence'
  | 'context'
  | 'success'
  | 'caution';

const toneStyles: Record<StatusTone, CSSProperties> = {
  neutral: {
    borderColor: 'var(--ro-color-border-strong, rgb(60 68 86))',
    color: 'var(--ro-color-text-secondary, rgb(167 173 187))',
  },
  research: {
    borderColor: 'var(--ro-color-accent-research, rgb(125 134 201))',
    color: 'var(--ro-color-accent-research, rgb(156 163 225))',
  },
  systems: {
    borderColor: 'var(--ro-color-accent-systems, rgb(201 111 91))',
    color: 'var(--ro-color-accent-systems, rgb(220 138 117))',
  },
  evidence: {
    borderColor: 'var(--ro-color-accent-evidence, rgb(214 179 106))',
    color: 'var(--ro-color-accent-evidence, rgb(231 199 132))',
  },
  context: {
    borderColor: 'var(--ro-color-accent-context, rgb(111 165 142))',
    color: 'var(--ro-color-accent-context, rgb(139 190 168))',
  },
  success: {
    borderColor: 'var(--ro-color-accent-success, rgb(52 211 153))',
    color: 'var(--ro-color-accent-success, rgb(110 231 183))',
  },
  caution: {
    borderColor: 'var(--ro-color-accent-warning, rgb(251 191 36))',
    color: 'var(--ro-color-accent-warning, rgb(252 211 77))',
  },
};

interface StatusLabelProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: StatusTone;
}

/**
 * Text is required so research lifecycle and output status are never conveyed
 * by color alone. Tone describes context; it does not change the wording.
 */
export function StatusLabel({
  children,
  className = '',
  style,
  tone = 'neutral',
  ...props
}: StatusLabelProps) {
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none ${className}`}
      style={{ ...toneStyles[tone], ...style }}
      {...props}
    >
      {children}
    </span>
  );
}
