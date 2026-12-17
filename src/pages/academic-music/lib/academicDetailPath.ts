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

const LEGACY_MOVEMENT_ALIASES: Readonly<Record<string, AcademicMovementId>> = {
  'minimalism-and-postminimalism': 'minimalism',
  'postwar-avant-garde-and-sonorism': 'postwar-avant-garde',
  'spiritual-music-and-tintinnabuli': 'spiritual-music',
};

const resolveMovementId = (slug: string | undefined): AcademicMovementId | undefined => {
  if (slug === undefined) {
    return undefined;
  }
  const direct = academicMovements.find(({ id }) => id === slug);
  if (direct !== undefined) {
    return direct.id;
  }
  return LEGACY_MOVEMENT_ALIASES[slug];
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

  const resolvedMovementId = resolveMovementId(movementSlug);
  const composer = academicComposers.find(({ id }) => id === composerSlug);
  if (resolvedMovementId === undefined || composer === undefined) {
    return null;
  }

  if (workSlug === undefined) {
    if (composer.movementIds.includes(resolvedMovementId)) {
      return { composer, movementId: resolvedMovementId, work: null };
    }
    return movementSlug !== resolvedMovementId
      ? { composer, movementId: composer.primaryMovementId, work: null }
      : null;
  }

  const work = composer.works.find(({ id }) => id === workSlug);
  if (work === undefined) {
    return null;
  }
  if (workBelongsToMovement(work, resolvedMovementId)) {
    return { composer, movementId: resolvedMovementId, work };
  }
  return movementSlug !== resolvedMovementId
    ? { composer, movementId: work.movementId, work }
    : null;
};
