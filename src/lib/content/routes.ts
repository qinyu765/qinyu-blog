import type { ContentCatalog, RoutableArticle } from './types';

export function blogPostPath(id: string): string {
  return `/blog/${encodeURIComponent(id)}`;
}

export function listRoutableArticles(catalog: ContentCatalog): RoutableArticle[] {
  return catalog.posts.map((post) => ({
    id: post.id,
    title: post.title,
    date: post.date,
    excerpt: post.excerpt,
    path: blogPostPath(post.id),
  })).sort((a, b) => b.date.localeCompare(a.date));
}
