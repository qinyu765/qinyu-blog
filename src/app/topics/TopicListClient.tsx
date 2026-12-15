import Link from 'next/link';
import type { Topic } from '@/types';
import { ArrowUpRight } from 'lucide-react';
import { topicPath, topicPostPath } from '@/lib/content/routes';

export function TopicListClient({ topics }: { topics: Topic[] }) {
  return (
    <div className="record-archive">
      <div className="record-heading"><h1>TOPICS<span>.</span></h1><b>专题 / {topics.length}</b></div>
      {topics.length === 0 && <p>暂时没有专题。</p>}
      {topics.map(({meta, posts}, index) => (
        <section key={meta.slug} className="record-topic">
          <Link className="record-cover" href={topicPath(meta.slug)}>
            <span>SERIES {String(index + 1).padStart(2, '0')}　/　{posts.length} 篇</span>
            <h2>{meta.title}<ArrowUpRight aria-hidden="true" /></h2>
            <p>{meta.description}</p>
            <div>{meta.tags?.map(tag => <b key={tag}>#{tag}</b>)}</div>
          </Link>
          <ol className="record-list">
            {posts.map((post, i) => (
              <li key={post.slug}>
                <Link href={topicPostPath(meta.slug, post.slug)}>
                  <b>{String(i + 1).padStart(2, '0')}</b>
                  <strong>{post.title}</strong><ArrowUpRight aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
