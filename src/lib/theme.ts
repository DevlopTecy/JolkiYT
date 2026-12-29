import { SITE_CONFIG } from '../config';
import type { ThemeMode } from '../types';

export function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(SITE_CONFIG.themeStorageKey);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage access errors.
  }
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' ? 'light' : 'dark';
}

export function applyTheme(theme: ThemeMode): void {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(SITE_CONFIG.themeStorageKey, theme);
  } catch {
    // Ignore storage access errors.
  }
}
