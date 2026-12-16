'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SiteSearch } from '@/components/SiteSearch';
import { useHomeEntry } from '@/components/providers/HomeEntryProvider';
import { getHomeNavigationIntent, getHomeSectionFromHash } from '@/lib/home-entry';

const pages = [
  ['/', 'HOME', '主页'],
  ['/blog', 'ARTICLES', '文章'],
  ['/topics', 'TOPICS', '专题'],
  ['/#about', 'ABOUT', '关于我'],
  ['/#favorites', 'FAVORITES', '收藏'],
] as const;

function Calendar() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const update = () => setToday(new Date());
    update();
    const id = window.setInterval(update, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const day = today ? ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][today.getDay()] : '---';
  return (
    <time className="tide-date" aria-label={today?.toLocaleDateString('zh-CN', { dateStyle: 'full' })}>
      <span>{today ? today.getMonth() + 1 : '–'}</span><i>/</i>
      <strong>{today ? today.getDate() : '–'}</strong><b>{day}</b>
    </time>
  );
}

type Landing = 'hero' | 'feed' | 'about' | 'favorites';

function readLanding(): Landing {
  if (typeof window === 'undefined' || !document.querySelector('.tide-home')) return 'hero';

  // The fixed bar needs the current section even if navigation did not change the pathname.
  const y = window.scrollY;
  const headerBottom = (document.querySelector('.tide-bar')?.clientHeight ?? 68) + 20;
  for (const section of ['favorites', 'about'] as const) {
    const rect = document.getElementById(section)?.getBoundingClientRect();
    if (rect && rect.top <= headerBottom && rect.bottom > headerBottom) return section;
  }
  const hash = getHomeSectionFromHash(window.location.hash);
  const menuBottom = document.querySelector('.tide-options')?.getBoundingClientRect().bottom ?? 0;
  if (hash && y < headerBottom) return hash;
  return menuBottom > headerBottom ? 'hero' : 'feed';
}

function watchLanding(notify: () => void) {
  let queued = 0;
  const onUpdate = () => {
    if (queued) return;
    queued = window.requestAnimationFrame(() => { queued = 0; notify(); });
  };
  for (const type of ['scroll', 'resize', 'hashchange', 'popstate']) {
    window.addEventListener(type, onUpdate, { passive: true });
  }
  onUpdate();
  return () => {
    window.cancelAnimationFrame(queued);
    for (const type of ['scroll', 'resize', 'hashchange', 'popstate']) window.removeEventListener(type, onUpdate);
  };
}

const atTop = () => 'hero' as const;
const noWatch = () => () => {};

export function LayoutChrome() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const { clearHomeSection, pendingHomeSection, prepareHomeSection, requestHomeIntro } = useHomeEntry();
  const [expanded, setExpanded] = useState(false);
  const onHome = pathname === '/';
  const landing = useSyncExternalStore(onHome ? watchLanding : noWatch, onHome ? readLanding : atTop, atTop);
  const section = pendingHomeSection ?? landing;
  const inHero = onHome && section === 'hero';

  function onNavigate(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    const intent = getHomeNavigationIntent({ pathname, href, activation: event });
    if (intent === 'fresh' || intent === 'returning') {
      clearHomeSection();
      requestHomeIntro(intent);
      if (onHome) {
        event.preventDefault();
        window.history.pushState(null, '', '/');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (intent) {
      prepareHomeSection(intent);
    }
    dialog.current?.close();
  }

  function clearPressed(event: React.PointerEvent<HTMLAnchorElement>) {
    event.currentTarget.removeAttribute('data-pressed');
  }

  function current(href: string): 'location' | 'page' | undefined {
    if (href.startsWith('/#')) return onHome && href.slice(2) === section ? 'location' : undefined;
    if (href === '/') return inHero ? 'page' : undefined;
    return pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined;
  }

  return (
    <>
      <header className="tide-bar" data-hero={inHero}>
        <Link href="/" onClick={event => onNavigate(event, '/')} className="tide-logo" aria-label="HF's Blog 首页">
          <span>HF<i>.</i></span>
        </Link>
        {inHero && <Calendar />}
        <nav className="tide-nav" aria-label="全站导航" hidden={inHero}>
          {pages.slice(1).map(([href, label, zh]) => (
            <Link key={href} href={href} onClick={event => onNavigate(event, href)} aria-current={current(href)}>
              <span>{label}</span><span className="sr-only">{zh}</span>
            </Link>
          ))}
        </nav>
        <div className="tide-tools">
          <SiteSearch />
          <button type="button" aria-label="打开菜单" aria-expanded={expanded} aria-controls="site-menu"
            onClick={() => { if (dialog.current) { dialog.current.showModal(); setExpanded(true); } }}>
            <span lang="en">MENU</span><Menu size={22} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>
      </header>
      <dialog id="site-menu" ref={dialog} onClose={() => setExpanded(false)} className="tide-dialog"
        aria-label="网站菜单" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="tide-panel">
          <div className="tide-panel-head">
            <span lang="en">NAVIGATION<span>.</span></span>
            <button type="button" aria-label="关闭菜单" onClick={() => dialog.current?.close()}><X size={21} aria-hidden="true" /></button>
          </div>
          <nav aria-label="所有页面">
            {pages.map(([href, label, zh]) => (
              <Link key={href} href={href} onClick={event => onNavigate(event, href)} aria-current={current(href)}
                onPointerDown={event => {
                  if (event.pointerType !== 'mouse') event.currentTarget.setAttribute('data-pressed', '');
                }}
                onPointerUp={clearPressed} onPointerCancel={clearPressed} onPointerLeave={clearPressed}>
                <strong>{label}</strong><span>{zh}</span><ArrowUpRight size={21} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
