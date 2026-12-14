import { type RefObject, useLayoutEffect, useRef } from 'react';

import type { AcademicMovementId } from '@/entities/academic-movements';

import type { BranchMovementNode } from './branchGraphLayout';

type MovementScrollAnchor = {
  movementId: AcademicMovementId;
  viewportOffsetX: number;
};

export const useBranchMovementScrollAnchor = (
  scrollerRef: RefObject<HTMLDivElement | null>,
  movementNodes: readonly BranchMovementNode[]
) => {
  const anchorRef = useRef<MovementScrollAnchor | null>(null);

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    const scroller = scrollerRef.current;
    if (anchor === null || scroller === null) {
      return;
    }
    anchorRef.current = null;
    const node = movementNodes.find(({ movement }) => movement.id === anchor.movementId);
    if (node !== undefined) {
      // Keep the clicked node in view when the graph stretches or returns to its normal width.
      scroller.scrollLeft = Math.max(0, node.x - anchor.viewportOffsetX);
    }
  }, [movementNodes, scrollerRef]);

  return (movementId: AcademicMovementId) => {
    const scroller = scrollerRef.current;
    const node = movementNodes.find(({ movement }) => movement.id === movementId);
    if (scroller !== null && node !== undefined) {
      anchorRef.current = {
        movementId,
        viewportOffsetX: node.x - scroller.scrollLeft,
      };
    }
  };
};
