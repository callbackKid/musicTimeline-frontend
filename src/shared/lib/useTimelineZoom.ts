import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

type UseTimelineZoomOptions = {
  scrollerRef: RefObject<HTMLDivElement | null>;
  minZoom?: number;
  maxZoom?: number;
  step?: number;
  stickyLeftWidth?: number;
  isScrollerMounted?: boolean;
  onBothAxesPinch?: (factor: number, clientY: number) => void;
};

type PendingAnchor = {
  previousZoom: number;
  viewportOffsetX: number;
};

const WHEEL_ZOOM_SENSITIVITY = 0.0025;

const clampZoom = (value: number, min: number, max: number): number =>
  Math.round(Math.min(max, Math.max(min, value)) * 100) / 100;

export const useTimelineZoom = ({
  scrollerRef,
  minZoom = 1,
  maxZoom = 4,
  step = 0.25,
  stickyLeftWidth = 0,
  isScrollerMounted = true,
  onBothAxesPinch,
}: UseTimelineZoomOptions) => {
  const [zoom, setZoomState] = useState(1);
  const pendingAnchorRef = useRef<PendingAnchor | null>(null);
  const zoomRef = useRef(zoom);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  const applyZoom = useCallback(
    (nextRawZoom: number, clientX?: number) => {
      const clamped = clampZoom(nextRawZoom, minZoom, maxZoom);
      const previousZoom = zoomRef.current;
      if (clamped === previousZoom) {
        return;
      }

      const scroller = scrollerRef.current;
      if (scroller !== null) {
        const rect = scroller.getBoundingClientRect();
        const rawOffset =
          clientX !== undefined
            ? clientX - rect.left
            : stickyLeftWidth + (scroller.clientWidth - stickyLeftWidth) / 2;
        const viewportOffsetX = Math.max(0, rawOffset - stickyLeftWidth);
        pendingAnchorRef.current = {
          previousZoom: pendingAnchorRef.current?.previousZoom ?? previousZoom,
          viewportOffsetX,
        };
      }

      zoomRef.current = clamped;
      setZoomState(clamped);
    },
    [maxZoom, minZoom, scrollerRef, stickyLeftWidth]
  );

  // Keeps the point under the cursor (or viewport center) stationary while track width stretches.
  useLayoutEffect(() => {
    const anchor = pendingAnchorRef.current;
    const scroller = scrollerRef.current;
    if (anchor === null || scroller === null) {
      return;
    }
    pendingAnchorRef.current = null;
    const ratio = zoom / anchor.previousZoom;
    const contentPoint = scroller.scrollLeft + anchor.viewportOffsetX;
    scroller.scrollLeft = Math.max(0, contentPoint * ratio - anchor.viewportOffsetX);
  }, [scrollerRef, zoom]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!isScrollerMounted || scroller === null) {
      return undefined;
    }

    let safariScale: number | null = null;
    const applyPinch = (
      factor: number,
      event: { clientX: number; clientY: number; shiftKey: boolean }
    ) => {
      applyZoom(zoomRef.current * factor, event.clientX);
      if (event.shiftKey) {
        onBothAxesPinch?.(factor, event.clientY);
      }
    };

    const handleGesture = (event: Event) => {
      if (
        !('scale' in event) ||
        typeof event.scale !== 'number' ||
        !Number.isFinite(event.scale) ||
        event.scale <= 0 ||
        !('clientX' in event) ||
        typeof event.clientX !== 'number' ||
        !('clientY' in event) ||
        typeof event.clientY !== 'number' ||
        !('shiftKey' in event) ||
        typeof event.shiftKey !== 'boolean'
      ) {
        return;
      }
      event.preventDefault();
      if (event.type !== 'gesturestart' && safariScale !== null) {
        applyPinch(event.scale / safariScale, {
          clientX: event.clientX,
          clientY: event.clientY,
          shiftKey: event.shiftKey,
        });
      }
      safariScale = event.type === 'gestureend' ? null : event.scale;
    };

    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      if (safariScale === null) {
        applyPinch(Math.exp(-event.deltaY * WHEEL_ZOOM_SENSITIVITY), event);
      }
    };

    scroller.addEventListener('wheel', handleWheel, { passive: false });
    const gestureEvents = ['gesturestart', 'gesturechange', 'gestureend'];
    if (onBothAxesPinch !== undefined) {
      for (const type of gestureEvents) {
        scroller.addEventListener(type, handleGesture, { passive: false });
      }
    }
    return () => {
      scroller.removeEventListener('wheel', handleWheel);
      for (const type of gestureEvents) {
        scroller.removeEventListener(type, handleGesture);
      }
    };
  }, [applyZoom, isScrollerMounted, onBothAxesPinch, scrollerRef]);

  const zoomIn = useCallback(() => {
    applyZoom(zoomRef.current + step);
  }, [applyZoom, step]);

  const zoomOut = useCallback(() => {
    applyZoom(zoomRef.current - step);
  }, [applyZoom, step]);

  const resetZoom = useCallback(() => {
    applyZoom(1);
  }, [applyZoom]);

  return {
    zoom,
    minZoom,
    maxZoom,
    step,
    setZoom: applyZoom,
    zoomIn,
    zoomOut,
    resetZoom,
  };
};
