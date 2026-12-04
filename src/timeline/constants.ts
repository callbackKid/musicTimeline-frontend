import type { Genre, Instrument } from '../types';
import type { CardVisibleFields, FilterState, GroupByCriterion } from './types';

export const MIN_YEAR = 1955;
export const MAX_YEAR = 1981;

export const ALL_YEARS: number[] = Array.from(
  { length: MAX_YEAR - MIN_YEAR + 1 },
  (_, index) => MIN_YEAR + index,
);

export const ALL_GENRES: Genre[] = [
  'bebop',
  'big band',
  'cool',
  'hard bop',
  'post-bop',
  'modal',
  'spiritual jazz',
  'free jazz',
  'jazz-funk',
  'fusion',
];

export const ALL_INSTRUMENTS: Instrument[] = [
  'piano',
  'keyboards',
  'organ',
  'saxophone',
  'trumpet',
  'trombone',
  'bass',
  'cello',
  'drums',
  'guitar',
  'shakuhachi',
  'flute',
];

export const GENRE_META: Record<
  Genre,
  { label: string; color: string; softBg: string; border: string }
> = {
  bebop: {
    label: 'Bebop',
    color: '#9F3A2C',
    softBg: '#F9ECE9',
    border: '#E6C2BC',
  },
  'big band': {
    label: 'Big Band',
    color: '#8C5B1A',
    softBg: '#F8F0E2',
    border: '#E4CFA9',
  },
  cool: {
    label: 'Cool',
    color: '#2B5B7A',
    softBg: '#E9F2F7',
    border: '#BCD4E3',
  },
  'hard bop': {
    label: 'Hard Bop',
    color: '#B84426',
    softBg: '#FAEDE8',
    border: '#E8C5B8',
  },
  'post-bop': {
    label: 'Post-Bop',
    color: '#325A48',
    softBg: '#EAF3EE',
    border: '#BED7CA',
  },
  modal: {
    label: 'Modal',
    color: '#22476E',
    softBg: '#E8EEF5',
    border: '#B8C9DE',
  },
  'spiritual jazz': {
    label: 'Spiritual Jazz',
    color: '#6B3E6B',
    softBg: '#F3EBF3',
    border: '#D8BED8',
  },
  'free jazz': {
    label: 'Free Jazz',
    color: '#8D2B4A',
    softBg: '#F7E9EE',
    border: '#E0BAC7',
  },
  'jazz-funk': {
    label: 'Jazz-Funk',
    color: '#A96116',
    softBg: '#FAF0E4',
    border: '#E7CCA9',
  },
  fusion: {
    label: 'Fusion',
    color: '#1E666B',
    softBg: '#E6F3F4',
    border: '#B5D7DA',
  },
};

export const INSTRUMENT_LABELS: Record<Instrument, string> = {
  piano: 'Piano',
  keyboards: 'Keyboards',
  organ: 'Organ',
  saxophone: 'Saxophone',
  trumpet: 'Trumpet',
  trombone: 'Trombone',
  bass: 'Bass',
  cello: 'Cello',
  drums: 'Drums',
  guitar: 'Guitar',
  shakuhachi: 'Shakuhachi',
  flute: 'Flute',
};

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
