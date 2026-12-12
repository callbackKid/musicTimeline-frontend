import type { Artist, Genre, Instrument, TimelineAlbumEntry } from '@/entities/music';

import type { ALL_GROUP_BY_CRITERIA, ALL_LAYOUT_ORIENTATIONS } from './constants';

export type GroupByCriterion = (typeof ALL_GROUP_BY_CRITERIA)[number];

export type LayoutOrientation = (typeof ALL_LAYOUT_ORIENTATIONS)[number];

export type FilterState = {
  search: string;
  genres: Genre[];
  instruments: Instrument[];
  labels: string[];
  artistIds: string[];
  movements: string[];
  yearStart: number;
  yearEnd: number;
};

export type SwimlaneRow = {
  id: string;
  label: string;
  subtitle?: string;
  accentColor?: string;
  artist?: Artist;
  entriesByYear: Map<number, TimelineAlbumEntry[]>;
  totalEntries: number;
  firstYear: number | null;
  lastYear: number | null;
};
