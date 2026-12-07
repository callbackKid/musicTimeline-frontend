import type { AcademicEra, AcademicTradition } from './types';

export const ACADEMIC_TIMELINE_MARKS = [
  1800, 1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020,
] as const;

export const ALL_ACADEMIC_ERAS: AcademicEra[] = [
  'late-19th-early-20th',
  'interwar-mid-century',
  'postwar-avant-garde',
  'late-20th-contemporary',
];

export const ACADEMIC_ERA_LABELS: Record<AcademicEra, string> = {
  'late-19th-early-20th': 'Late 19th – Early 20th c.',
  'interwar-mid-century': 'Interwar & Mid-Century',
  'postwar-avant-garde': 'Postwar Avant-Garde',
  'late-20th-contemporary': 'Late 20th c. & Contemporary',
};

export const ALL_ACADEMIC_TRADITIONS: AcademicTradition[] = ['russian-soviet', 'international'];

export const ACADEMIC_TRADITION_LABELS: Record<AcademicTradition, string> = {
  'russian-soviet': 'Russian & Soviet',
  international: 'International',
};
