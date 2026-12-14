import { useSyncExternalStore } from 'react';

const MOBILE_QUERY = '(max-width: 760px)';
const subscribeToMobile = (listener: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};
const isMobileViewport = () => window.matchMedia(MOBILE_QUERY).matches;

export const useAcademicMobile = () => useSyncExternalStore(subscribeToMobile, isMobileViewport);
