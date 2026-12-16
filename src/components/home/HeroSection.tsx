'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { HomePostSummary } from '@/types';
import { blogPostPath } from '@/lib/content/routes';
import { HERO_SCENES, loadHeroScene, type HeroSceneId } from '@/lib/hero-scenes';
import { HeroSceneArt } from '@/components/home/HeroSceneArt';

const entries = [
  ['/blog', 'ARTICLES', '文章'],
  ['/topics', 'TOPICS', '专题'],
  ['#about', 'ABOUT', '关于我'],
  ['#favorites', 'FAVORITES', '收藏'],
] as const;

function Surface() {
  return (
    <svg className="tide-surface" viewBox="0 0 1440 300" preserveAspectRatio="none">
      <defs>
        <filter id="surface-flow" x="-10%" y="-35%" width="120%" height="180%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".009 .047" numOctaves="3" seed="34" />
          <feDisplacementMap in="SourceGraphic" scale="110" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g fill="#caffff" filter="url(#surface-flow)">
        <path opacity=".62" d="M-40-40H1500V52Q1360 110 1240 60T992 85Q833 109 693 72T325 92T-40 88Z"/>
        <path opacity=".38" d="M-50 134Q120 102 222 117T523 105T789 118T1214 88L1460 116V125Q1290 106 1001 145T589 133Q301 129 223 154T-50 134"/>
        <path opacity=".4" d="M45 175Q220 150 471 174T747 164Q532 206 331 177T45 175M759 153Q964 145 1141 167T1450 139L1500 161Q1381 190 1140 178T759 153"/>
        <path opacity=".34" d="M74 212L267 191 231 211ZM560 223L870 188 776 215ZM991 225L1410 198 1253 221Z"/>
      </g>
    </svg>
  );
}

function Water({ id }: { id: HeroSceneId | null }) {
  if (id === 'train') return null;
  if (id === null) return <div aria-hidden="true" className="tide-water" />;
  const surfaced = id === 'drift' || id === 'shard';
  return (
    <div aria-hidden="true" className="tide-water">
      {surfaced && <Surface />}
      <div className="tide-sun" />
      <div className="tide-shafts" />
      <div className="tide-orbit" />
      {id === 'drift' && <div className="tide-entry-ring"><i /><i /><i /></div>}
      <div className="tide-foam">
        {/* 确定性分布使静态导出和客户端水合结果一致。 */}
        {Array.from({ length: id === 'drift' ? 24 : 13 }, (_, i) => (
          <i key={i} style={{
            left: ((i * 47 + 9) % 101) + '%',
            top: ((i * 31 + 7) % 98) + '%',
            width: (i % 7 === 0 ? 20 : 3 + i % 9) + 'px',
            animationDelay: (i % 6) * .1 + 's',
            animationDuration: 3.2 + (i % 5) * .24 + 's',
          }} />
        ))}
      </div>
    </div>
  );
}

export function HeroSection({ latestPost }: { latestPost: HomePostSummary }) {
  const [choice, setChoice] = useState(0);
  const [active, setActive] = useState<HeroSceneId | null>(null);
  const [opening, setOpening] = useState(false);
  const [introReady, setIntroReady] = useState(false);
  const sceneInitialized = useRef(false);
  const current = HERO_SCENES.find(item => item.id === active);

  useEffect(() => {
    if (sceneInitialized.current) return;
    sceneInitialized.current = true;
    const restored = loadHeroScene();
    setActive(restored.id);
    setOpening(restored.first && !window.location.hash && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!opening || introReady) return;
    // 即使首图网络缓慢，也不让开场遮罩长时间盖住内容。
    const timeout = window.setTimeout(() => setIntroReady(true), 950);
    return () => window.clearTimeout(timeout);
  }, [opening, introReady]);

  const scene = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = scene.current;
    if (!root) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
          window.scrollY > root.clientHeight * 0.25 || document.querySelector('dialog[open]')) return;
      if (event.target !== document.body && !menu.current?.contains(event.target as Node)) return;
      const links = menu.current?.querySelectorAll('a');
      if (!links?.length) return;
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        const next = (choice + (event.key === 'ArrowUp' ? -1 : 1) + links.length) % links.length;
        links[next].focus({ preventScroll: true });
      } else if (event.key === 'Enter' && event.target === document.body) {
        event.preventDefault();
        links[choice].click();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [choice]);

  return (
    <section ref={scene} className="tide" aria-label="HF 的博客" data-home-orb-trigger="true" data-hero-scene={active ?? 'loading'}>
      <Water id={active} />
      {current && <HeroSceneArt scene={current} onReady={() => setIntroReady(true)} />}
      <div className="tide-type">
        <h1 aria-label="HF's Blog">
          <span>HF<span className="tide-quote">’</span>S</span>
          <span>BLOG</span>
        </h1>
        <nav className="tide-options" ref={menu} aria-label="主菜单">
          {entries.map(([href, label, zh], i) => (
            <Link key={href} href={href} onFocus={() => setChoice(i)}
              onPointerEnter={() => setChoice(i)} data-selected={choice === i}>
              <span>{label}</span><small>{zh}</small><ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </nav>
      </div>
      <Link className="tide-feature" href={blogPostPath(latestPost.id)}>
        <b>LATEST</b><time dateTime={latestPost.date.replaceAll('.', '-')}>{latestPost.date}</time>
        <strong>{latestPost.title}</strong>
        <ArrowUpRight size={19} aria-hidden="true" />
      </Link>
      <a href="#recent" className="tide-scroll" aria-label="向下查看近期文章">SCROLL <ArrowDown size={17} /></a>
      {opening && <div className="tide-intro" data-ready={introReady} aria-hidden="true"
        onAnimationEnd={event => { if (event.target === event.currentTarget && introReady) setOpening(false); }}>
        <div><em lang="en">JUST WAIT</em><span>只需等待</span></div>
        <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
          <path fill="#91e9ff" d="M0 0H1000V40Q832 12 590 82T0 62Z" />
          <path fill="#18bcf1" d="M0 0H1000V66Q803 108 520 55T0 97Z" />
          <path fill="white" d="M0 0H1000V26Q775 0 420 55T0 36Z" />
        </svg>
      </div>}
    </section>
  );
}
