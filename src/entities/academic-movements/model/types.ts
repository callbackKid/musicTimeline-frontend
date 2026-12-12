import type { ACADEMIC_MOVEMENT_IDS, ALL_ACADEMIC_TRADITIONS } from './constants';

export type AcademicEra =
  | 'late-19th-early-20th'
  | 'interwar-mid-century'
  | 'postwar-avant-garde'
  | 'late-20th-contemporary';

export type AcademicTradition = (typeof ALL_ACADEMIC_TRADITIONS)[number];

export type AcademicMovementId = (typeof ACADEMIC_MOVEMENT_IDS)[number];

export type AcademicWork = {
  id: string;
  title: string;
  year: number;
  movementId: AcademicMovementId;
  note?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
};

export type AcademicComposer = {
  id: string;
  name: string;
  born: number;
  died?: number;
  nationality: string;
  tradition: AcademicTradition;
  primaryMovementId: AcademicMovementId;
  movementIds: AcademicMovementId[];
  eras: AcademicEra[];
  summary: string;
  works: AcademicWork[];
};

export type AcademicMovement = {
  id: AcademicMovementId;
  name: string;
  period: string;
  startYear: number;
  endYear: number;
  era: AcademicEra;
  characteristics: string;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
};
