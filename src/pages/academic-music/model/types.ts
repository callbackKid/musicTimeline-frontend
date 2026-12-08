import type {
  AcademicComposer,
  AcademicMovement,
  AcademicTradition,
} from '@/entities/academic-movements';

export type AcademicViewMode = 'timeline' | 'composers' | 'movements';

export type AcademicTimelineGrouping = 'tradition' | 'movement';

export type TraditionFilter = AcademicTradition | 'all';

export type GroupedComposerSection = {
  id: string;
  label: string;
  composers: AcademicComposer[];
  movement?: AcademicMovement;
};
