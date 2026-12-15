import Link from 'next/link';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';
import { estimateReadingTime } from '@/lib/reading-time';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { extractHeadings } from '@/lib/toc';
import { DeferredComments } from '@/components/article/DeferredComments';
import { InteractiveToc } from '@/components/article/InteractiveToc';
import { ShareButton } from '@/components/article/ShareButton';
import { BlogPost } from '@/types';

interface ArticleViewProps {
  post: BlogPost;
  backLink: { to: string; label: string };
  prevPost?: { id: string; title: string; linkTo: string };
  nextPost?: { id: string; title: string; linkTo: string };
}

export const ArticleView = ({
  post, backLink, prevPost, nextPost,
}: ArticleViewProps) => {
  const headings = extractHeadings(post.content);
  const readingTime = estimateReadingTime(post.content);

  return (
    <div className="relative max-w-4xl mx-auto pt-6 animate-in fade-in slide-in-from-bottom-4 duration-500 overflow-hidden w-full min-w-0">
      {headings.length > 0 && (
        <InteractiveToc headings={headings} mode="desktop" />
      )}

      <article>
        <div className="reader-actions">
          <Link href={backLink.to} className="topic-back">
            <ChevronLeft size={17} aria-hidden="true" />
            <span>{backLink.label}</span>
          </Link>
          <ShareButton title={post.title} />
        </div>

        <header className="reader-title">
          <div className="reader-meta">
            <b>{post.category}</b>
            <time dateTime={post.date.replaceAll('.', '-')}>{post.date}</time>
            <span>{readingTime} MIN READ</span>
          </div>
          <h1>{post.title}</h1>
        </header>

        {headings.length > 0 && (
          <InteractiveToc headings={headings} mode="mobile" />
        )}

        <div className="article-surface p-4 sm:p-8 md:p-12 overflow-hidden">
          <MarkdownRenderer content={post.content} headings={headings} />
        </div>

        <DeferredComments term={post.id} />

        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="text-center mb-8">
            <p className="text-sm text-p3mid/50 mb-2">END OF RECORD</p>
            <div className="w-2 h-2 bg-p3red transform rotate-45 mx-auto animate-pulse" />
          </div>
          <div className="flex justify-between items-stretch gap-4">
            {prevPost ? (
              <Link href={prevPost.linkTo} className="group flex items-center space-x-3 text-sm text-white/80 hover:text-white transition-colors min-w-0">
                <ChevronLeft size={16} className="shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-widest mb-1">Prev</div>
                  <div className="font-bold uppercase truncate">{prevPost.title}</div>
                </div>
              </Link>
            ) : <div />}
            {nextPost ? (
              <Link href={nextPost.linkTo} className="group flex items-center space-x-3 text-sm text-white/80 hover:text-white transition-colors text-right min-w-0">
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-widest mb-1">Next</div>
                  <div className="font-bold uppercase truncate">{nextPost.title}</div>
                </div>
                <ChevronRight size={16} />
              </Link>
            ) : <div />}
          </div>
        </div>
      </article>
    </div>
  );
};
