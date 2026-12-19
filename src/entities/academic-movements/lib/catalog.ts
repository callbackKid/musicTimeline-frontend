import { academicConnections } from '../model/academicConnections';
import { academicMovements } from '../model/academicMovements';
import { ALL_ACADEMIC_COUNTRIES } from '../model/constants';
import type {
  AcademicComposer,
  AcademicCountry,
  AcademicMovement,
  AcademicMovementId,
  AcademicWork,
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
  era: 'classical-and-romantic',
  characteristics: '',
  accentColor: 'var(--genre-cool)',
  accentSoftBg: 'var(--genre-cool-bg)',
  accentBorder: 'var(--genre-cool-border)',
};

export const getMovementById = (movementId: AcademicMovementId): AcademicMovement =>
  movementsById.get(movementId) ?? fallbackMovement;

export const getMovementsForCountry = (
  composers: readonly AcademicComposer[],
  country: AcademicCountry | null
): AcademicMovement[] => {
  const matchingMovementIds = new Set<AcademicMovementId>();
  for (const composer of composers) {
    if (country !== null && composer.country !== country) {
      continue;
    }
    for (const movementId of composer.movementIds) {
      matchingMovementIds.add(movementId);
    }
  }
  return academicMovements.filter((movement) => matchingMovementIds.has(movement.id));
};

export const getCountriesForMovement = (
  composers: readonly AcademicComposer[],
  movementId: AcademicMovementId | null
): AcademicCountry[] => {
  const matchingCountries = new Set<AcademicCountry>();
  for (const composer of composers) {
    if (movementId !== null && !composer.movementIds.includes(movementId)) {
      continue;
    }
    matchingCountries.add(composer.country);
  }
  return ALL_ACADEMIC_COUNTRIES.filter((country) => matchingCountries.has(country));
};

export const formatLifespan = (born: number, died?: number): string =>
  died !== undefined ? `${born}–${died}` : `b. ${born}`;

export const getWorkTimelineYear = (work: AcademicWork): number =>
  work.publicationYear ?? work.year;

export const getWorkTimelineDateLabel = (work: AcademicWork): string =>
  work.publicationYear === undefined
    ? (work.dateLabel ?? String(work.year))
    : `pub. ${work.publicationYear}`;

export const workBelongsToMovement = (
  work: AcademicWork,
  movementId: AcademicMovementId
): boolean =>
  work.movementId === movementId || work.relatedMovementIds?.includes(movementId) === true;

const normalizeSearchText = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .replace(/[’′]/gu, "'")
    .replace(/[”″]/gu, '"');

export const filterAcademicComposers = (
  composers: readonly AcademicComposer[],
  options: {
    search: string;
    selectedCountry: AcademicCountry | null;
    selectedMovementId: AcademicMovementId | null;
  }
): AcademicComposer[] => {
  const normalizedSearch = normalizeSearchText(options.search.trim());
  const connectedComposerIds = new Set(
    normalizedSearch.length === 0
      ? []
      : academicConnections
          .filter((connection) =>
            [connection.title, connection.detail].some((value) =>
              normalizeSearchText(value).includes(normalizedSearch)
            )
          )
          .flatMap((connection) => connection.composerIds)
  );

  return composers.filter((composer) => {
    if (options.selectedCountry !== null && composer.country !== options.selectedCountry) {
      return false;
    }

    if (
      options.selectedMovementId !== null &&
      !composer.movementIds.includes(options.selectedMovementId)
    ) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const matchesProfile = [composer.name, composer.summary].some((value) =>
        normalizeSearchText(value).includes(normalizedSearch)
      );
      const matchesWork = composer.works.some(
        (work) =>
          (options.selectedMovementId === null ||
            workBelongsToMovement(work, options.selectedMovementId)) &&
          [work.title, work.genre, work.note, work.leadInstrument].some(
            (value) => value !== undefined && normalizeSearchText(value).includes(normalizedSearch)
          )
      );

      if (!matchesProfile && !matchesWork && !connectedComposerIds.has(composer.id)) {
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
