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

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const parseStoredLinks = (): CustomLinksMap => {
  const raw = load(STORAGE_KEY);
  if (raw === null) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      return {};
    }
    const validated: CustomLinksMap = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (!isRecord(value)) {
        continue;
      }
      const entry: CustomLinkEntry = {};
      if (typeof value.youtubeUrl === 'string' && isValidDirectUrl(value.youtubeUrl, 'youtube')) {
        entry.youtubeUrl = value.youtubeUrl.trim();
      }
      if (typeof value.spotifyUrl === 'string' && isValidDirectUrl(value.spotifyUrl, 'spotify')) {
        entry.spotifyUrl = value.spotifyUrl.trim();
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
const pendingEntries = new Map<string, CustomLinkEntry | undefined>();

const readLatestEntries = (): Map<string, CustomLinkEntry> => {
  const latest = new Map(Object.entries(parseStoredLinks()));
  for (const [key, entry] of pendingEntries) {
    if (entry === undefined) {
      latest.delete(key);
    } else {
      latest.set(key, entry);
    }
  }
  return latest;
};
const listeners = new Set<() => void>();

const emitChange = () => {
  for (const listener of listeners) {
    listener();
  }
};

const syncStoredLinks = (event: StorageEvent): void => {
  if (event.key === null || event.key === STORAGE_KEY) {
    currentLinks = Object.fromEntries(readLatestEntries());
    emitChange();
  }
};

if (typeof window !== 'undefined') {
  window.addEventListener('storage', syncStoredLinks);
}

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): CustomLinksMap => currentLinks;

const updateCustomLinks = (updated: CustomLinksMap): void => {
  currentLinks = updated;
  if (save(STORAGE_KEY, JSON.stringify(updated))) {
    pendingEntries.clear();
  }
  emitChange();
};

export const migrateCustomLinkKeys = (aliases: ReadonlyMap<string, string>): void => {
  let hasChanges = false;
  const migratedEntries = readLatestEntries();
  for (const [legacyKey, currentKey] of aliases) {
    const legacyEntry = migratedEntries.get(legacyKey);
    if (legacyEntry === undefined) {
      continue;
    }
    const migratedEntry = { ...legacyEntry, ...migratedEntries.get(currentKey) };
    migratedEntries.set(currentKey, migratedEntry);
    pendingEntries.set(currentKey, migratedEntry);
    pendingEntries.set(legacyKey, undefined);
    migratedEntries.delete(legacyKey);
    hasChanges = true;
  }
  if (hasChanges) {
    updateCustomLinks(Object.fromEntries(migratedEntries));
  }
};

export const useCustomLink = (itemKey: string): CustomLinkEntry | undefined => {
  const links = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return links[itemKey];
};

export const saveCustomLinks = (itemKey: string, next: CustomLinkEntry): void => {
  const nextEntries = readLatestEntries();
  const entry: CustomLinkEntry = {};
  if (next.youtubeUrl !== undefined && next.youtubeUrl.length > 0) {
    entry.youtubeUrl = next.youtubeUrl;
  }
  if (next.spotifyUrl !== undefined && next.spotifyUrl.length > 0) {
    entry.spotifyUrl = next.spotifyUrl;
  }
  if (entry.youtubeUrl === undefined && entry.spotifyUrl === undefined) {
    nextEntries.delete(itemKey);
    pendingEntries.set(itemKey, undefined);
  } else {
    nextEntries.set(itemKey, entry);
    pendingEntries.set(itemKey, entry);
  }
  updateCustomLinks(Object.fromEntries(nextEntries));
};
