import assert from 'node:assert/strict';
import test from 'node:test';
import Fuse from 'fuse.js/basic';
import { createArticleSearch } from '@/lib/article-search';
import { loadBlogPosts } from '@/lib/blog-loader';
import { toSearchDocument } from '@/lib/search-documents';

test('静态搜索资料只包含检索字段、不序列化 Markdown', () => {
  const post = loadBlogPosts().find(article => article.id === 'will-the-sun-rise-later');
  assert.ok(post?.content);
  const item = toSearchDocument(post);
  assert.equal(item.path, '/blog/will-the-sun-rise-later');
  assert.equal(item.title, '太阳会越来越晚升起吗？');
  assert.equal('content' in item, false);
  assert.equal('category' in item, false);
});

test('搜索保留中文、英文、标签匹配与空结果', () => {
  const documents = loadBlogPosts().map(toSearchDocument);
  const find = createArticleSearch(Fuse, documents);
  assert.equal(find('太阳会越来越晚', 1)[0]?.path, '/blog/will-the-sun-rise-later');
  assert.ok(find('agent').length > 0);
  assert.deepEqual(find('ξжçζφυжθΩ'), []);
  const tagged = createArticleSearch(Fuse, [{ title: '甲', excerpt: '乙', tags: ['私有标签'], path: '/blog/test' }]);
  assert.equal(tagged('私有标签')[0]?.path, '/blog/test');
});
