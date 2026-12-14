import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  type Genre,
  type Instrument,
  MAX_YEAR,
  MIN_YEAR,
} from '@/entities/music';

import {
  ALL_GROUP_BY_CRITERIA,
  ALL_LAYOUT_ORIENTATIONS,
  DEFAULT_FILTERS,
} from '../model/constants';
import type { FilterState, GroupByCriterion, LayoutOrientation } from '../model/types';

export type TimelineUrlState = {
  groupBy: GroupByCriterion;
  orientation: LayoutOrientation;
  filters: FilterState;
};

export type TimelineUrlValidationOptions = {
  validLabels: readonly string[];
  validArtistIds: readonly string[];
  validMovements: readonly string[];
};

export const TIMELINE_QUERY_KEYS = [
  'group',
  'layout',
  'q',
  'genre',
  'instrument',
  'label',
  'artist',
  'movement',
  'from',
  'to',
] as const;

const VALID_GROUP_BY_SET = new Set<string>(ALL_GROUP_BY_CRITERIA);
const VALID_ORIENTATION_SET = new Set<string>(ALL_LAYOUT_ORIENTATIONS);
const VALID_GENRE_SET = new Set<string>(ALL_GENRES);
const VALID_INSTRUMENT_SET = new Set<string>(ALL_INSTRUMENTS);

const isGroupBy = (value: string): value is GroupByCriterion => VALID_GROUP_BY_SET.has(value);

const isOrientation = (value: string): value is LayoutOrientation =>
  VALID_ORIENTATION_SET.has(value);

const isGenre = (value: string): value is Genre => VALID_GENRE_SET.has(value);

const isInstrument = (value: string): value is Instrument => VALID_INSTRUMENT_SET.has(value);

const parseYear = (raw: string | null, fallback: number): number => {
  if (raw === null || !/^\d{4}$/.test(raw)) {
    return fallback;
  }
  const parsed = Number(raw);
  if (parsed < MIN_YEAR || parsed > MAX_YEAR) {
    return fallback;
  }
  return parsed;
};

const uniqueValues = <Value extends string>(values: Value[]): Value[] =>
  Array.from(new Set(values));

export const parseTimelineUrlState = (
  searchString: string,
  options: TimelineUrlValidationOptions
): TimelineUrlState => {
  const params = new URLSearchParams(searchString);
  const validLabelSet = new Set(options.validLabels);
  const validArtistSet = new Set(options.validArtistIds);
  const validMovementSet = new Set(options.validMovements);

  const rawGroupBy = params.get('group');
  const groupBy: GroupByCriterion =
    rawGroupBy !== null && isGroupBy(rawGroupBy) ? rawGroupBy : 'chronological';

  const rawOrientation = params.get('layout');
  const orientation: LayoutOrientation =
    rawOrientation !== null && isOrientation(rawOrientation) ? rawOrientation : 'horizontal';

  const rawSearch = params.get('q') ?? '';
  const genres = uniqueValues(params.getAll('genre').filter(isGenre));
  const instruments = uniqueValues(params.getAll('instrument').filter(isInstrument));
  const labels = uniqueValues(params.getAll('label').filter((item) => validLabelSet.has(item)));
  const artistIds = uniqueValues(
    params.getAll('artist').filter((item) => validArtistSet.has(item))
  );
  const movements = uniqueValues(
    params.getAll('movement').filter((item) => validMovementSet.has(item))
  );

  const parsedStart = parseYear(params.get('from'), DEFAULT_FILTERS.yearStart);
  const parsedEnd = parseYear(params.get('to'), DEFAULT_FILTERS.yearEnd);
  const yearStart = Math.min(parsedStart, parsedEnd);
  const yearEnd = Math.max(parsedStart, parsedEnd);

  return {
    groupBy,
    orientation,
    filters: {
      search: rawSearch,
      genres,
      instruments,
      labels,
      artistIds,
      movements,
      yearStart,
      yearEnd,
    },
  };
};

export const serializeTimelineUrlState = (state: TimelineUrlState, searchString = ''): string => {
  const params = new URLSearchParams(searchString);
  for (const key of TIMELINE_QUERY_KEYS) {
    params.delete(key);
  }

  if (state.groupBy !== 'chronological') {
    params.set('group', state.groupBy);
  }
  if (state.orientation !== 'horizontal') {
    params.set('layout', state.orientation);
  }
  if (state.filters.search.trim().length > 0) {
    params.set('q', state.filters.search.trim());
  }
  for (const genre of state.filters.genres) {
    params.append('genre', genre);
  }
  for (const instrument of state.filters.instruments) {
    params.append('instrument', instrument);
  }
  for (const label of state.filters.labels) {
    params.append('label', label);
  }
  for (const artistId of state.filters.artistIds) {
    params.append('artist', artistId);
  }
  for (const movement of state.filters.movements) {
    params.append('movement', movement);
  }
  if (state.filters.yearStart > MIN_YEAR) {
    params.set('from', String(state.filters.yearStart));
  }
  if (state.filters.yearEnd < MAX_YEAR) {
    params.set('to', String(state.filters.yearEnd));
  }

  const query = params.toString();
  return query.length > 0 ? `?${query}` : '';
};
