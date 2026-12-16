import type { BlogPost } from '@/types';
import { blogPostPath } from '@/lib/content/routes';

export type SearchDocument = Pick<BlogPost, 'title' | 'excerpt' | 'category' | 'tags'> & { path: string };

export function toSearchDocument(post: BlogPost): SearchDocument {
  return {
    title: post.title,
    excerpt: post.excerpt,
    category: post.category,
    tags: post.tags,
    path: blogPostPath(post.id),
  };
}
