import { useSyncExternalStore } from 'react';

const MOBILE_MEDIA_QUERY = '(max-width: 760px)';

export const isMobileViewport = (): boolean => window.matchMedia(MOBILE_MEDIA_QUERY).matches;

const subscribeToViewport = (listener: () => void): (() => void) => {
  const query = window.matchMedia(MOBILE_MEDIA_QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

export const useIsMobileViewport = (): boolean =>
  useSyncExternalStore(subscribeToViewport, isMobileViewport);
