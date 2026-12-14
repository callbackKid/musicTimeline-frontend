import {
  type AcademicComposer,
  type AcademicCountry,
  type AcademicMovement,
  type AcademicMovementId,
  workBelongsToMovement,
} from '@/entities/academic-movements';

import type {
  AcademicGrouping,
  GroupedComposerSection,
  GroupedComposerSubgroup,
} from '../model/types';

const groupComposersByCountry = (
  composers: readonly AcademicComposer[]
): Array<{ country: AcademicCountry; composers: AcademicComposer[] }> => {
  const byCountry = new Map<AcademicCountry, AcademicComposer[]>();
  for (const composer of composers) {
    const existing = byCountry.get(composer.country);
    if (existing !== undefined) {
      existing.push(composer);
    } else {
      byCountry.set(composer.country, [composer]);
    }
  }

  return Array.from(byCountry.entries())
    .sort(([countryA], [countryB]) => countryA.localeCompare(countryB))
    .map(([country, group]) => ({ country, composers: group }));
};

const getSortedMovements = (
  movements: readonly AcademicMovement[],
  selectedMovementId: AcademicMovementId | null
): AcademicMovement[] =>
  movements
    .filter((movement) => selectedMovementId === null || movement.id === selectedMovementId)
    .sort((a, b) => a.startYear - b.startYear);

export const buildGroupedComposerSections = (
  composers: readonly AcademicComposer[],
  movements: readonly AcademicMovement[],
  grouping: AcademicGrouping,
  selectedMovementId: AcademicMovementId | null
): GroupedComposerSection[] => {
  switch (grouping) {
    case 'country':
      return groupComposersByCountry(composers).map(({ country, composers: countryComposers }) => ({
        id: country,
        label: country,
        composers: countryComposers,
      }));

    case 'movement':
      return getSortedMovements(movements, selectedMovementId)
        .map((movement) => ({
          id: movement.id,
          label: movement.name,
          movement,
          composers: composers.filter(
            (composer) =>
              composer.movementIds.includes(movement.id) &&
              composer.works.some((work) => workBelongsToMovement(work, movement.id))
          ),
        }))
        .filter((section) => section.composers.length > 0);

    case 'movement-country':
      return getSortedMovements(movements, selectedMovementId)
        .map((movement) => {
          const movementComposers = composers.filter(
            (composer) =>
              composer.movementIds.includes(movement.id) &&
              composer.works.some((work) => workBelongsToMovement(work, movement.id))
          );
          const subgroups: GroupedComposerSubgroup[] = groupComposersByCountry(
            movementComposers
          ).map(({ country, composers: countryComposers }) => ({
            id: `${movement.id}:${country}`,
            label: country,
            movement,
            composers: countryComposers,
          }));
          return {
            id: movement.id,
            label: movement.name,
            movement,
            composers: movementComposers,
            subgroups,
          };
        })
        .filter((section) => section.composers.length > 0);

    case 'country-movement': {
      const sortedMovements = getSortedMovements(movements, selectedMovementId);
      return groupComposersByCountry(composers)
        .map(({ country, composers: countryComposers }) => {
          const subgroups: GroupedComposerSubgroup[] = sortedMovements
            .map((movement) => ({
              id: `${country}:${movement.id}`,
              label: movement.name,
              movement,
              composers: countryComposers.filter(
                (composer) =>
                  composer.movementIds.includes(movement.id) &&
                  composer.works.some((work) => workBelongsToMovement(work, movement.id))
              ),
            }))
            .filter((subgroup) => subgroup.composers.length > 0);
          return {
            id: country,
            label: country,
            composers: countryComposers,
            subgroups,
          };
        })
        .filter((section) => section.subgroups.length > 0);
    }
  }
};
