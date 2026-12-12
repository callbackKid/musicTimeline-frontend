import { useEffect, useState } from 'react';

import { joinClasses } from '@/shared/lib/joinClasses';

import styles from './TooltipLayer.module.css';

type ActiveTooltip = {
  text: string;
  left: number;
  top: number;
  placement: 'top' | 'bottom';
};

const TOOLTIP_OFFSET = 8;
const VIEWPORT_PADDING = 12;
const TOP_FLIP_THRESHOLD = 44;
const ESTIMATED_TOOLTIP_HALF_WIDTH = 80;

const computeTooltipPosition = (target: Element, text: string): ActiveTooltip => {
  const rect = target.getBoundingClientRect();
  const placement: 'top' | 'bottom' = rect.top < TOP_FLIP_THRESHOLD ? 'bottom' : 'top';
  const rawCenter = rect.left + rect.width / 2;
  const clampedLeft = Math.min(
    Math.max(rawCenter, VIEWPORT_PADDING + ESTIMATED_TOOLTIP_HALF_WIDTH),
    window.innerWidth - VIEWPORT_PADDING - ESTIMATED_TOOLTIP_HALF_WIDTH
  );
  const top = placement === 'top' ? rect.top - TOOLTIP_OFFSET : rect.bottom + TOOLTIP_OFFSET;

  return {
    text,
    left: clampedLeft,
    top,
    placement,
  };
};

const TooltipLayer = () => {
  const [tooltip, setTooltip] = useState<ActiveTooltip | null>(null);

  useEffect(() => {
    let activeTarget: Element | null = null;

    const showForTarget = (target: EventTarget | null) => {
      const host = target instanceof Element ? target.closest('[data-tooltip]') : null;
      const text = host?.getAttribute('data-tooltip')?.trim() ?? '';
      if (host === null || text.length === 0) {
        activeTarget = null;
        setTooltip(null);
        return;
      }

      activeTarget = host;
      setTooltip(computeTooltipPosition(host, text));
    };

    const clearTooltip = () => {
      activeTarget = null;
      setTooltip(null);
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        return;
      }
      showForTarget(event.target);
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (activeTarget === null) {
        return;
      }
      if (event.relatedTarget instanceof Node && activeTarget.contains(event.relatedTarget)) {
        return;
      }
      clearTooltip();
    };

    const handleFocusIn = (event: FocusEvent) => {
      showForTarget(event.target);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearTooltip();
      }
    };

    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', clearTooltip);
    window.addEventListener('scroll', clearTooltip, true);
    window.addEventListener('resize', clearTooltip);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', clearTooltip);
      window.removeEventListener('scroll', clearTooltip, true);
      window.removeEventListener('resize', clearTooltip);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (tooltip === null) {
    return null;
  }

  return (
    <div
      role="tooltip"
      className={joinClasses(
        styles.tooltip,
        tooltip.placement === 'top' ? styles.top : styles.bottom
      )}
      style={{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }}
    >
      {tooltip.text}
    </div>
  );
};

export default TooltipLayer;
