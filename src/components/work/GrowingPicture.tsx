import { ViewTransition } from 'react';

/**
 * A picture that appears both on an overview page and at the top of its own page. Give both the page's
 * path and following a link between them grows one into the other. Without browser support, or with the
 * browser's Back button, the page simply changes.
 */
export function GrowingPicture({ path, children }: { path: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`picture${path.replaceAll('/', '-')}`} share="grow" default="none">
      {children}
    </ViewTransition>
  );
}
