export type AcademicEra =
  | 'late-19th-early-20th'
  | 'interwar-mid-century'
  | 'postwar-avant-garde'
  | 'late-20th-contemporary';

export type AcademicWork = {
  composer: string;
  title: string;
  year: number;
  note?: string;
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
  works: AcademicWork[];
};
