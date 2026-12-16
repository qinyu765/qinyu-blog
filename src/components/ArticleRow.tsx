import Link from 'next/link';
import { blogPostPath } from '@/lib/content/routes';

type RowPost = { id: string; date: string; title: string; excerpt?: string };

export function ArticleRow({ post, index }: { post: RowPost; index: number }) {
  return (
    <li>
      <Link href={blogPostPath(post.id)} prefetch={false} className="article-row">
        <time dateTime={post.date.replaceAll('.', '-')}>{post.date}</time>
        <div className="article-row-copy">
          <strong>{post.title}</strong>
          {post.excerpt && <p>{post.excerpt}</p>}
        </div>
        <b aria-hidden="true">{String(index + 1).padStart(2, '0')}</b>
      </Link>
    </li>
  );
}
