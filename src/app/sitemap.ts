import type { MetadataRoute } from 'next';
import { researchEntries } from '@/content/research';
import { getAllProjects } from '@/content/projects';

const BASE = 'https://www.asahilamasherpa.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const top = ['', '/research', '/projects', '/about', '/museum', '/museum/how-it-works', '/contact', '/notadegen', '/notadegen/live', '/notadegen/fpl'].map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: path === '' ? 1 : 0.8,
  }));
  const research = researchEntries.map((r) => ({
    url: `${BASE}/research/${r.slug}`,
    lastModified: now,
    changeFrequency: 'yearly' as const,
    priority: 0.7,
  }));
  const projects = getAllProjects().map((p) => ({
    url: `${BASE}/projects/${p.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));
  return [...top, ...research, ...projects];
}
