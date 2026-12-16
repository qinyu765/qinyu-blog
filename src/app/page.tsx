import { Suspense } from 'react';
import { loadBlogPosts } from '@/lib/blog-loader';
import { categorizedFavorites } from '@/lib/favorites';
import { HomeClient } from './HomeClient';

export default function HomePage() {
  const posts = loadBlogPosts().slice(0, 5).map(({ id, date, title, category }) => ({ id, date, title, category }));
  return (
    <Suspense>
      <HomeClient posts={posts} favorites={categorizedFavorites} />
    </Suspense>
  );
}
