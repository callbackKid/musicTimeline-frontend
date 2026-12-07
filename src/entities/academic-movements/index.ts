export {
  filterAcademicComposers,
  formatLifespan,
  getComposerWorkSpan,
  getMovementById,
  getRelatedComposersByMovement,
  getWorksForMovement,
  getWorkSpotifyUrl,
  getWorkYoutubeUrl,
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
export type { AcademicComposer, AcademicEra, AcademicTradition } from './model/types';
