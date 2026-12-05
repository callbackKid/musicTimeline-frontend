/* Filter state and timeline grouping types. */

import type { Artist, Genre, Instrument, TimelineAlbumEntry } from '@/entities/music';

// Supported criteria for organizing the timeline into lanes.
export type GroupByCriterion = 'chronological' | 'genre' | 'instrument' | 'label' | 'artist';

// Orientation of the chronological timeline view.
export type LayoutOrientation = 'horizontal' | 'vertical';

// Active multi-criteria filter selections.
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

// Single row in the grouped swimlane timeline matrix.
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
