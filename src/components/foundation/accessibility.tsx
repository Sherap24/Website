import type { HTMLAttributes, ReactNode } from 'react';

interface SkipLinkProps {
  children?: ReactNode;
  targetId?: string;
}

/** A keyboard-visible route past repeated navigation. */
export function SkipLink({
  children = 'Skip to main content',
  targetId = 'main-content',
}: SkipLinkProps) {
  return (
    <a
      href={`#${targetId}`}
      className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-md bg-[rgb(var(--color-text-primary))] px-4 py-3 font-medium text-[rgb(var(--color-bg-primary))] shadow-lg transition-transform duration-150 focus:translate-y-0 motion-reduce:transition-none"
    >
      {children}
    </a>
  );
}

interface VisuallyHiddenProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
}

/** Keeps explanatory text available to assistive technology. */
export function VisuallyHidden({
  children,
  className = '',
  ...props
}: VisuallyHiddenProps) {
  return (
    <span
      className={`absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)] ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
