import { useSyncExternalStore } from 'react';

import { load, save } from './storage';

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

export const getTheme = (): Theme => currentTheme;

export const toggleTheme = (): void => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
};

export const useTheme = (): Theme => useSyncExternalStore(subscribe, getTheme, () => 'light');
