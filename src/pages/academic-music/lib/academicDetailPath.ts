import {
  type AcademicComposer,
  academicComposers,
  type AcademicMovementId,
  academicMovements,
  type AcademicWork,
  workBelongsToMovement,
} from '@/entities/academic-movements';
import { ACADEMIC_DETAIL_PREFIX, isAcademicDetailPath } from '@/shared/lib/archivePaths';

export type AcademicDetail = {
  composer: AcademicComposer;
  movementId: AcademicMovementId;
  work: AcademicWork | null;
};

export const getAcademicDetailPath = ({ composer, movementId, work }: AcademicDetail): string => {
  const segments = work === null ? [movementId, composer.id] : [movementId, composer.id, work.id];
  return ACADEMIC_DETAIL_PREFIX + segments.map(encodeURIComponent).join('/');
};

export const resolveAcademicDetail = (pathname: string): AcademicDetail | null => {
  if (!isAcademicDetailPath(pathname)) {
    return null;
  }

  const [movementSlug, composerSlug, workSlug, ...extra] = pathname
    .slice(ACADEMIC_DETAIL_PREFIX.length)
    .replace(/\/$/u, '')
    .split('/');
  if (extra.length > 0) {
    return null;
  }

  const movement = academicMovements.find(({ id }) => id === movementSlug);
  const composer = academicComposers.find(({ id }) => id === composerSlug);
  if (movement === undefined || composer === undefined) {
    return null;
  }

  if (workSlug === undefined) {
    return composer.movementIds.includes(movement.id)
      ? { composer, movementId: movement.id, work: null }
      : null;
  }

  const work = composer.works.find(({ id }) => id === workSlug);
  if (work === undefined || !workBelongsToMovement(work, movement.id)) {
    return null;
  }
  return { composer, movementId: movement.id, work };
};
