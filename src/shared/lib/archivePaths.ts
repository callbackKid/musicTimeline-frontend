export const ACADEMIC_DETAIL_PREFIX = '/academic/';

export const TIMELINE_QUERY_KEYS = [
  'group',
  'layout',
  'q',
  'genre',
  'instrument',
  'label',
  'artist',
  'movement',
  'from',
  'to',
] as const;

export const isAcademicDetailPath = (pathname: string): boolean =>
  pathname.startsWith(ACADEMIC_DETAIL_PREFIX);
