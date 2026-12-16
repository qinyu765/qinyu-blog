import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ArticleRow } from '@/components/ArticleRow';
import type { HomePostSummary } from '@/types';

export function RecentLogs({ posts }: { posts: HomePostSummary[] }) {
  return (
    <section id="recent" className="record-section">
      <div className="record-heading">
        <h2>RECENT<span>.</span></h2>
        <Link href="/blog" className="archive-all-link">全部文章 <ArrowRight size={17} aria-hidden="true" /></Link>
      </div>
      <ol className="article-rows">
        {posts.map((post, index) => <ArticleRow key={post.id} post={post} index={index} />)}
      </ol>
    </section>
  );
}
