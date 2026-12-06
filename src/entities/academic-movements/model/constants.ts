import type { AcademicEra } from './types';

export const ACADEMIC_MIN_YEAR = 1860;
export const ACADEMIC_MAX_YEAR = 2010;

export const ACADEMIC_DECADE_MARKS = [1860, 1880, 1900, 1920, 1940, 1960, 1980, 2000] as const;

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
