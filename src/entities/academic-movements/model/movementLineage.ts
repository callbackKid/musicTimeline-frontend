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

export type AcademicMovementEdgeKind = 'lineage' | 'reaction' | 'overlap';

export type AcademicMovementEdge = {
  from: AcademicMovementId;
  to: AcademicMovementId;
  kind: AcademicMovementEdgeKind;
  label: string;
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
    label: 'Classical to Modern',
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
  romanticism: 'core',
  'late-romanticism': 'core',
  'early-modernism': 'core',
  expressionism: 'core',
  neoclassicism: 'core',
  'postwar-avant-garde': 'core',
  'chilean-concert-music': 'core',
  'neo-romanticism': 'core',
  'new-simplicity': 'core',
  postmodernism: 'core',
  impressionism: 'timbral',
  'french-impressionism': 'timbral',
  'symbolism-and-mystic-modernism': 'timbral',
  'les-six': 'timbral',
  'musique-concrete-and-early-electronic': 'timbral',
  'computer-music': 'timbral',
  'live-electronics-and-acousmatic': 'timbral',
  sonorism: 'timbral',
  'spectral-music': 'timbral',
  'second-viennese-school': 'serial',
  'twelve-tone-composition': 'serial',
  'postwar-serialism': 'serial',
  'stochastic-and-algorithmic-music': 'complexity',
  'new-complexity': 'complexity',
  'folk-influenced-modernism': 'folk',
  primitivism: 'folk',
  'early-soviet-avant-garde': 'soviet',
  'constructivism-and-machine-music': 'soviet',
  'soviet-classical-music': 'soviet',
  'postwar-soviet-modernism': 'soviet',
  'musical-collage-and-polystylism': 'soviet',
  'american-ultramodernism': 'experimental',
  'jazz-in-classical-music': 'experimental',
  'spiritual-music': 'minimal',
  tintinnabuli: 'minimal',
  'aleatoric-and-experimental': 'experimental',
  'instrumental-theatre': 'experimental',
  'soundscape-and-deep-listening': 'experimental',
  'third-stream': 'experimental',
  minimalism: 'minimal',
  postminimalism: 'minimal',
  totalism: 'minimal',
  'multimedia-and-performance-art': 'experimental',
};

export const ACADEMIC_MOVEMENT_EDGES: readonly AcademicMovementEdge[] = [
  {
    from: 'classical-foundation',
    to: 'romanticism',
    kind: 'lineage',
    label: 'Beethoven’s variations and linked movements inspire new ways to unify a work',
  },
  {
    from: 'romanticism',
    to: 'late-romanticism',
    kind: 'lineage',
    label: 'Themes return across movements in new harmonic and instrumental settings',
  },
  {
    from: 'late-romanticism',
    to: 'impressionism',
    kind: 'reaction',
    label: 'Non-functional color reacting against Wagnerian chromaticism',
  },
  {
    from: 'impressionism',
    to: 'french-impressionism',
    kind: 'lineage',
    label: 'Parisian core led by Debussy and Ravel',
  },
  {
    from: 'late-romanticism',
    to: 'symbolism-and-mystic-modernism',
    kind: 'lineage',
    label: 'Ecstatic chromaticism and synthetic chords',
  },
  {
    from: 'symbolism-and-mystic-modernism',
    to: 'early-soviet-avant-garde',
    kind: 'lineage',
    label: 'Scriabinian harmony into early Soviet experiments',
  },
  {
    from: 'late-romanticism',
    to: 'early-modernism',
    kind: 'overlap',
    label: 'Continuity across Strauss, Mahler, and early Stravinsky',
  },
  {
    from: 'late-romanticism',
    to: 'expressionism',
    kind: 'lineage',
    label: 'Hyper-chromatic tension pushed into free atonality',
  },
  {
    from: 'late-romanticism',
    to: 'second-viennese-school',
    kind: 'lineage',
    label: 'Developing variation from Brahms and Wagner',
  },
  {
    from: 'second-viennese-school',
    to: 'expressionism',
    kind: 'overlap',
    label: 'Atonal Viennese expressionist phase',
  },
  {
    from: 'expressionism',
    to: 'twelve-tone-composition',
    kind: 'lineage',
    label: 'Systematizing emancipated dissonance into rows',
  },
  {
    from: 'expressionism',
    to: 'new-objectivity',
    kind: 'reaction',
    label: 'Weimar turn toward clarity and topical theatre',
  },
  {
    from: 'french-impressionism',
    to: 'les-six',
    kind: 'reaction',
    label: 'Anti-impressionist Parisian wit around Satie and Cocteau',
  },
  {
    from: 'early-modernism',
    to: 'primitivism',
    kind: 'overlap',
    label: 'Ritual rhythm and ostinato in The Rite of Spring',
  },
  {
    from: 'early-modernism',
    to: 'neoclassicism',
    kind: 'reaction',
    label: 'Return to balanced Classical and Baroque forms',
  },
  {
    from: 'early-modernism',
    to: 'early-soviet-avant-garde',
    kind: 'overlap',
    label: 'Parallel 1910s–1920s Russian modernist circles',
  },
  {
    from: 'les-six',
    to: 'jazz-in-classical-music',
    kind: 'overlap',
    label: 'Milhaud’s Harlem jazz uptake in La création du monde',
  },
  {
    from: 'second-viennese-school',
    to: 'twelve-tone-composition',
    kind: 'lineage',
    label: 'Schoenberg’s method adopted by Berg and Webern',
  },
  {
    from: 'twelve-tone-composition',
    to: 'postwar-serialism',
    kind: 'lineage',
    label: 'Pitch rows extended to rhythm, dynamics, and attack',
  },
  {
    from: 'early-soviet-avant-garde',
    to: 'soviet-classical-music',
    kind: 'overlap',
    label: 'Shared Soviet institutional context after 1932',
  },
  {
    from: 'early-soviet-avant-garde',
    to: 'musique-concrete-and-early-electronic',
    kind: 'overlap',
    label: 'Optical drawn sound as early electronic precursor',
  },
  {
    from: 'soviet-classical-music',
    to: 'postwar-soviet-modernism',
    kind: 'overlap',
    label: 'Thaw-era modernism emerging within Soviet institutions',
  },
  {
    from: 'jazz-in-classical-music',
    to: 'third-stream',
    kind: 'lineage',
    label: 'Concert-jazz fusion formalized by Gunther Schuller',
  },
  {
    from: 'musique-concrete-and-early-electronic',
    to: 'computer-music',
    kind: 'overlap',
    label: 'Studio electronics intersecting with digital synthesis',
  },
  {
    from: 'musique-concrete-and-early-electronic',
    to: 'spectral-music',
    kind: 'overlap',
    label: 'Acoustic analysis and electronic sound transformation',
  },
  {
    from: 'postwar-serialism',
    to: 'new-complexity',
    kind: 'lineage',
    label: 'Parametric precision pushed to dense polyrhythmic detail',
  },
  {
    from: 'postwar-avant-garde',
    to: 'sonorism',
    kind: 'lineage',
    label: 'Timbral clusters and extended textures in Poland',
  },
  {
    from: 'sonorism',
    to: 'spectral-music',
    kind: 'overlap',
    label: 'Focus on acoustic timbre and overtone color',
  },
  {
    from: 'postwar-avant-garde',
    to: 'musical-collage-and-polystylism',
    kind: 'overlap',
    label: 'Berio and Zimmermann layering historical quotations',
  },
  {
    from: 'postwar-avant-garde',
    to: 'chilean-concert-music',
    kind: 'overlap',
    label: 'Leni Alexander’s chamber music and Pablo Aranda’s studies with Franco Donatoni',
  },
  {
    from: 'live-electronics-and-acousmatic',
    to: 'chilean-concert-music',
    kind: 'overlap',
    label: 'Amplification and reverberation in Juan Amenábar’s Feed-back for violin',
  },
  {
    from: 'neoclassicism',
    to: 'chilean-concert-music',
    kind: 'overlap',
    label: 'Stravinskian counterpoint in Hernán Ramírez’s brass miniatures',
  },
  {
    from: 'postwar-soviet-modernism',
    to: 'musical-collage-and-polystylism',
    kind: 'lineage',
    label: 'Schnittke’s polystylistic collisions',
  },
  {
    from: 'spiritual-music',
    to: 'tintinnabuli',
    kind: 'lineage',
    label: 'Sacred stillness distilled into Pärt’s triadic technique',
  },
  {
    from: 'aleatoric-and-experimental',
    to: 'minimalism',
    kind: 'overlap',
    label: 'Shared downtown experimental circles and process scores',
  },
  {
    from: 'minimalism',
    to: 'postminimalism',
    kind: 'lineage',
    label: 'Minimalist pulse expanded with richer harmony and drama',
  },
  {
    from: 'aleatoric-and-experimental',
    to: 'multimedia-and-performance-art',
    kind: 'overlap',
    label: 'Happenings, staging, and live performance actions',
  },
  {
    from: 'early-modernism',
    to: 'futurism',
    kind: 'overlap',
    label: 'Noise aesthetics and industrial sound manifestos',
  },
  {
    from: 'futurism',
    to: 'musique-concrete-and-early-electronic',
    kind: 'overlap',
    label: 'Early noise aesthetic anticipating recorded-sound collage',
  },
  {
    from: 'early-modernism',
    to: 'new-objectivity',
    kind: 'overlap',
    label: 'Interwar functional music and Weimar opera',
  },
  {
    from: 'microtonal-music',
    to: 'spectral-music',
    kind: 'overlap',
    label: 'Microtonal intervals realizing acoustic partials',
  },
  {
    from: 'aleatoric-and-experimental',
    to: 'fluxus',
    kind: 'lineage',
    label: 'Cage’s classes and event-score practices',
  },
  {
    from: 'fluxus',
    to: 'multimedia-and-performance-art',
    kind: 'lineage',
    label: 'Event scores expanding into interdisciplinary performance',
  },
  {
    from: 'computer-music',
    to: 'spectral-music',
    kind: 'overlap',
    label: 'Risset and IRCAM synthesis models informing spectral harmony',
  },
  {
    from: 'early-modernism',
    to: 'american-ultramodernism',
    kind: 'overlap',
    label: 'Independent American dissonant counterpoint and clusters',
  },
  {
    from: 'american-ultramodernism',
    to: 'aleatoric-and-experimental',
    kind: 'lineage',
    label: 'Cowell and Ives mentoring postwar American experimentalism',
  },
  {
    from: 'futurism',
    to: 'constructivism-and-machine-music',
    kind: 'lineage',
    label: 'Mechanical percussion and locomotive rhythms',
  },
  {
    from: 'early-soviet-avant-garde',
    to: 'constructivism-and-machine-music',
    kind: 'overlap',
    label: 'Industrial constructivism in Mosolov and Deshevov',
  },
  {
    from: 'postwar-serialism',
    to: 'stochastic-and-algorithmic-music',
    kind: 'reaction',
    label: 'Xenakis replacing serial rows with probability models',
  },
  {
    from: 'stochastic-and-algorithmic-music',
    to: 'computer-music',
    kind: 'lineage',
    label: 'Algorithmic composition driving computer-assisted scores',
  },
  {
    from: 'stochastic-and-algorithmic-music',
    to: 'new-complexity',
    kind: 'overlap',
    label: 'High-density mathematical and rhythmic structures',
  },
  {
    from: 'musique-concrete-and-early-electronic',
    to: 'live-electronics-and-acousmatic',
    kind: 'lineage',
    label: 'Tape studio practice moving to real-time live processing',
  },
  {
    from: 'live-electronics-and-acousmatic',
    to: 'soundscape-and-deep-listening',
    kind: 'overlap',
    label: 'Room acoustics, spatial listening, and environmental sound',
  },
  {
    from: 'aleatoric-and-experimental',
    to: 'instrumental-theatre',
    kind: 'lineage',
    label: 'Composed performer gestures and stage interplay',
  },
  {
    from: 'instrumental-theatre',
    to: 'multimedia-and-performance-art',
    kind: 'overlap',
    label: 'Theatrical staging merged with multimedia performance',
  },
  {
    from: 'aleatoric-and-experimental',
    to: 'soundscape-and-deep-listening',
    kind: 'overlap',
    label: 'Expanded listening to environmental and ambient sound',
  },
  {
    from: 'musical-collage-and-polystylism',
    to: 'postmodernism',
    kind: 'lineage',
    label: 'Quotation and polystylism entering broader pluralism',
  },
  {
    from: 'postmodernism',
    to: 'neo-romanticism',
    kind: 'overlap',
    label: 'Return to tonal and Romantic idioms in the 1970s',
  },
  {
    from: 'postwar-avant-garde',
    to: 'new-simplicity',
    kind: 'reaction',
    label: 'Direct emotional gesture reacting against structuralism',
  },
  {
    from: 'postminimalism',
    to: 'totalism',
    kind: 'lineage',
    label: 'Downtown pulse fused with rock energy and polyrhythm',
  },
];
