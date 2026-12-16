import { Rss } from 'lucide-react';
import { ArticleRow } from '@/components/ArticleRow';
import type { BlogPost } from '@/types';
import { RSS_PATH } from '@/lib/site';

export function BlogArchive({ posts }: { posts: BlogPost[] }) {
  const groups: { year: string; posts: { post: BlogPost; index: number }[] }[] = [];
  posts.forEach((post, index) => {
    const year = post.date.slice(0, 4);
    if (groups.at(-1)?.year !== year) groups.push({ year, posts: [] });
    groups.at(-1)?.posts.push({ post, index });
  });

  return (
    <div className="record-archive article-archive">
      <div className="record-heading">
        <h1>ARTICLES<span>.</span></h1>
        <div className="archive-actions">
          <a href={RSS_PATH} type="application/rss+xml" aria-label="订阅 RSS"><Rss size={16} aria-hidden="true" /> RSS</a>
        </div>
      </div>
      {groups.map(({ year, posts }) => (
        <section key={year} aria-labelledby={`archive-year-${year}`} className="archive-year-group">
          <h2 id={`archive-year-${year}`} className="archive-year">{year}</h2>
          <ol className="article-rows">
            {posts.map(({ post, index }) => <ArticleRow key={post.id} post={post} index={index} />)}
          </ol>
        </section>
      ))}
    </div>
  );
}
