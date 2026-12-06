import type { AcademicEra, AcademicMovement } from '../model/types';

export const getAllComposers = (movements: AcademicMovement[]): string[] => {
  const names = new Set<string>();
  for (const movement of movements) {
    for (const work of movement.works) {
      names.add(work.composer);
    }
  }
  return Array.from(names).sort((a, b) => a.localeCompare(b));
};

export const filterAcademicMovements = (
  movements: AcademicMovement[],
  options: {
    search: string;
    selectedEras: AcademicEra[];
    selectedComposer: string | null;
  }
): AcademicMovement[] => {
  const normalizedSearch = options.search.trim().toLowerCase();

  return movements.filter((movement) => {
    if (options.selectedEras.length > 0 && !options.selectedEras.includes(movement.era)) {
      return false;
    }

    if (
      options.selectedComposer !== null &&
      !movement.works.some((work) => work.composer === options.selectedComposer)
    ) {
      return false;
    }

    if (normalizedSearch.length > 0) {
      const haystack = [
        movement.name,
        movement.period,
        movement.characteristics,
        ...movement.works.flatMap((work) => [
          work.composer,
          work.title,
          String(work.year),
          work.note ?? '',
        ]),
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

export const getRelatedMovementsByComposer = (
  movements: AcademicMovement[],
  targetMovement: AcademicMovement
): AcademicMovement[] => {
  const composers = new Set(targetMovement.works.map((work) => work.composer));
  return movements.filter(
    (candidate) =>
      candidate.id !== targetMovement.id &&
      candidate.works.some((work) => composers.has(work.composer))
  );
};
