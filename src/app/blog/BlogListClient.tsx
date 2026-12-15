'use client';

import React, { useDeferredValue, useMemo, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Rss, Search, X, ArrowUpRight } from 'lucide-react';
import Fuse from 'fuse.js';
import type { BlogPost } from '@/types';
import { blogPostPath } from '@/lib/content/routes';
import { RSS_PATH } from '@/lib/site';

export function BlogListClient({ posts }: { posts: BlogPost[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const expanded = searchParams.get('search') === '1';
  const fuse = useMemo(() => new Fuse(posts, {
    keys: [
      { name: 'title', weight: 0.5 },
      { name: 'excerpt', weight: 0.3 },
      { name: 'category', weight: 0.1 },
      { name: 'tags', weight: 0.1 },
    ],
    threshold: 0.35, ignoreLocation: true, minMatchCharLength: 1,
  }), [posts]);

  useEffect(() => {
    if (!expanded) setQuery('');
    else searchInputRef.current?.focus({ preventScroll: true });
  }, [expanded]);

  function dismiss() {
    if (!query) return router.replace('/blog');
    setQuery('');
    searchInputRef.current?.focus();
  }

  const text = useDeferredValue(query.trim());
  const filtered = useMemo(() => text ? fuse.search(text).map(r => r.item) : posts, [fuse, posts, text]);

  return (
    <div className="record-archive">
      <div className="record-heading">
        <h1>ARTICLES<span>.</span></h1>
        <div className="archive-actions">
          {!expanded && <Link href="/blog?search=1"><Search size={17} />搜索</Link>}
          <a href={RSS_PATH} type="application/rss+xml"><Rss size={16} /> RSS</a>
        </div>
      </div>
      {expanded && (
        <div className="archive-search">
          <Search size={20} />
          <input ref={searchInputRef} type="text" value={query} onChange={e => setQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Escape' && !e.nativeEvent.isComposing) dismiss(); }}
            aria-label="搜索文章" placeholder="搜索标题、摘要或标签" />
          <button type="button" onClick={dismiss} aria-label={query ? '清空搜索' : '关闭搜索'}><X /></button>
        </div>
      )}
      <div className="archive-count" role="status">{text ? '搜索结果' : '全部文章'} / {filtered.length}</div>
      {filtered.length ? (
        <ol className="record-list">
          {filtered.map((post, i) => (
            <li key={post.id}>
              {!text && post.date.slice(0, 4) !== filtered[i - 1]?.date.slice(0, 4) &&
                <h2 className="archive-year">{post.date.slice(0, 4)}</h2>}
              <Link href={blogPostPath(post.id)}>
                <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
                <time>{post.date.slice(5).replace('.', '/')}</time>
                <div><strong>{post.title}</strong><p>{post.excerpt}</p></div>
                <span>{post.category}</span>
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="empty-archive">没有找到匹配的文章。<button type="button" onClick={dismiss}>清空搜索</button></div>
      )}
    </div>
  );
}
