export const SITE_THEME_KEY = 'hf.color-mode.v1';
export const SITE_THEME_EVENT = 'hf-color-mode-change';
export type SiteTheme = 'dark' | 'light';

export function siteTheme(value: unknown): SiteTheme {
  return value === 'light' ? 'light' : 'dark';
}

// 静态页面先用暗色。读取显式选择后再绘制，避免刷新的亮暗闪烁。
export const SITE_THEME_BOOTSTRAP =
  `try{if(localStorage.getItem(${JSON.stringify(SITE_THEME_KEY)})==="light")document.documentElement.dataset.theme="light"}catch{}`;
