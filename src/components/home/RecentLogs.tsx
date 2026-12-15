import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { BlogPost } from '@/types';
import { blogPostPath } from '@/lib/content/routes';

export function RecentLogs({ posts }: { posts: BlogPost[] }) {
  return (
    <section id="recent" className="record-section">
      <div className="record-heading">
        <h2>RECENT<span>.</span></h2>
        <Link href="/blog">全部文章 <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
      <ol className="record-list">
        {posts.slice(0, 5).map((post, i) => (
          <li key={post.id}>
            <Link href={blogPostPath(post.id)}>
              <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
              <time>{post.date}</time>
              <strong>{post.title}</strong>
              <span>{post.category}</span>
              <ArrowUpRight size={24} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
