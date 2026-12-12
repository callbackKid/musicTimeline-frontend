import type { AcademicTradition } from './types';

export const ACADEMIC_TIMELINE_MARKS = [
  1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020,
] as const;

export const ALL_ACADEMIC_TRADITIONS: AcademicTradition[] = ['russian-soviet', 'international'];

export const ACADEMIC_TRADITION_LABELS: Record<AcademicTradition, string> = {
  'russian-soviet': 'Russian & Soviet',
  international: 'International',
};
