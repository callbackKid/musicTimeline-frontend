export {
  filterAcademicComposers,
  formatLifespan,
  getMovementById,
  getMovementsForTradition,
  getRelatedComposersByMovement,
} from './lib/catalog';
export { academicComposers } from './model/academicComposers';
export { academicMovements } from './model/academicMovements';
export {
  ACADEMIC_TIMELINE_MARKS,
  ACADEMIC_TRADITION_LABELS,
  ALL_ACADEMIC_TRADITIONS,
} from './model/constants';
export type {
  AcademicComposer,
  AcademicMovement,
  AcademicMovementId,
  AcademicTradition,
} from './model/types';
