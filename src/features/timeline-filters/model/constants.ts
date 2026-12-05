/* Default filter values, era presets, and timeline lane definitions. */

import { type CardVisibleFields, MAX_YEAR, MIN_YEAR } from '@/entities/music';

import type { FilterState, GroupByCriterion } from './types';

// Options for organizing the timeline into lanes.
export const GROUP_BY_OPTIONS: {
  value: GroupByCriterion;
  label: string;
  description: string;
}[] = [
  {
    value: 'chronological',
    label: 'Year',
    description: 'Single chronological spine by release year',
  },
  {
    value: 'genre',
    label: 'Genre',
    description: 'Swimlanes showing how each style evolves across years',
  },
  {
    value: 'instrument',
    label: 'Instrument',
    description: 'Swimlanes organized by lead instruments',
  },
  {
    value: 'label',
    label: 'Label',
    description: 'Swimlanes organized by record label',
  },
  {
    value: 'artist',
    label: 'Artist',
    description: 'Career timelines showing each artist’s releases over time',
  },
];

// Quick year-range presets highlighting eras in Japanese jazz.
export const ERA_PRESETS: {
  id: string;
  label: string;
  start: number;
  end: number;
}[] = [
  { id: 'all', label: 'All (1955–81)', start: 1955, end: 1981 },
  { id: 'fifties', label: 'Postwar 50s', start: 1955, end: 1959 },
  { id: 'sixties', label: '60s Bop & Modal', start: 1960, end: 1969 },
  { id: 'early70s', label: '70–75 Golden Era', start: 1970, end: 1975 },
  { id: 'late70s', label: '76–81 Fusion Wave', start: 1976, end: 1981 },
];

// Initial unfiltered state covering the entire archive span.
export const DEFAULT_FILTERS: FilterState = {
  search: '',
  genres: [],
  instruments: [],
  labels: [],
  artistIds: [],
  movements: [],
  yearStart: MIN_YEAR,
  yearEnd: MAX_YEAR,
};

// Default metadata rows shown on timeline album cards.
export const DEFAULT_CARD_FIELDS: CardVisibleFields = {
  artist: true,
  label: true,
  genres: true,
  instruments: false,
  creditedAs: false,
};
