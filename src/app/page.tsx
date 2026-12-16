import { Suspense } from 'react';
import { loadBlogPosts } from '@/lib/blog-loader';
import { categorizedFavorites } from '@/lib/favorites';
import { HomeClient } from './HomeClient';

export default function HomePage() {
  const posts = loadBlogPosts().slice(0, 5).map(({ id, date, title }) => ({ id, date, title }));
  return (
    <Suspense>
      <HomeClient posts={posts} favorites={categorizedFavorites} />
    </Suspense>
  );
}
