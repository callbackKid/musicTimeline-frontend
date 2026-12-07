export {
  filterAcademicComposers,
  formatLifespan,
  getMovementById,
  getRelatedComposersByMovement,
  getWorksForMovement,
} from './lib/catalog';
export { academicComposers } from './model/academicComposers';
export { academicMovements } from './model/academicMovements';
export {
  ACADEMIC_ERA_LABELS,
  ACADEMIC_TIMELINE_MARKS,
  ACADEMIC_TRADITION_LABELS,
  ALL_ACADEMIC_ERAS,
  ALL_ACADEMIC_TRADITIONS,
} from './model/constants';
export type {
  AcademicComposer,
  AcademicEra,
  AcademicMovement,
  AcademicTradition,
} from './model/types';
