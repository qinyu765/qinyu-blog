'use client';

import { useEffect, useRef, useState, useDeferredValue } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import { loadArticleSearch } from '@/lib/article-search';

type Engine = Awaited<ReturnType<typeof loadArticleSearch>>;

export function SiteSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const composingRef = useRef(false);
  const restoreFocus = useRef(true);
  const followingResult = useRef(false);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [composing, setComposing] = useState(false);
  const [engine, setEngine] = useState<Engine>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const query = value.trim();
  const deferredQuery = useDeferredValue(query);
  const shouldLoad = open && !composing && Boolean(query);

  function show(fromTrigger: boolean) {
    const shell = dialog.current;
    if (!shell) return false;
    restoreFocus.current = fromTrigger;
    followingResult.current = false;
    if (!shell.open) shell.showModal();
    input.current?.focus({ preventScroll: true });
    setOpen(true);
    return true;
  }

  useEffect(() => {
    const url = new URL(window.location.href);
    // 兼容以前可分享的搜索入口，以及未水合前的链接回退。
    if (url.pathname === '/blog' && url.searchParams.get('search') === '1') show(false);
  }, []);

  useEffect(() => {
    if (!shouldLoad || engine) return;
    let current = true;
    setFailed(false);
    loadArticleSearch().then(
      search => { if (current) setEngine(() => search); },
      () => { if (current) setFailed(true); },
    );
    return () => { current = false; };
  }, [shouldLoad, engine, retry]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const shell = dialog.current;
    if (!open || !viewport || !shell) return;
    const size = () => shell.style.setProperty('--search-visible-height', viewport.height + 'px');
    size();
    viewport.addEventListener('resize', size);
    return () => {
      viewport.removeEventListener('resize', size);
      shell.style.removeProperty('--search-visible-height');
    };
  }, [open]);

  function onClosed() {
    if (dialog.current?.open) return;
    setOpen(false);
    setValue('');
    setComposing(false);
    composingRef.current = false;
    const url = new URL(window.location.href);
    if (!followingResult.current && url.pathname === '/blog' && url.searchParams.get('search') === '1') {
      url.searchParams.delete('search');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    if (restoreFocus.current) trigger.current?.focus({ preventScroll: true });
  }

  const hasResults = !composing && query !== '' && engine !== undefined && query === deferredQuery;
  const results = hasResults ? engine(deferredQuery) : [];

  return (
    <>
      <Link ref={trigger} href="/blog?search=1" prefetch={false} aria-haspopup="dialog" aria-controls="site-search"
        aria-expanded={open} aria-label="搜索文章" title="搜索文章"
        onClick={event => {
          if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          if (show(true)) event.preventDefault();
        }}>
        <Search size={19} strokeWidth={2.3} aria-hidden="true" />
      </Link>
      <dialog ref={dialog} id="site-search" className="site-search-dialog" aria-labelledby="site-search-title"
        onClose={onClosed} onCancel={event => { if (composingRef.current) event.preventDefault(); }}
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div className="site-search-panel">
          <header className="site-search-head">
            <h2 id="site-search-title"><span lang="en">SEARCH<span>.</span></span><span>搜索文章</span></h2>
            <button type="button" aria-label="关闭搜索" onClick={() => dialog.current?.close()}>
              <X size={21} aria-hidden="true" />
            </button>
          </header>
          <form className="site-search-field" role="search" onSubmit={event => event.preventDefault()}>
            <Search size={20} aria-hidden="true" />
            <input ref={input} type="text" enterKeyHint="search" value={value} aria-label="输入搜索关键词"
              autoComplete="off" placeholder="标题、摘要或标签"
              onChange={event => setValue(event.target.value)}
              onCompositionStart={() => { composingRef.current = true; setComposing(true); }}
              onCompositionEnd={event => {
                composingRef.current = false;
                setValue(event.currentTarget.value);
                setComposing(false);
              }} />
            {value && <button type="button" aria-label="清空搜索" onClick={() => {
              setValue(''); input.current?.focus();
            }}><X size={18} aria-hidden="true" /></button>}
          </form>
          <div className="site-search-scroll" aria-busy={Boolean(query && !composing && !hasResults && !failed)}>
            {!value && <p className="site-search-state">输入关键词查找文章。</p>}
            {!composing && query && !hasResults && !failed && <p role="status" className="site-search-state">正在准备搜索结果…</p>}
            {!composing && query && !engine && failed && <p className="site-search-state" role="status">
              搜索资料未加载。 <button type="button" onClick={() => setRetry(attempt => attempt + 1)}>重试</button>
            </p>}
            {hasResults && <>
              <p role="status" className="site-search-state">{results.length ? `找到 ${results.length} 篇文章` : '没有找到匹配的文章。'}</p>
              {results.length > 0 && <ul>
                {results.map(result => <li key={result.path}>
                  <Link href={result.path} prefetch={false} onNavigate={() => {
                    followingResult.current = true;
                    restoreFocus.current = false;
                    dialog.current?.close();
                  }}>
                    <strong>{result.title}</strong>
                    <span>{result.excerpt}</span>
                  </Link>
                </li>)}
              </ul>}
            </>}
          </div>
        </div>
      </dialog>
    </>
  );
}
