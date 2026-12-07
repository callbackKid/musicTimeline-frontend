export type AcademicEra =
  | 'late-19th-early-20th'
  | 'interwar-mid-century'
  | 'postwar-avant-garde'
  | 'late-20th-contemporary';

export type AcademicTradition = 'russian-soviet' | 'international';

export type AcademicWork = {
  id: string;
  title: string;
  year: number;
  movementId: string;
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
  primaryMovementId: string;
  movementIds: string[];
  eras: AcademicEra[];
  summary: string;
  works: AcademicWork[];
};

export type AcademicMovement = {
  id: string;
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
