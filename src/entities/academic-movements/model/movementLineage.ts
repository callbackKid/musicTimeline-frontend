import type { AcademicMovementId } from './types';

export type AcademicBranchLaneId =
  'serial' | 'complexity' | 'timbral' | 'core' | 'folk' | 'soviet' | 'experimental' | 'minimal';

export type AcademicBranchLane = {
  id: AcademicBranchLaneId;
  label: string;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
};

export type AcademicMovementEdge = {
  from: AcademicMovementId;
  to: AcademicMovementId;
};

export const ACADEMIC_BRANCH_LANES: readonly AcademicBranchLane[] = [
  {
    id: 'serial',
    label: 'Serial',
    accentColor: 'var(--genre-free)',
    accentSoftBg: 'var(--genre-free-bg)',
    accentBorder: 'var(--genre-free-border)',
  },
  {
    id: 'complexity',
    label: 'Complexity',
    accentColor: 'var(--genre-spiritual)',
    accentSoftBg: 'var(--genre-spiritual-bg)',
    accentBorder: 'var(--genre-spiritual-border)',
  },
  {
    id: 'timbral',
    label: 'Timbral & Electronic',
    accentColor: 'var(--genre-cool)',
    accentSoftBg: 'var(--genre-cool-bg)',
    accentBorder: 'var(--genre-cool-border)',
  },
  {
    id: 'core',
    label: 'Core Modernism',
    accentColor: 'var(--genre-bebop)',
    accentSoftBg: 'var(--genre-bebop-bg)',
    accentBorder: 'var(--genre-bebop-border)',
  },
  {
    id: 'folk',
    label: 'Folk',
    accentColor: 'var(--genre-post-bop)',
    accentSoftBg: 'var(--genre-post-bop-bg)',
    accentBorder: 'var(--genre-post-bop-border)',
  },
  {
    id: 'soviet',
    label: 'Soviet',
    accentColor: 'var(--genre-hard-bop)',
    accentSoftBg: 'var(--genre-hard-bop-bg)',
    accentBorder: 'var(--genre-hard-bop-border)',
  },
  {
    id: 'experimental',
    label: 'Experimental',
    accentColor: 'var(--genre-funk)',
    accentSoftBg: 'var(--genre-funk-bg)',
    accentBorder: 'var(--genre-funk-border)',
  },
  {
    id: 'minimal',
    label: 'Minimal',
    accentColor: 'var(--genre-fusion)',
    accentSoftBg: 'var(--genre-fusion-bg)',
    accentBorder: 'var(--genre-fusion-border)',
  },
] as const;

export const MOVEMENT_BRANCH_LANE: Record<AcademicMovementId, AcademicBranchLaneId> = {
  futurism: 'timbral',
  'microtonal-music': 'timbral',
  'new-objectivity': 'core',
  fluxus: 'experimental',
  'classical-foundation': 'core',
  'late-romanticism': 'core',
  'early-modernism': 'core',
  neoclassicism: 'core',
  'postwar-avant-garde-and-sonorism': 'core',
  'neo-romanticism': 'core',
  'french-impressionism': 'timbral',
  'les-six': 'timbral',
  'musique-concrete-and-early-electronic': 'timbral',
  'computer-music': 'timbral',
  'spectral-music': 'timbral',
  'second-viennese-school': 'serial',
  'twelve-tone-composition': 'serial',
  'postwar-serialism': 'serial',
  'new-complexity': 'complexity',
  'folk-influenced-modernism': 'folk',
  primitivism: 'folk',
  'early-soviet-avant-garde': 'soviet',
  'soviet-classical-music': 'soviet',
  'postwar-soviet-modernism': 'soviet',
  'musical-collage-and-polystylism': 'soviet',
  'jazz-in-classical-music': 'experimental',
  'spiritual-music-and-tintinnabuli': 'minimal',
  'aleatoric-and-experimental': 'experimental',
  'third-stream': 'experimental',
  'minimalism-and-postminimalism': 'minimal',
  'multimedia-and-performance-art': 'experimental',
};

export const ACADEMIC_MOVEMENT_EDGES: readonly AcademicMovementEdge[] = [
  { from: 'classical-foundation', to: 'late-romanticism' },
  { from: 'late-romanticism', to: 'french-impressionism' },
  { from: 'late-romanticism', to: 'early-modernism' },
  { from: 'late-romanticism', to: 'second-viennese-school' },
  { from: 'late-romanticism', to: 'folk-influenced-modernism' },
  { from: 'french-impressionism', to: 'les-six' },
  { from: 'french-impressionism', to: 'spiritual-music-and-tintinnabuli' },
  { from: 'early-modernism', to: 'primitivism' },
  { from: 'early-modernism', to: 'neoclassicism' },
  { from: 'early-modernism', to: 'early-soviet-avant-garde' },
  { from: 'early-modernism', to: 'jazz-in-classical-music' },
  { from: 'primitivism', to: 'early-soviet-avant-garde' },
  { from: 'les-six', to: 'neoclassicism' },
  { from: 'les-six', to: 'jazz-in-classical-music' },
  { from: 'second-viennese-school', to: 'twelve-tone-composition' },
  { from: 'twelve-tone-composition', to: 'postwar-serialism' },
  { from: 'early-soviet-avant-garde', to: 'soviet-classical-music' },
  { from: 'early-soviet-avant-garde', to: 'musique-concrete-and-early-electronic' },
  { from: 'soviet-classical-music', to: 'postwar-soviet-modernism' },
  { from: 'jazz-in-classical-music', to: 'third-stream' },
  { from: 'musique-concrete-and-early-electronic', to: 'computer-music' },
  { from: 'musique-concrete-and-early-electronic', to: 'spectral-music' },
  { from: 'postwar-serialism', to: 'postwar-avant-garde-and-sonorism' },
  { from: 'postwar-serialism', to: 'aleatoric-and-experimental' },
  { from: 'postwar-serialism', to: 'new-complexity' },
  { from: 'postwar-avant-garde-and-sonorism', to: 'spectral-music' },
  { from: 'postwar-avant-garde-and-sonorism', to: 'musical-collage-and-polystylism' },
  { from: 'postwar-soviet-modernism', to: 'musical-collage-and-polystylism' },
  { from: 'postwar-soviet-modernism', to: 'spiritual-music-and-tintinnabuli' },
  { from: 'aleatoric-and-experimental', to: 'minimalism-and-postminimalism' },
  { from: 'aleatoric-and-experimental', to: 'multimedia-and-performance-art' },
  { from: 'minimalism-and-postminimalism', to: 'neo-romanticism' },
  { from: 'spiritual-music-and-tintinnabuli', to: 'neo-romanticism' },
  { from: 'early-modernism', to: 'futurism' },
  { from: 'futurism', to: 'musique-concrete-and-early-electronic' },
  { from: 'early-modernism', to: 'new-objectivity' },
  { from: 'microtonal-music', to: 'spectral-music' },
  { from: 'aleatoric-and-experimental', to: 'fluxus' },
  { from: 'fluxus', to: 'multimedia-and-performance-art' },
  { from: 'computer-music', to: 'spectral-music' },
];
