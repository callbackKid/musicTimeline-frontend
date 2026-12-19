import type { ACADEMIC_MOVEMENT_IDS, ALL_ACADEMIC_COUNTRIES } from './constants';

export type AcademicEra =
  | 'classical-and-romantic'
  | 'late-19th-early-20th'
  | 'interwar-mid-century'
  | 'postwar-avant-garde'
  | 'late-20th-contemporary';

export type AcademicCountry = (typeof ALL_ACADEMIC_COUNTRIES)[number];

export type AcademicMovementId = (typeof ACADEMIC_MOVEMENT_IDS)[number];

export type AcademicWork = {
  id: string;
  // Joint works use one shared record in each credited composer's dossier.
  composerIds?: readonly string[];
  title: string;
  year: number;
  publicationYear?: number;
  movementId: AcademicMovementId;
  leadInstrument: string;
  relatedMovementIds?: AcademicMovementId[];
  dateLabel?: string;
  genre?: string;
  reference?: string;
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
  country: AcademicCountry;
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
