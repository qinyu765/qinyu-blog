import assert from 'node:assert/strict';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { SITE_THEME_BOOTSTRAP, SITE_THEME_KEY, siteTheme } from '../src/lib/site-theme';

test('没有明确偏好时保持暗色，仅接受亮色显式设置', () => {
  assert.equal(siteTheme(undefined), 'dark');
  assert.equal(siteTheme('system'), 'dark');
  assert.equal(siteTheme('dark'), 'dark');
  assert.equal(siteTheme('light'), 'light');
});

test('首绘前恢复主题；禁用存储或系统亮色不改变默认暗色', () => {
  for (const value of ['light', 'dark', 'invalid', null, 'error']) {
    const dataset = { theme: 'dark' };
    runInNewContext(SITE_THEME_BOOTSTRAP, {
      document: { documentElement: { dataset } },
      localStorage: { getItem(key: string) {
        assert.equal(key, SITE_THEME_KEY);
        if (value === 'error') throw new Error('disabled');
        return value;
      } },
    });
    assert.equal(dataset.theme, value === 'light' ? 'light' : 'dark');
  }
});
