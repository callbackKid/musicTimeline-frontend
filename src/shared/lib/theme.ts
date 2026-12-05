/* Light and dark theme store backed by localStorage and data-theme on <html>. */

import { useSyncExternalStore } from 'react';

import { load, save } from './storage';

// Supported UI color themes.
export type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'music-timeline:theme';

const listeners = new Set<() => void>();

const resolveInitialTheme = (): Theme => {
  const attribute = document.documentElement.dataset.theme;
  if (attribute === 'dark' || attribute === 'light') {
    return attribute;
  }

  const stored = load(THEME_STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

let currentTheme: Theme = resolveInitialTheme();

const applyTheme = (nextTheme: Theme): void => {
  currentTheme = nextTheme;
  document.documentElement.dataset.theme = nextTheme;
  save(THEME_STORAGE_KEY, nextTheme);
  for (const listener of listeners) {
    listener();
  }
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// Returns the active theme synchronously for React and non-React callers.
export const getTheme = (): Theme => currentTheme;

// Switches between light and dark themes and persists the choice.
export const toggleTheme = (): void => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
};

// React hook subscribing to the current theme.
export const useTheme = (): Theme => useSyncExternalStore(subscribe, getTheme, () => 'light');
