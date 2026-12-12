export {
  filterAcademicComposers,
  formatLifespan,
  getCountriesForMovement,
  getMovementById,
  getMovementsForCountry,
  getRelatedComposersByMovement,
} from './lib/catalog';
export { academicComposers } from './model/academicComposers';
export { academicMovements } from './model/academicMovements';
export { ACADEMIC_TIMELINE_MARKS } from './model/constants';
export {
  ACADEMIC_BRANCH_LANES,
  ACADEMIC_MOVEMENT_EDGES,
  type AcademicBranchLane,
  type AcademicBranchLaneId,
  MOVEMENT_BRANCH_LANE,
} from './model/movementLineage';
export type {
  AcademicComposer,
  AcademicCountry,
  AcademicMovement,
  AcademicMovementId,
  AcademicWork,
} from './model/types';
