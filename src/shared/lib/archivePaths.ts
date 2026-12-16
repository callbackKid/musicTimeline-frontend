export const ACADEMIC_DETAIL_PREFIX = '/academic/';

export const isAcademicDetailPath = (pathname: string): boolean =>
  pathname.startsWith(ACADEMIC_DETAIL_PREFIX);
