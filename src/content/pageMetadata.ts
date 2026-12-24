import type { Metadata } from 'next';
import { siteData } from './siteData';

/**
 * Metadata for one page, with matching Open Graph and Twitter fields. Next.js replaces those
 * objects instead of merging them, so every page has to supply the full set.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = '/opengraph-image.png',
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: siteData.personal.name,
      url: path,
      title,
      description,
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}
