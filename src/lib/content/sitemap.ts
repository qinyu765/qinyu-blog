import { absoluteUrl } from '../site';
import { contentDateToDate } from './date';
import { listRoutableArticles } from './routes';
import type { ContentCatalog } from './types';

export interface SitemapEntry {
  url: string;
  lastModified?: Date;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: number;
}

export function buildSitemapEntries(catalog: ContentCatalog): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/blog'), changeFrequency: 'daily', priority: 0.9 },
    ...listRoutableArticles(catalog).map((post) => ({
      url: absoluteUrl(post.path),
      lastModified: contentDateToDate(post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
  const urls = entries.map((entry) => entry.url);
  if (new Set(urls).size !== urls.length) throw new Error('Sitemap contains duplicate URLs');
  return entries;
}
