import type { HTMLAttributes, ReactNode } from 'react';

type ContentWidth = 'wide' | 'standard' | 'prose' | 'artifact';

const widthClasses: Record<ContentWidth, string> = {
  wide: 'max-w-[80rem]',
  standard: 'max-w-[65rem]',
  prose: 'max-w-[70ch]',
  artifact: 'max-w-[70rem]',
};

interface PageShellProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

/** Semantic main landmark and default target for SkipLink. */
export function PageShell({
  children,
  className = '',
  id = 'main-content',
  ...props
}: PageShellProps) {
  return (
    <main id={id} tabIndex={-1} className={`min-h-screen ${className}`} {...props}>
      {children}
    </main>
  );
}

interface ContentContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  width?: ContentWidth;
}

/** Consistent gutters and bounded editorial reading widths. */
export function ContentContainer({
  children,
  className = '',
  width = 'standard',
  ...props
}: ContentContainerProps) {
  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-10 ${widthClasses[width]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  density?: 'compact' | 'standard' | 'chapter';
}

const densityClasses = {
  compact: 'py-8 md:py-12',
  standard: 'py-16 md:py-20',
  chapter: 'py-20 md:py-28 lg:py-36',
} as const;

/** Editorial section rhythm without imposing a card treatment. */
export function Section({
  children,
  className = '',
  density = 'standard',
  ...props
}: SectionProps) {
  return (
    <section className={`${densityClasses[density]} ${className}`} {...props}>
      {children}
    </section>
  );
}
