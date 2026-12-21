import { type CardVisibleFields, MAX_YEAR, MIN_YEAR } from '@/entities/music';

import type { FilterState, GroupByCriterion } from './types';

export const ALL_GROUP_BY_CRITERIA = [
  'chronological',
  'genre',
  'instrument',
  'label',
  'artist',
] as const;

export const ALL_LAYOUT_ORIENTATIONS = ['horizontal', 'vertical'] as const;

export const GROUP_BY_OPTIONS: readonly {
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

export const ERA_PRESETS: readonly {
  id: string;
  label: string;
  start: number;
  end: number;
}[] = [
  { id: 'all', label: 'All (1955–2018)', start: MIN_YEAR, end: MAX_YEAR },
  { id: 'fifties', label: 'Postwar 50s', start: 1955, end: 1959 },
  { id: 'sixties', label: '60s Bop & Modal', start: 1960, end: 1969 },
  { id: 'early70s', label: '70–75 Golden Era', start: 1970, end: 1975 },
  { id: 'late70s', label: '76–81 Fusion Wave', start: 1976, end: 1981 },
  { id: 'eighties', label: '82–86', start: 1982, end: 1986 },
  { id: 'later', label: '1995–2018', start: 1995, end: MAX_YEAR },
];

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

export const DEFAULT_CARD_FIELDS: CardVisibleFields = {
  artist: true,
  label: true,
  genres: true,
  instruments: false,
  creditedAs: false,
};
