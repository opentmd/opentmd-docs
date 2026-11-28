/**
 * OpenTMD docs theme controller.
 *
 * Modes: "system" (default), "light", "dark". The resolved theme is written to
 * <html data-theme="light|dark"> before the stylesheet loads, so there is no
 * flash of the wrong theme. The choice is stored in localStorage.
 */
(() => {
  'use strict';

  const KEY = 'opentmd_theme';
  const VALID = new Set(['system', 'light', 'dark']);
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const ICONS = {
    system:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" stroke="none"/></svg>',
    light:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark:
      '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 7 7 0 1 0 20 14.5z"/></svg>',
  };

  const LABELS = {
    system: '主题：跟随系统（点击切换）',
    light: '主题：浅色（点击切换）',
    dark: '主题：深色（点击切换）',
  };

  function readMode() {
    try {
      const saved = localStorage.getItem(KEY);
      if (VALID.has(saved)) return saved;
    } catch (_) {}
    return 'system';
  }

  function resolve(mode) {
    if (mode === 'light' || mode === 'dark') return mode;
    return darkQuery.matches ? 'dark' : 'light';
  }

  function updateButtons(mode) {
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.innerHTML = ICONS[mode];
      btn.setAttribute('aria-label', LABELS[mode]);
      btn.setAttribute('title', LABELS[mode]);
      btn.dataset.mode = mode;
    });
  }

  function apply(mode, persist) {
    const next = VALID.has(mode) ? mode : 'system';
    const theme = resolve(next);
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.themeMode = next;
    document.documentElement.style.colorScheme = theme;
    if (persist) {
      try {
        localStorage.setItem(KEY, next);
      } catch (_) {}
    }
    updateButtons(next);
    document.dispatchEvent(
      new CustomEvent('opentmd:themechange', { detail: { mode: next, theme } }),
    );
    return theme;
  }

  function cycle() {
    const order = ['system', 'light', 'dark'];
    const current = document.documentElement.dataset.themeMode || 'system';
    const index = Math.max(0, order.indexOf(current));
    return apply(order[(index + 1) % order.length], true);
  }

  // Apply before the stylesheet is parsed to avoid a flash of the wrong theme.
  apply(readMode(), false);

  const onSystemChange = () => {
    if ((document.documentElement.dataset.themeMode || 'system') === 'system') {
      apply('system', false);
    }
  };
  if (typeof darkQuery.addEventListener === 'function') {
    darkQuery.addEventListener('change', onSystemChange);
  } else if (typeof darkQuery.addListener === 'function') {
    darkQuery.addListener(onSystemChange);
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateButtons(document.documentElement.dataset.themeMode || 'system');
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', cycle);
    });
  });

  window.OpenTMDTheme = {
    apply,
    cycle,
    get: () => document.documentElement.dataset.themeMode || 'system',
    resolve,
  };
})();
