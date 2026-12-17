export {
  filterAcademicComposers,
  formatLifespan,
  getCountriesForMovement,
  getMovementById,
  getMovementsForCountry,
  getRelatedComposersByMovement,
  getWorkTimelineDateLabel,
  getWorkTimelineYear,
  workBelongsToMovement,
} from './lib/catalog';
export { academicConnections } from './model/academicConnections';
export { academicComposers } from './model/academicComposers';
export { academicMovements } from './model/academicMovements';
export { ACADEMIC_TIMELINE_MARKS } from './model/constants';
export {
  ACADEMIC_BRANCH_LANES,
  ACADEMIC_MOVEMENT_EDGES,
  type AcademicBranchLane,
  type AcademicBranchLaneId,
  type AcademicMovementEdgeKind,
  MOVEMENT_BRANCH_LANE,
} from './model/movementLineage';
export type {
  AcademicComposer,
  AcademicCountry,
  AcademicMovement,
  AcademicMovementId,
  AcademicWork,
} from './model/types';
