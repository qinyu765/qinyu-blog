import { loadBlogPosts } from '@/lib/blog-loader';
import { toSearchDocument } from '@/lib/search-documents';

export const dynamic = 'force-static';

export function GET() {
  return Response.json(loadBlogPosts().map(toSearchDocument));
}
