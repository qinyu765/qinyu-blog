import type Fuse from 'fuse.js';
import type { SearchDocument } from '@/lib/search-documents';

type SearchEngine = (query: string, limit?: number) => SearchDocument[];
let loading: Promise<SearchEngine> | undefined;

export function createArticleSearch(FuseClass: typeof Fuse, documents: SearchDocument[]): SearchEngine {
  const index = new FuseClass(documents, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'excerpt', weight: 0.3 },
      { name: 'category', weight: 0.1 },
      { name: 'tags', weight: 0.1 },
    ],
    threshold: 0.35,
    ignoreLocation: true,
    minMatchCharLength: 1,
  });
  return (query, limit) => index.search(query, limit === undefined ? undefined : { limit }).map(result => result.item);
}

export function loadArticleSearch() {
  loading ??= Promise.all([
    import('fuse.js/basic'),
    fetch('/search-index.json').then(async response => {
      if (!response.ok) throw new Error('搜索资料加载失败');
      return await response.json() as SearchDocument[];
    }),
  ]).then(([{ default: FuseClass }, documents]) => createArticleSearch(FuseClass, documents))
    .catch(error => {
      loading = undefined;
      throw error;
    });
  return loading;
}
