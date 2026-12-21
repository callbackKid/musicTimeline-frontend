export const AMERICAN_JAZZ_STYLE_IDS = [
  'blues',
  'archaic-jazz',
  'folk-blues',
  'new-orleans',
  'dixieland',
  'stride-piano',
  'chicago',
  'kansas-city',
  'swing',
  'new-orleans-revival',
  'bebop',
  'progressive-jazz',
  'latin-jazz',
  'cool',
  'tristano-school',
  'west-coast',
  'mainstream',
  'hard-bop',
  'soul-jazz',
  'free-jazz',
  'aacm',
  'funk',
  'fusion',
  'free-funk',
  'jazz-today',
  'soul',
  'third-stream',
  'modal',
  'avant-garde',
  'post-bop',
  'spiritual-jazz',
  'jazz-funk',
  'jazz-rock',
  'ambient',
  'jazz-hop',
] as const;

export type AmericanJazzStyleId = (typeof AMERICAN_JAZZ_STYLE_IDS)[number];

export type AmericanJazzBranchLaneId =
  'roots' | 'early' | 'swing' | 'modern' | 'cool' | 'groove' | 'avant';

export type AmericanJazzBranchLane = {
  id: AmericanJazzBranchLaneId;
  label: string;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
};

export type AmericanJazzEdgeKind = 'lineage' | 'reaction' | 'overlap';

export type AmericanJazzEdge = {
  from: AmericanJazzStyleId;
  to: AmericanJazzStyleId;
  kind: AmericanJazzEdgeKind;
  label: string;
};

export type AmericanJazzStyle = {
  id: AmericanJazzStyleId;
  name: string;
  period: string;
  startYear: number;
  endYear: number;
  description: string;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
};

export type AmericanJazzRecording = {
  id: string;
  title: string;
  year: number;
  styleId: AmericanJazzStyleId;
  relatedStyleIds?: AmericanJazzStyleId[];
  label: string;
  note?: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
};

export type AmericanJazzMusician = {
  id: string;
  name: string;
  born: number | null;
  isEnsemble?: boolean;
  died: number | null;
  instruments: string[];
  primaryStyleId: AmericanJazzStyleId;
  styleIds: AmericanJazzStyleId[];
  summary: string;
  recordings: AmericanJazzRecording[];
};
