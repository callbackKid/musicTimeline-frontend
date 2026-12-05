/* Pure filtering, year-grouping, and swimlane construction logic. */

import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  type Artist,
  type Genre,
  GENRE_META,
  type Instrument,
  INSTRUMENT_LABELS,
  type TimelineAlbumEntry,
} from '@/entities/music';

import type { FilterState, GroupByCriterion, SwimlaneRow } from '../model/types';

// Filters timeline entries against all active criteria in FilterState.
export const filterAlbumEntries = (
  entries: TimelineAlbumEntry[],
  filters: FilterState
): TimelineAlbumEntry[] => {
  const normalizedSearch = filters.search.trim().toLowerCase();

  return entries.filter(({ album, artist }) => {
    if (album.year < filters.yearStart || album.year > filters.yearEnd) {
      return false;
    }

    if (filters.artistIds.length > 0 && !filters.artistIds.includes(artist.id)) {
      return false;
    }

    if (
      filters.genres.length > 0 &&
      !filters.genres.some((genre) => album.genres.includes(genre))
    ) {
      return false;
    }

    if (
      filters.instruments.length > 0 &&
      !filters.instruments.some((instrument) => artist.instruments.includes(instrument))
    ) {
      return false;
    }

    if (filters.labels.length > 0 && !filters.labels.includes(album.label)) {
      return false;
    }

    if (filters.movements.length > 0 && !filters.movements.includes(artist.schoolOrMovement)) {
      return false;
    }

    if (normalizedSearch) {
      const haystack = [
        album.title,
        album.creditedAs ?? '',
        album.label,
        String(album.year),
        ...album.genres,
        artist.artistName,
        artist.schoolOrMovement,
        artist.majorLabel,
        ...artist.instruments,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });
};

// Returns every year inclusively between yearStart and yearEnd.
export const getVisibleYears = (yearStart: number, yearEnd: number): number[] => {
  const start = Math.min(yearStart, yearEnd);
  const end = Math.max(yearStart, yearEnd);
  return Array.from({ length: end - start + 1 }, (_item, index) => start + index);
};

// Groups album entries into a map keyed by release year.
export const groupEntriesByYear = (
  entries: TimelineAlbumEntry[]
): Map<number, TimelineAlbumEntry[]> => {
  const map = new Map<number, TimelineAlbumEntry[]>();
  for (const entry of entries) {
    const existing = map.get(entry.album.year);
    if (existing) {
      existing.push(entry);
    } else {
      map.set(entry.album.year, [entry]);
    }
  }
  return map;
};

// Counts how many individual filter criteria are currently active.
export const countActiveFilters = (
  filters: FilterState,
  minYear: number,
  maxYear: number
): number => {
  let count = 0;
  if (filters.search.trim()) {
    count += 1;
  }
  count += filters.genres.length;
  count += filters.instruments.length;
  count += filters.labels.length;
  count += filters.artistIds.length;
  count += filters.movements.length;
  if (filters.yearStart > minYear || filters.yearEnd < maxYear) {
    count += 1;
  }
  return count;
};

const finalizeSwimlane = (
  id: string,
  label: string,
  entries: TimelineAlbumEntry[],
  options?: { subtitle?: string; accentColor?: string; artist?: Artist }
): SwimlaneRow => {
  const entriesByYear = groupEntriesByYear(entries);
  const years = Array.from(entriesByYear.keys()).sort((a, b) => a - b);
  const firstYear = years[0] ?? null;
  const lastYear = years[years.length - 1] ?? null;

  return {
    id,
    label,
    subtitle: options?.subtitle,
    accentColor: options?.accentColor,
    artist: options?.artist,
    entriesByYear,
    totalEntries: entries.length,
    firstYear,
    lastYear,
  };
};

// Organizes filtered entries into swimlane rows for genre, instrument, label, or artist views.
export const buildSwimlanes = (
  entries: TimelineAlbumEntry[],
  criterion: Exclude<GroupByCriterion, 'chronological'>,
  activeFilters: FilterState
): SwimlaneRow[] => {
  switch (criterion) {
    case 'genre': {
      const genresToCheck: Genre[] =
        activeFilters.genres.length > 0 ? activeFilters.genres : ALL_GENRES;

      return genresToCheck
        .map((genre) => {
          const matching = entries.filter((entry) => entry.album.genres.includes(genre));
          return finalizeSwimlane(genre, GENRE_META[genre].label, matching, {
            accentColor: GENRE_META[genre].color,
            subtitle: `${matching.length} ${matching.length === 1 ? 'release' : 'releases'}`,
          });
        })
        .filter((row) => row.totalEntries > 0);
    }

    case 'instrument': {
      const instrumentsToCheck: Instrument[] =
        activeFilters.instruments.length > 0 ? activeFilters.instruments : ALL_INSTRUMENTS;

      return instrumentsToCheck
        .map((instrument) => {
          const matching = entries.filter((entry) => entry.artist.instruments.includes(instrument));
          const artistCount = new Set(matching.map((entry) => entry.artist.id)).size;
          return finalizeSwimlane(instrument, INSTRUMENT_LABELS[instrument], matching, {
            subtitle: `${artistCount} ${artistCount === 1 ? 'artist' : 'artists'} · ${matching.length} ${matching.length === 1 ? 'album' : 'albums'}`,
          });
        })
        .filter((row) => row.totalEntries > 0)
        .sort((a, b) => (a.firstYear ?? 9999) - (b.firstYear ?? 9999));
    }

    case 'label': {
      const byLabel = new Map<string, TimelineAlbumEntry[]>();
      for (const entry of entries) {
        const list = byLabel.get(entry.album.label);
        if (list) {
          list.push(entry);
        } else {
          byLabel.set(entry.album.label, [entry]);
        }
      }

      return Array.from(byLabel.entries())
        .map(([label, list]) => {
          const artistCount = new Set(list.map((entry) => entry.artist.id)).size;
          return finalizeSwimlane(label, label, list, {
            subtitle: `${list.length} ${list.length === 1 ? 'release' : 'releases'} · ${artistCount} ${artistCount === 1 ? 'artist' : 'artists'}`,
          });
        })
        .sort((a, b) => {
          if (b.totalEntries !== a.totalEntries) {
            return b.totalEntries - a.totalEntries;
          }
          return (a.firstYear ?? 9999) - (b.firstYear ?? 9999);
        });
    }

    case 'artist': {
      const byArtist = new Map<string, { artist: Artist; list: TimelineAlbumEntry[] }>();
      for (const entry of entries) {
        const existing = byArtist.get(entry.artist.id);
        if (existing) {
          existing.list.push(entry);
        } else {
          byArtist.set(entry.artist.id, { artist: entry.artist, list: [entry] });
        }
      }

      return Array.from(byArtist.values())
        .map(({ artist, list }) => {
          const lifespan = artist.died ? `${artist.born}–${artist.died}` : `b. ${artist.born}`;
          const instrumentsText = artist.instruments
            .map((instrument) => INSTRUMENT_LABELS[instrument])
            .join(', ');
          const primaryGenre = artist.genres[0];
          return finalizeSwimlane(artist.id, artist.artistName, list, {
            artist,
            accentColor: primaryGenre ? GENRE_META[primaryGenre].color : undefined,
            subtitle: `${instrumentsText} · ${lifespan}`,
          });
        })
        .sort((a, b) => {
          const yearDiff = (a.firstYear ?? 9999) - (b.firstYear ?? 9999);
          if (yearDiff !== 0) {
            return yearDiff;
          }
          return a.label.localeCompare(b.label);
        });
    }
  }
};
