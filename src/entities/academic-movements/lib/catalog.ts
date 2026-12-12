import { academicMovements } from '../model/academicMovements';
import type {
  AcademicComposer,
  AcademicMovement,
  AcademicMovementId,
  AcademicTradition,
} from '../model/types';

const movementsById = new Map<AcademicMovementId, AcademicMovement>(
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

export const getMovementById = (movementId: AcademicMovementId): AcademicMovement =>
  movementsById.get(movementId) ?? fallbackMovement;

export const getMovementsForTradition = (
  composers: readonly AcademicComposer[],
  tradition: AcademicTradition | 'all'
): AcademicMovement[] => {
  const matchingMovementIds = new Set<AcademicMovementId>();
  for (const composer of composers) {
    if (tradition !== 'all' && composer.tradition !== tradition) {
      continue;
    }
    for (const movementId of composer.movementIds) {
      matchingMovementIds.add(movementId);
    }
  }
  return academicMovements.filter((movement) => matchingMovementIds.has(movement.id));
};

export const formatLifespan = (born: number, died?: number): string =>
  died !== undefined ? `${born}–${died}` : `b. ${born}`;

export const filterAcademicComposers = (
  composers: readonly AcademicComposer[],
  options: {
    search: string;
    selectedTradition: AcademicTradition | 'all';
    selectedMovementId: AcademicMovementId | null;
  }
): AcademicComposer[] => {
  const normalizedSearch = options.search.trim().toLowerCase();

  return composers.filter((composer) => {
    if (options.selectedTradition !== 'all' && composer.tradition !== options.selectedTradition) {
      return false;
    }

    if (
      options.selectedMovementId !== null &&
      !composer.movementIds.includes(options.selectedMovementId)
    ) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const matchesName = composer.name.toLowerCase().includes(normalizedSearch);
      const matchesWork = composer.works.some((work) =>
        work.title.toLowerCase().includes(normalizedSearch)
      );

      if (!matchesName && !matchesWork) {
        return false;
      }
    }

    return true;
  });
};

export const getRelatedComposersByMovement = (
  composers: readonly AcademicComposer[],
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
