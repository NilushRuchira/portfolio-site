import type { MetadataRoute } from 'next';
import { projects } from '@/content/projects';
import { siteUrl } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...projects.map((project) => `/work/${project.slug}`)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
