'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Menu, Search, X, ArrowUpRight } from 'lucide-react';
import { useHomeEntry } from '@/components/providers/HomeEntryProvider';
import { getHomeNavigationIntent } from '@/lib/home-entry';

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

export function LayoutChrome() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const { clearHomeSection, prepareHomeSection, requestHomeIntro } = useHomeEntry();
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [expanded]);

  function onNavigate(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    const intent = getHomeNavigationIntent({ pathname, href, activation: event });
    if (intent === 'fresh' || intent === 'returning') {
      clearHomeSection();
      requestHomeIntro(intent);
      if (pathname === '/') {
        event.preventDefault();
        window.history.pushState(null, '', '/');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    } else if (intent) {
      prepareHomeSection(intent);
    }
    dialog.current?.close();
  }

  return (
    <>
      <header className="tide-bar">
        <Link href="/" onClick={event => onNavigate(event, '/')} className="tide-logo" aria-label="HF's Blog 首页">
          <span>HF<i>.</i></span>
        </Link>
        {pathname === '/' ? <Calendar /> : (
          <nav className="tide-nav" aria-label="全站导航">
            {pages.slice(1).map(([href, label, zh]) => (
              <Link key={href} href={href} onClick={event => onNavigate(event, href)}
                aria-current={pathname === href || pathname.startsWith(href + '/') ? 'page' : undefined}>
                {label}<span className="sr-only">{zh}</span>
              </Link>
            ))}
          </nav>
        )}
        <div className="tide-tools">
          <Link href="/blog?search=1" aria-label="搜索文章" title="搜索文章"><Search size={19} strokeWidth={3} /></Link>
          <button type="button" aria-label="打开菜单" aria-expanded={expanded} aria-controls="site-menu"
            onClick={() => { dialog.current?.showModal(); setExpanded(true); }}>
            <span>MENU</span><Menu size={23} strokeWidth={3} />
          </button>
        </div>
      </header>
      <dialog id="site-menu" ref={dialog} onClose={() => setExpanded(false)} className="tide-dialog"
        aria-label="网站菜单" onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
        <div className="tide-panel">
          <button type="button" aria-label="关闭菜单" onClick={() => dialog.current?.close()}><X size={28} /></button>
          <nav aria-label="所有页面">
            {pages.map(([href, label, zh]) => (
              <Link key={href} href={href} onClick={event => onNavigate(event, href)} aria-current={pathname === href ? 'page' : undefined}>
                <strong>{label}</strong><span>{zh}</span><ArrowUpRight size={26} />
              </Link>
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
