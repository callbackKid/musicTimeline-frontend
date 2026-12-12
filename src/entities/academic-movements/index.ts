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
export type {
  AcademicComposer,
  AcademicCountry,
  AcademicMovement,
  AcademicMovementId,
} from './model/types';
