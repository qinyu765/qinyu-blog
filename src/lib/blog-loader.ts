import { loadContentCatalog } from '@/lib/content';
import type { BlogPost } from '@/types';

export function loadBlogPosts(): BlogPost[] {
  return loadContentCatalog().posts;
}
