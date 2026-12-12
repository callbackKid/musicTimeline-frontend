import type { AcademicTradition } from './types';

export const ACADEMIC_TIMELINE_MARKS = [
  1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020,
] as const;

export const ALL_ACADEMIC_TRADITIONS = ['russian-soviet', 'international'] as const;

export const ACADEMIC_MOVEMENT_IDS = [
  'classical-foundation',
  'late-romanticism',
  'french-impressionism',
  'early-modernism',
  'folk-influenced-modernism',
  'second-viennese-school',
  'primitivism',
  'neoclassicism',
  'early-soviet-avant-garde',
  'les-six',
  'soviet-classical-music',
  'jazz-in-classical-music',
  'twelve-tone-composition',
  'spiritual-music-and-tintinnabuli',
  'musique-concrete-and-early-electronic',
  'postwar-serialism',
  'aleatoric-and-experimental',
  'postwar-avant-garde-and-sonorism',
  'third-stream',
  'computer-music',
  'postwar-soviet-modernism',
  'minimalism-and-postminimalism',
  'musical-collage-and-polystylism',
  'spectral-music',
  'neo-romanticism',
  'multimedia-and-performance-art',
  'new-complexity',
] as const;

export const ACADEMIC_TRADITION_LABELS: Record<AcademicTradition, string> = {
  'russian-soviet': 'Russian & Soviet',
  international: 'International',
};
