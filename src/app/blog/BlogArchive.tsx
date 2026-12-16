import Link from 'next/link';
import { Rss } from 'lucide-react';
import type { BlogPost } from '@/types';
import { blogPostPath } from '@/lib/content/routes';
import { RSS_PATH } from '@/lib/site';

export function BlogArchive({ posts }: { posts: BlogPost[] }) {
  return (
    <div className="record-archive">
      <div className="record-heading">
        <h1>ARTICLES<span>.</span></h1>
        <div className="archive-actions">
          <a href={RSS_PATH} type="application/rss+xml"><Rss size={16} /> RSS</a>
        </div>
      </div>
      <ol className="record-list">
        {posts.map((post, i) => (
          <li key={post.id}>
            {post.date.slice(0, 4) !== posts[i - 1]?.date.slice(0, 4) &&
              <h2 className="archive-year">{post.date.slice(0, 4)}</h2>}
            <Link href={blogPostPath(post.id)} prefetch={false}>
              <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
              <time dateTime={post.date.replaceAll('.', '-')}>{post.date.slice(5).replace('.', '/')}</time>
              <div><strong>{post.title}</strong><p>{post.excerpt}</p></div>
              <span>{post.category}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
