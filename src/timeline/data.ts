import type { Artist, Genre, Instrument } from '../types';
import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  GENRE_META,
  INSTRUMENT_LABELS,
} from './constants';
import type {
  FilterState,
  GroupByCriterion,
  SwimlaneRow,
  TimelineAlbumEntry,
} from './types';

export function buildAlbumEntries(artists: Artist[]): TimelineAlbumEntry[] {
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
    if (artistCmp !== 0) return artistCmp;
    return a.album.title.localeCompare(b.album.title);
  });
}

export function getAllLabels(entries: TimelineAlbumEntry[]): string[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    counts.set(entry.album.label, (counts.get(entry.album.label) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
}

export function getAllMovements(entries: TimelineAlbumEntry[]): string[] {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const movement = entry.artist.schoolOrMovement;
    counts.set(movement, (counts.get(movement) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
}

export function getArtistMap(artists: Artist[]): Map<string, Artist> {
  return new Map(artists.map((artist) => [artist.id, artist]));
}

export function filterAlbumEntries(
  entries: TimelineAlbumEntry[],
  filters: FilterState,
): TimelineAlbumEntry[] {
  const normalizedSearch = filters.search.trim().toLowerCase();

  return entries.filter(({ album, artist }) => {
    if (album.year < filters.yearStart || album.year > filters.yearEnd) {
      return false;
    }

    if (
      filters.artistIds.length > 0 &&
      !filters.artistIds.includes(artist.id)
    ) {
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
      !filters.instruments.some((inst) => artist.instruments.includes(inst))
    ) {
      return false;
    }

    if (filters.labels.length > 0 && !filters.labels.includes(album.label)) {
      return false;
    }

    if (
      filters.movements.length > 0 &&
      !filters.movements.includes(artist.schoolOrMovement)
    ) {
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
}

export function getVisibleYears(yearStart: number, yearEnd: number): number[] {
  const start = Math.min(yearStart, yearEnd);
  const end = Math.max(yearStart, yearEnd);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

export function groupEntriesByYear(
  entries: TimelineAlbumEntry[],
): Map<number, TimelineAlbumEntry[]> {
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
}

export function countActiveFilters(
  filters: FilterState,
  minYear: number,
  maxYear: number,
): number {
  let count = 0;
  if (filters.search.trim()) count += 1;
  count += filters.genres.length;
  count += filters.instruments.length;
  count += filters.labels.length;
  count += filters.artistIds.length;
  count += filters.movements.length;
  if (filters.yearStart > minYear || filters.yearEnd < maxYear) count += 1;
  return count;
}

function finalizeSwimlane(
  id: string,
  label: string,
  entries: TimelineAlbumEntry[],
  options?: { subtitle?: string; accentColor?: string; artist?: Artist },
): SwimlaneRow {
  const entriesByYear = groupEntriesByYear(entries);
  const years = Array.from(entriesByYear.keys()).sort((a, b) => a - b);
  return {
    id,
    label,
    subtitle: options?.subtitle,
    accentColor: options?.accentColor,
    artist: options?.artist,
    entriesByYear,
    totalEntries: entries.length,
    firstYear: years.length > 0 ? years[0] : null,
    lastYear: years.length > 0 ? years[years.length - 1] : null,
  };
}

export function buildSwimlanes(
  entries: TimelineAlbumEntry[],
  criterion: Exclude<GroupByCriterion, 'chronological'>,
  activeFilters: FilterState,
): SwimlaneRow[] {
  if (criterion === 'genre') {
    const genresToCheck: Genre[] =
      activeFilters.genres.length > 0 ? activeFilters.genres : ALL_GENRES;

    return genresToCheck
      .map((genre) => {
        const matching = entries.filter((e) => e.album.genres.includes(genre));
        return finalizeSwimlane(genre, GENRE_META[genre].label, matching, {
          accentColor: GENRE_META[genre].color,
          subtitle: `${matching.length} ${matching.length === 1 ? 'release' : 'releases'}`,
        });
      })
      .filter((row) => row.totalEntries > 0);
  }

  if (criterion === 'instrument') {
    const instrumentsToCheck: Instrument[] =
      activeFilters.instruments.length > 0
        ? activeFilters.instruments
        : ALL_INSTRUMENTS;

    return instrumentsToCheck
      .map((inst) => {
        const matching = entries.filter((e) =>
          e.artist.instruments.includes(inst),
        );
        const artistCount = new Set(matching.map((e) => e.artist.id)).size;
        return finalizeSwimlane(inst, INSTRUMENT_LABELS[inst], matching, {
          subtitle: `${artistCount} ${artistCount === 1 ? 'artist' : 'artists'} · ${matching.length} ${matching.length === 1 ? 'album' : 'albums'}`,
        });
      })
      .filter((row) => row.totalEntries > 0)
      .sort((a, b) => (a.firstYear ?? 9999) - (b.firstYear ?? 9999));
  }

  if (criterion === 'label') {
    const byLabel = new Map<string, TimelineAlbumEntry[]>();
    for (const entry of entries) {
      const list = byLabel.get(entry.album.label);
      if (list) list.push(entry);
      else byLabel.set(entry.album.label, [entry]);
    }

    return Array.from(byLabel.entries())
      .map(([label, list]) => {
        const artistCount = new Set(list.map((e) => e.artist.id)).size;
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

  // criterion === 'artist'
  const byArtist = new Map<string, { artist: Artist; list: TimelineAlbumEntry[] }>();
  for (const entry of entries) {
    const existing = byArtist.get(entry.artist.id);
    if (existing) existing.list.push(entry);
    else byArtist.set(entry.artist.id, { artist: entry.artist, list: [entry] });
  }

  return Array.from(byArtist.values())
    .map(({ artist, list }) => {
      const lifespan = artist.died
        ? `${artist.born}–${artist.died}`
        : `b. ${artist.born}`;
      const insts = artist.instruments
        .map((inst) => INSTRUMENT_LABELS[inst])
        .join(', ');
      const primaryGenre = artist.genres[0];
      return finalizeSwimlane(artist.id, artist.artistName, list, {
        artist,
        accentColor: primaryGenre ? GENRE_META[primaryGenre].color : undefined,
        subtitle: `${insts} · ${lifespan}`,
      });
    })
    .sort((a, b) => {
      const yearDiff = (a.firstYear ?? 9999) - (b.firstYear ?? 9999);
      if (yearDiff !== 0) return yearDiff;
      return a.label.localeCompare(b.label);
    });
}

export function getRelatedArtistSet(
  artistsById: Map<string, Artist>,
  focusedArtistId: string | null,
): Set<string> {
  const related = new Set<string>();
  if (!focusedArtistId) return related;

  const focused = artistsById.get(focusedArtistId);
  if (focused?.relatedArtistIds) {
    for (const id of focused.relatedArtistIds) related.add(id);
  }
  // Also include reverse links so relationships feel symmetrical
  for (const artist of artistsById.values()) {
    if (artist.relatedArtistIds?.includes(focusedArtistId)) {
      related.add(artist.id);
    }
  }
  related.delete(focusedArtistId);
  return related;
}
