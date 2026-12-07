import type { AcademicComposer, AcademicTradition } from '@/entities/academic-movements';

export type AcademicViewMode = 'timeline' | 'composers' | 'movements';

export type TraditionFilter = AcademicTradition | 'all';

export type GroupedComposerSection = {
  id: AcademicTradition;
  label: string;
  composers: AcademicComposer[];
};
