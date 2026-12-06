export {
  filterAcademicMovements,
  getAllComposers,
  getRelatedMovementsByComposer,
} from './lib/catalog';
export { academicMovements } from './model/academicMovements';
export {
  ACADEMIC_DECADE_MARKS,
  ACADEMIC_ERA_LABELS,
  ACADEMIC_MAX_YEAR,
  ACADEMIC_MIN_YEAR,
  ALL_ACADEMIC_ERAS,
} from './model/constants';
export type { AcademicEra, AcademicMovement } from './model/types';
