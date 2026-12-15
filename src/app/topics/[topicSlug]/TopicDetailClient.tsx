import Link from 'next/link';
import type { Topic } from '@/types';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { ArrowLeft } from 'lucide-react';
import { topicPostPath } from '@/lib/content/routes';

export function TopicDetailClient({ topic }: { topic: Topic }) {
  const { meta, posts, introContent } = topic;
  return (
    <div className="record-archive">
      <Link href="/topics" className="topic-back"><ArrowLeft size={18} />全部专题</Link>
      <header className="record-cover record-cover--detail">
        <span>TOPICS　/　{posts.length} 篇</span>
        <h1>{meta.title}</h1>
        <p>{meta.description}</p>
        <div>{meta.tags?.map(tag => <b key={tag}>#{tag}</b>)}</div>
      </header>
      {introContent && <div className="topic-summary"><MarkdownRenderer content={introContent} /></div>}
      <ol className="record-list">
        {posts.map((post, i) => (
          <li key={post.slug}>
            <Link href={topicPostPath(meta.slug, post.slug)}>
              <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>
              <time>{post.date}</time>
              <div><strong>{post.title}</strong><p>{post.excerpt}</p></div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
