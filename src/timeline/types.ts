import type { Album, Artist, Genre, Instrument } from '../types';

export type EntityDisplayMode = 'albums' | 'artists';

export type GroupByCriterion =
  | 'chronological'
  | 'genre'
  | 'instrument'
  | 'label'
  | 'artist';

export type LayoutOrientation = 'horizontal' | 'vertical';

export interface CardVisibleFields {
  artist: boolean;
  label: boolean;
  genres: boolean;
  instruments: boolean;
  creditedAs: boolean;
}

export interface TimelineAlbumEntry {
  key: string;
  album: Album;
  artist: Artist;
}

export interface FilterState {
  search: string;
  genres: Genre[];
  instruments: Instrument[];
  labels: string[];
  artistIds: string[];
  movements: string[];
  yearStart: number;
  yearEnd: number;
}

export interface SwimlaneRow {
  id: string;
  label: string;
  subtitle?: string;
  accentColor?: string;
  artist?: Artist;
  entriesByYear: Map<number, TimelineAlbumEntry[]>;
  totalEntries: number;
  firstYear: number | null;
  lastYear: number | null;
}

export interface SelectionState {
  artistId: string;
  albumKey?: string;
}
