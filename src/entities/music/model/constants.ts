import type { Genre, Instrument } from './types';

export const MIN_YEAR = 1955;

export const MAX_YEAR = 2018;

// Every year through 1986 has releases. Later acquisitions are more widely spaced.
const LAST_CONTINUOUS_YEAR = 1986;
export const ALL_YEARS: number[] = [
  ...Array.from(
    { length: LAST_CONTINUOUS_YEAR - MIN_YEAR + 1 },
    (_item, index) => MIN_YEAR + index
  ),
  1995,
  1996,
  2005,
  2017,
  MAX_YEAR,
];

export const ALL_GENRES = [
  'bebop',
  'big band',
  'cool',
  'hard bop',
  'post-bop',
  'modal',
  'spiritual jazz',
  'free jazz',
  'jazz-funk',
  'fusion',
  'bossa nova',
  'soul jazz',
  'avant-garde jazz',
  'jazz-rock',
  'contemporary jazz',
  'funk',
  'city pop',
  'jazz hop',
] as const;

export const ALL_INSTRUMENTS = [
  'piano',
  'keyboards',
  'organ',
  'saxophone',
  'trumpet',
  'trombone',
  'bass',
  'cello',
  'drums',
  'guitar',
  'shakuhachi',
  'flute',
  'clarinet',
  'vocals',
  'production',
  'shamisen',
  'percussion',
  'harp',
] as const;

export const GENRE_META: Record<
  Genre,
  { label: string; color: string; softBg: string; border: string }
> = {
  'bossa nova': {
    label: 'Bossa Nova',
    color: 'var(--genre-cool)',
    softBg: 'var(--genre-cool-bg)',
    border: 'var(--genre-cool-border)',
  },
  'soul jazz': {
    label: 'Soul Jazz',
    color: 'var(--genre-hard-bop)',
    softBg: 'var(--genre-hard-bop-bg)',
    border: 'var(--genre-hard-bop-border)',
  },
  'avant-garde jazz': {
    label: 'Avant-Garde Jazz',
    color: 'var(--genre-free)',
    softBg: 'var(--genre-free-bg)',
    border: 'var(--genre-free-border)',
  },
  'jazz-rock': {
    label: 'Jazz-Rock',
    color: 'var(--genre-fusion)',
    softBg: 'var(--genre-fusion-bg)',
    border: 'var(--genre-fusion-border)',
  },
  'contemporary jazz': {
    label: 'Contemporary Jazz',
    color: 'var(--genre-post-bop)',
    softBg: 'var(--genre-post-bop-bg)',
    border: 'var(--genre-post-bop-border)',
  },
  funk: {
    label: 'Funk',
    color: 'var(--genre-funk)',
    softBg: 'var(--genre-funk-bg)',
    border: 'var(--genre-funk-border)',
  },
  'city pop': {
    label: 'City Pop',
    color: 'var(--genre-funk)',
    softBg: 'var(--genre-funk-bg)',
    border: 'var(--genre-funk-border)',
  },
  'jazz hop': {
    label: 'Jazz Hop',
    color: 'var(--genre-funk)',
    softBg: 'var(--genre-funk-bg)',
    border: 'var(--genre-funk-border)',
  },
  bebop: {
    label: 'Bebop',
    color: 'var(--genre-bebop)',
    softBg: 'var(--genre-bebop-bg)',
    border: 'var(--genre-bebop-border)',
  },
  'big band': {
    label: 'Big Band',
    color: 'var(--genre-big-band)',
    softBg: 'var(--genre-big-band-bg)',
    border: 'var(--genre-big-band-border)',
  },
  cool: {
    label: 'Cool',
    color: 'var(--genre-cool)',
    softBg: 'var(--genre-cool-bg)',
    border: 'var(--genre-cool-border)',
  },
  'hard bop': {
    label: 'Hard Bop',
    color: 'var(--genre-hard-bop)',
    softBg: 'var(--genre-hard-bop-bg)',
    border: 'var(--genre-hard-bop-border)',
  },
  'post-bop': {
    label: 'Post-Bop',
    color: 'var(--genre-post-bop)',
    softBg: 'var(--genre-post-bop-bg)',
    border: 'var(--genre-post-bop-border)',
  },
  modal: {
    label: 'Modal',
    color: 'var(--genre-modal)',
    softBg: 'var(--genre-modal-bg)',
    border: 'var(--genre-modal-border)',
  },
  'spiritual jazz': {
    label: 'Spiritual Jazz',
    color: 'var(--genre-spiritual)',
    softBg: 'var(--genre-spiritual-bg)',
    border: 'var(--genre-spiritual-border)',
  },
  'free jazz': {
    label: 'Free Jazz',
    color: 'var(--genre-free)',
    softBg: 'var(--genre-free-bg)',
    border: 'var(--genre-free-border)',
  },
  'jazz-funk': {
    label: 'Jazz-Funk',
    color: 'var(--genre-funk)',
    softBg: 'var(--genre-funk-bg)',
    border: 'var(--genre-funk-border)',
  },
  fusion: {
    label: 'Fusion',
    color: 'var(--genre-fusion)',
    softBg: 'var(--genre-fusion-bg)',
    border: 'var(--genre-fusion-border)',
  },
};

export const INSTRUMENT_LABELS: Record<Instrument, string> = {
  piano: 'Piano',
  keyboards: 'Keyboards',
  organ: 'Organ',
  saxophone: 'Saxophone',
  trumpet: 'Trumpet',
  trombone: 'Trombone',
  bass: 'Bass',
  cello: 'Cello',
  drums: 'Drums',
  guitar: 'Guitar',
  shakuhachi: 'Shakuhachi',
  flute: 'Flute',
  clarinet: 'Clarinet',
  vocals: 'Vocals',
  production: 'Production',
  shamisen: 'Shamisen',
  percussion: 'Percussion',
  harp: 'Harp',
};
