import type { Artist, Genre, Instrument, TimelineAlbumEntry } from '@/entities/music';

export type GroupByCriterion = 'chronological' | 'genre' | 'instrument' | 'label' | 'artist';

export type LayoutOrientation = 'horizontal' | 'vertical';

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
