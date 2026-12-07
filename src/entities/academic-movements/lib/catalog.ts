import { academicMovements } from '../model/academicMovements';
import type {
  AcademicComposer,
  AcademicEra,
  AcademicMovement,
  AcademicTradition,
  AcademicWork,
} from '../model/types';

const movementsById = new Map<string, AcademicMovement>(
  academicMovements.map((movement) => [movement.id, movement])
);

const fallbackMovement: AcademicMovement = {
  id: 'classical-foundation',
  name: 'Classical & Early Romantic Foundation',
  period: 'Late 18th century to the 1820s',
  startYear: 1780,
  endYear: 1830,
  era: 'late-19th-early-20th',
  characteristics: '',
  accentColor: 'var(--genre-cool)',
  accentSoftBg: 'var(--genre-cool-bg)',
  accentBorder: 'var(--genre-cool-border)',
};

export const getMovementById = (movementId: string): AcademicMovement =>
  movementsById.get(movementId) ?? fallbackMovement;

export const getWorkYoutubeUrl = (composerName: string, work: AcademicWork): string => {
  if (work.youtubeUrl !== undefined && work.youtubeUrl.length > 0) {
    return work.youtubeUrl;
  }
  const query = encodeURIComponent(`${composerName} ${work.title}`);
  return `https://www.youtube.com/results?search_query=${query}`;
};

export const getWorkSpotifyUrl = (composerName: string, work: AcademicWork): string => {
  if (work.spotifyUrl !== undefined && work.spotifyUrl.length > 0) {
    return work.spotifyUrl;
  }
  const query = encodeURIComponent(`${composerName} ${work.title}`);
  return `https://open.spotify.com/search/${query}`;
};

export const formatLifespan = (born: number, died?: number): string =>
  died !== undefined ? `${born}–${died}` : `b. ${born}`;

export const getComposerWorkSpan = (
  composer: AcademicComposer
): { startYear: number; endYear: number } => {
  const years = composer.works.map((work) => work.year);
  return {
    startYear: Math.min(...years),
    endYear: Math.max(...years),
  };
};

export const filterAcademicComposers = (
  composers: AcademicComposer[],
  options: {
    search: string;
    selectedTradition: AcademicTradition | 'all';
    selectedEras: AcademicEra[];
    selectedMovementId: string | null;
  }
): AcademicComposer[] => {
  const normalizedSearch = options.search.trim().toLowerCase();

  return composers.filter((composer) => {
    if (options.selectedTradition !== 'all' && composer.tradition !== options.selectedTradition) {
      return false;
    }

    if (
      options.selectedEras.length > 0 &&
      !composer.eras.some((era) => options.selectedEras.includes(era))
    ) {
      return false;
    }

    if (
      options.selectedMovementId !== null &&
      !composer.movementIds.includes(options.selectedMovementId)
    ) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const movementNames = composer.movementIds.map((id) => getMovementById(id).name);
      const haystack = [
        composer.name,
        composer.nationality,
        composer.summary,
        ...movementNames,
        ...composer.works.flatMap((work) => [work.title, String(work.year), work.note ?? '']),
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });
};

export const getRelatedComposersByMovement = (
  composers: AcademicComposer[],
  targetComposer: AcademicComposer
): AcademicComposer[] => {
  const movementSet = new Set(targetComposer.movementIds);
  return composers
    .filter(
      (candidate) =>
        candidate.id !== targetComposer.id &&
        candidate.movementIds.some((id) => movementSet.has(id))
    )
    .slice(0, 8);
};

export const getWorksForMovement = (
  composers: AcademicComposer[],
  movementId: string
): { composer: AcademicComposer; work: AcademicWork }[] => {
  const entries: { composer: AcademicComposer; work: AcademicWork }[] = [];
  for (const composer of composers) {
    for (const work of composer.works) {
      if (work.movementId === movementId) {
        entries.push({ composer, work });
      }
    }
  }
  return entries.sort((a, b) => a.work.year - b.work.year);
};
