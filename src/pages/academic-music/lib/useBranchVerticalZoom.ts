import { type RefObject, useCallback, useLayoutEffect, useRef, useState } from 'react';

const MIN_VERTICAL_ZOOM = 0.5;
const MAX_VERTICAL_ZOOM = 3;
const VERTICAL_ZOOM_STEP = 0.25;

type VerticalAnchor = { previousHeight: number; viewportY: number; contentY: number };

export const useBranchVerticalZoom = (scrollerRef: RefObject<HTMLDivElement | null>) => {
  const [zoom, setZoom] = useState(1);
  const zoomRef = useRef(1);
  const pendingAnchor = useRef<VerticalAnchor | null>(null);

  const applyZoom = useCallback(
    (requestedZoom: number, clientY?: number) => {
      const next = Math.min(MAX_VERTICAL_ZOOM, Math.max(MIN_VERTICAL_ZOOM, requestedZoom));
      if (next === zoomRef.current) {
        return;
      }
      const rect = scrollerRef.current?.getBoundingClientRect();
      if (clientY !== undefined && rect !== undefined && rect.height > 0) {
        pendingAnchor.current = {
          previousHeight: rect.height,
          viewportY: clientY,
          contentY: Math.min(rect.height, Math.max(0, clientY - rect.top)),
        };
      }
      zoomRef.current = next;
      setZoom(next);
    },
    [scrollerRef]
  );

  useLayoutEffect(() => {
    const anchor = pendingAnchor.current;
    pendingAnchor.current = null;
    const rect = scrollerRef.current?.getBoundingClientRect();
    if (anchor !== null && rect !== undefined) {
      window.scrollBy({
        top: rect.top + anchor.contentY * (rect.height / anchor.previousHeight) - anchor.viewportY,
        behavior: 'instant',
      });
    }
  }, [scrollerRef, zoom]);

  const applyPinch = useCallback(
    (factor: number, clientY: number) => {
      applyZoom(zoomRef.current * factor, clientY);
    },
    [applyZoom]
  );

  return {
    zoom,
    minZoom: MIN_VERTICAL_ZOOM,
    maxZoom: MAX_VERTICAL_ZOOM,
    step: VERTICAL_ZOOM_STEP,
    setZoom: applyZoom,
    zoomIn: () => {
      applyZoom(zoomRef.current + VERTICAL_ZOOM_STEP);
    },
    zoomOut: () => {
      applyZoom(zoomRef.current - VERTICAL_ZOOM_STEP);
    },
    resetZoom: () => {
      applyZoom(1);
    },
    applyPinch,
  };
};
