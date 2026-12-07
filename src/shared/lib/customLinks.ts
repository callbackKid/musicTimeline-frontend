import { useSyncExternalStore } from 'react';

import { load, save } from './storage';

export type LinkService = 'youtube' | 'spotify';

export type CustomLinkEntry = {
  youtubeUrl?: string;
  spotifyUrl?: string;
};

type CustomLinksMap = Record<string, CustomLinkEntry>;

const STORAGE_KEY = 'music-timeline:custom-links:v1';

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
]);

const SPOTIFY_HOSTS = new Set(['open.spotify.com', 'play.spotify.com']);

const isValidDirectUrl = (raw: string, service: LinkService): boolean => {
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (service === 'youtube') {
      if (!YOUTUBE_HOSTS.has(host)) {
        return false;
      }
      if (parsed.pathname.startsWith('/results')) {
        return false;
      }
      return parsed.pathname.length > 1 || parsed.searchParams.has('v');
    }
    if (!SPOTIFY_HOSTS.has(host)) {
      return false;
    }
    if (parsed.pathname.startsWith('/search')) {
      return false;
    }
    return /^\/(intl-[a-z-]+\/)?(track|album|playlist|episode)\/[A-Za-z0-9]+/.test(parsed.pathname);
  } catch {
    return false;
  }
};

export const validateDirectLink = (
  raw: string,
  service: LinkService
): { ok: true; url: string } | { ok: false; error: string } => {
  const trimmed = raw.trim();
  if (trimmed.length === 0) {
    return { ok: true, url: '' };
  }
  if (!isValidDirectUrl(trimmed, service)) {
    return {
      ok: false,
      error:
        service === 'youtube'
          ? 'Paste a direct YouTube video link (youtube.com/watch?v=… or youtu.be/…), not a search URL.'
          : 'Paste a direct Spotify album or track link (open.spotify.com/album/… or /track/…), not a search URL.',
    };
  }
  return { ok: true, url: trimmed };
};

const parseStoredLinks = (): CustomLinksMap => {
  const raw = load(STORAGE_KEY);
  if (raw === null) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const validated: CustomLinksMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        continue;
      }
      const record = value as Record<string, unknown>;
      const entry: CustomLinkEntry = {};
      if (typeof record.youtubeUrl === 'string' && isValidDirectUrl(record.youtubeUrl, 'youtube')) {
        entry.youtubeUrl = record.youtubeUrl.trim();
      }
      if (typeof record.spotifyUrl === 'string' && isValidDirectUrl(record.spotifyUrl, 'spotify')) {
        entry.spotifyUrl = record.spotifyUrl.trim();
      }
      if (entry.youtubeUrl !== undefined || entry.spotifyUrl !== undefined) {
        validated[key] = entry;
      }
    }
    return validated;
  } catch {
    return {};
  }
};

let currentLinks: CustomLinksMap = parseStoredLinks();
const listeners = new Set<() => void>();

const emitChange = () => {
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

const getSnapshot = (): CustomLinksMap => currentLinks;

const updateCustomLinks = (updated: CustomLinksMap): void => {
  currentLinks = updated;
  save(STORAGE_KEY, JSON.stringify(updated));
  emitChange();
};

export const migrateCustomLinkKeys = (aliases: ReadonlyMap<string, string>): void => {
  let updated: CustomLinksMap | null = null;
  for (const [legacyKey, currentKey] of aliases) {
    const legacyEntry = currentLinks[legacyKey];
    if (legacyEntry === undefined) {
      continue;
    }
    updated ??= { ...currentLinks };
    updated[currentKey] = { ...legacyEntry, ...updated[currentKey] };
    delete updated[legacyKey];
  }
  if (updated !== null) {
    updateCustomLinks(updated);
  }
};

export const useCustomLink = (itemKey: string): CustomLinkEntry | undefined => {
  const links = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return links[itemKey];
};

export const saveCustomLinks = (itemKey: string, next: CustomLinkEntry): void => {
  const updated: CustomLinksMap = { ...currentLinks };
  const entry: CustomLinkEntry = {};
  if (next.youtubeUrl !== undefined && next.youtubeUrl.length > 0) {
    entry.youtubeUrl = next.youtubeUrl;
  }
  if (next.spotifyUrl !== undefined && next.spotifyUrl.length > 0) {
    entry.spotifyUrl = next.spotifyUrl;
  }
  if (entry.youtubeUrl === undefined && entry.spotifyUrl === undefined) {
    delete updated[itemKey];
  } else {
    updated[itemKey] = entry;
  }
  updateCustomLinks(updated);
};
