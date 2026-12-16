'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { siteTheme, SITE_THEME_EVENT, SITE_THEME_KEY, type SiteTheme } from '@/lib/site-theme';

function readTheme() {
  return siteTheme(document.documentElement.dataset.theme);
}

function serverTheme(): SiteTheme { return 'dark'; }

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== SITE_THEME_KEY && event.key !== null) return;
    document.documentElement.dataset.theme = siteTheme(event.newValue);
    onChange();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(SITE_THEME_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(SITE_THEME_EVENT, onChange);
  };
}

function changeTheme() {
  const next = readTheme() === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem(SITE_THEME_KEY, next); } catch { /* 当前标签仍可切换。 */ }
  window.dispatchEvent(new Event(SITE_THEME_EVENT));
}

export function useSiteTheme() {
  return useSyncExternalStore(subscribe, readTheme, serverTheme);
}

export function SiteThemeToggle() {
  const theme = useSiteTheme();
  const label = theme === 'dark' ? '切换到亮色模式' : '切换到暗色模式';
  return (
    <button type="button" className="theme-toggle" aria-label={label} title={label} onClick={changeTheme}>
      <span className="theme-toggle-icons" aria-hidden="true">
        <Sun size={22} strokeWidth={1.85} className="theme-toggle-sun" />
        <Moon size={22} strokeWidth={1.85} className="theme-toggle-moon" />
      </span>
    </button>
  );
}
