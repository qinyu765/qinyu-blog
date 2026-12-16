'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, ChevronDown, Pause, Play, RotateCcw, Shuffle } from 'lucide-react';
import type { HomePostSummary } from '@/types';
import { blogPostPath } from '@/lib/content/routes';
import { HERO_SCENES, isHeroSceneId, loadHeroScene, rememberHeroScene, type HeroSceneId } from '@/lib/hero-scenes';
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
            animationDelay: -(i * 1.7) + 's',
            animationDuration: 6 + (i % 8) + 's',
          }} />
        ))}
      </div>
    </div>
  );
}

export function HeroSection({ latestPost }: { latestPost: HomePostSummary }) {
  const [choice, setChoice] = useState(0);
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const [active, setActive] = useState<HeroSceneId | null>(null);
  const [opening, setOpening] = useState(false);
  const [loaded, setLoaded] = useState<HeroSceneId | null>(null);
  const sceneInitialized = useRef(false);
  const current = HERO_SCENES.find(item => item.id === active);

  useEffect(() => {
    if (sceneInitialized.current) return;
    sceneInitialized.current = true;
    const restored = loadHeroScene();
    setActive(restored.id);
    setOpening(restored.first && window.location.hash.length === 0);
  }, []);

  function changeScene(value: string) {
    if (!isHeroSceneId(value) || value === active) return;
    rememberHeroScene(value);
    setActive(value);
    setLoaded(null);
    setOpening(false);
  }

  function replayScene() {
    setPaused(false);
    setOpening(true);
    setReplay(cycle => cycle + 1);
  }

  const scene = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = scene.current;
    if (!root) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-offscreen', !entry.isIntersecting);
    });
    observer.observe(root);
    const onPointer = (event: PointerEvent) => {
      if (preference.matches || event.pointerType !== 'mouse' || paused) return;
      root.style.setProperty('--drift-x', (event.clientX / window.innerWidth - 0.5) * 28 + 'px');
      root.style.setProperty('--drift-y', (event.clientY / window.innerHeight - 0.5) * 20 + 'px');
    };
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
    root.addEventListener('pointermove', onPointer);
    window.addEventListener('keydown', handleKey);
    return () => {
      observer.disconnect();
      root.removeEventListener('pointermove', onPointer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [choice, paused]);

  return (
    <section ref={scene} className="tide" aria-label="HF 的博客" data-home-orb-trigger="true" data-paused={paused} data-hero-scene={active ?? 'loading'}>
      <Water key={'water-' + replay} id={active} />
      {current && <HeroSceneArt key={current.id + ':' + replay} scene={current} onReady={() => setLoaded(current.id)} />}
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
      <label className="hero-scene-picker">
        <Shuffle size={14} aria-hidden="true" />
        <select aria-label="首页场景" value={active ?? ''} onChange={event => changeScene(event.target.value)} disabled={!active}>
          <option value="" disabled>场景</option>
          {HERO_SCENES.map(option => <option key={option.id} value={option.id}>{option.title}</option>)}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </label>
      <Link className="hero-scene-credit" href="/about-media" aria-label="首页画面来源">画面来源</Link>
      <Link className="tide-feature" href={blogPostPath(latestPost.id)}>
        <b>LATEST</b><time dateTime={latestPost.date.replaceAll('.', '-')}>{latestPost.date}</time>
        <strong>{latestPost.title}</strong>
        <ArrowUpRight size={19} aria-hidden="true" />
      </Link>
      <a href="#recent" className="tide-scroll" aria-label="向下查看近期文章">SCROLL <ArrowDown size={17} /></a>
      <div className="tide-controls">
        <button type="button" aria-label="重播开场" title="重播开场" disabled={!active} onClick={replayScene}>
          <RotateCcw size={17} />
        </button>
        <button type="button" aria-label={paused ? '继续动画' : '暂停动画'} title={paused ? '继续动画' : '暂停动画'} onClick={() => setPaused(!paused)}>
          {paused ? <Play size={17} /> : <Pause size={17} />}
        </button>
      </div>
      {opening && <div key={replay} className="tide-intro" data-ready={active === loaded && active !== null} aria-hidden="true">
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
