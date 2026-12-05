/* Pure catalog helpers for flattening releases, extracting facets, and finding related artists. */

import type { Artist, TimelineAlbumEntry } from '../model/types';

// Flattens artists and their albums into chronologically sorted timeline entries.
export const buildAlbumEntries = (artists: Artist[]): TimelineAlbumEntry[] => {
  const entries: TimelineAlbumEntry[] = [];

  for (const artist of artists) {
    artist.albums.forEach((album, index) => {
      entries.push({
        key: `${artist.id}::${album.year}::${album.title}::${index}`,
        album,
        artist,
      });
    });
  }

  return entries.sort((a, b) => {
    if (a.album.year !== b.album.year) {
      return a.album.year - b.album.year;
    }
    const artistCmp = a.artist.artistName.localeCompare(b.artist.artistName);
    if (artistCmp !== 0) {
      return artistCmp;
    }
    return a.album.title.localeCompare(b.album.title);
  });
};

// Returns unique record labels ordered by release count descending, then alphabetically.
export const getAllLabels = (entries: TimelineAlbumEntry[]): string[] => {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    counts.set(entry.album.label, (counts.get(entry.album.label) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
};

// Returns unique scenes/movements ordered by release count descending, then alphabetically.
export const getAllMovements = (entries: TimelineAlbumEntry[]): string[] => {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const movement = entry.artist.schoolOrMovement;
    counts.set(movement, (counts.get(movement) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
};

// Indexes artists by their unique ID for constant-time lookup.
export const getArtistMap = (artists: Artist[]): Map<string, Artist> =>
  new Map(artists.map((artist) => [artist.id, artist]));

// Collects all directly and bidirectionally connected artist IDs for a focused artist.
export const getRelatedArtistSet = (
  artistsById: Map<string, Artist>,
  focusedArtistId: string | null
): Set<string> => {
  const related = new Set<string>();
  if (!focusedArtistId) {
    return related;
  }

  const focused = artistsById.get(focusedArtistId);
  if (focused?.relatedArtistIds) {
    for (const relatedId of focused.relatedArtistIds) {
      related.add(relatedId);
    }
  }
  for (const artist of artistsById.values()) {
    if (artist.relatedArtistIds?.includes(focusedArtistId)) {
      related.add(artist.id);
    }
  }
  related.delete(focusedArtistId);
  return related;
};
