import { isAcademicDetailPath, TIMELINE_QUERY_KEYS } from '@/shared/lib/archivePaths';
import { load } from '@/shared/lib/storage';
import { isMobileViewport } from '@/shared/lib/useIsMobileViewport';
import type { ArchiveTab } from '@/widgets/app-sidebar';

export const SIDEBAR_STORAGE_KEY = 'music-timeline:sidebar-open';
const ACADEMIC_QUERY_PREFIX = 'academic-';

const hasJazzFilters = (params: URLSearchParams): boolean =>
  TIMELINE_QUERY_KEYS.some((key) => params.has(key));

export const readInitialTab = (): ArchiveTab => {
  if (isAcademicDetailPath(window.location.pathname)) {
    return 'academic';
  }
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'jazz' || tab === 'academic' || tab === 'new') {
    return tab;
  }
  // Older shared jazz links contain filter parameters without a tab parameter.
  if (Array.from(params.keys()).some((key) => key.startsWith(ACADEMIC_QUERY_PREFIX))) {
    return 'academic';
  }
  return hasJazzFilters(params) ? 'jazz' : 'academic';
};

export const getArchiveUrl = (
  tab: ArchiveTab,
  academicPath?: string,
  jazzCountry?: string
): URL => {
  const url = new URL(window.location.href);
  if (tab === 'jazz' || tab === 'new') {
    if (isAcademicDetailPath(url.pathname)) {
      url.pathname = '/';
    }
    for (const key of Array.from(url.searchParams.keys())) {
      if (key.startsWith(ACADEMIC_QUERY_PREFIX)) {
        url.searchParams.delete(key);
      }
    }
    if (tab === 'new') {
      for (const key of TIMELINE_QUERY_KEYS) {
        url.searchParams.delete(key);
      }
      url.searchParams.delete('country');
    } else if (jazzCountry !== undefined) {
      url.searchParams.set('country', jazzCountry);
    }
    url.searchParams.set('tab', tab);
  } else {
    if (academicPath !== undefined) {
      url.pathname = academicPath;
    }
    for (const key of TIMELINE_QUERY_KEYS) {
      url.searchParams.delete(key);
    }
    url.searchParams.delete('country');
    url.searchParams.delete('tab');
  }
  return url;
};

export const readInitialSidebarExpanded = (): boolean => {
  if (isMobileViewport()) {
    return false;
  }
  const stored = load(SIDEBAR_STORAGE_KEY);
  if (stored === 'false') {
    return false;
  }
  if (stored === 'true') {
    return true;
  }
  return true;
};
