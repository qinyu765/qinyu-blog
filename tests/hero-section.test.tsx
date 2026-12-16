import assert from 'node:assert/strict';
import test from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HeroSection } from '../src/components/home/HeroSection';

const entry = {
  id: '测试 文章', title: '测试文章', date: '2026.08.10',
  category: 'TECH', excerpt: '用于验证首页布局。', content: '',
} as const;

test('首屏菜单和最新文章在静态 HTML 中可以直接访问', () => {
  const markup = renderToStaticMarkup(<HeroSection latestPost={entry} />);
  assert.match(markup, /data-home-orb-trigger="true"/);
  assert.match(markup, /<h1/);
  assert.match(markup, /测试文章/);
  assert.match(markup, /dateTime="2026-08-10"/);
  for (const path of ['/blog', '/topics', '#about', '#favorites', '#recent', '/blog/' + encodeURIComponent(entry.id)]) {
    assert.ok(markup.includes('href="' + path + '"'), path);
  }
  assert.match(markup, /aria-label="暂停动画"/);
  assert.match(markup, /aria-label="重播开场"/);
  assert.match(markup, /aria-label="首页场景"/);
  assert.match(markup, /data-hero-scene="loading"/);
  assert.doesNotMatch(markup, /\/images\/hero-scenes\/|<iframe|youtube/);
  assert.match(markup, /class="tide-water"/);
  assert.doesNotMatch(markup, /tide-surface|feTurbulence/);
  assert.doesNotMatch(markup, /after-hours\.webp|below-the-surface\.webp|<iframe/);
  assert.doesNotMatch(markup, /blur-lg|bg-p3cyan\/30/);
});
