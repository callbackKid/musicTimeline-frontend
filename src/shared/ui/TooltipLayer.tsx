/* Global tooltip overlay displaying [data-tooltip] hints on hover and keyboard focus. */

import { useEffect, useState } from 'react';

import styles from './TooltipLayer.module.css';

interface ActiveTooltip {
  text: string;
  left: number;
  top: number;
  placement: 'top' | 'bottom';
}

const TOOLTIP_OFFSET = 8;
const VIEWPORT_PADDING = 12;
const TOP_FLIP_THRESHOLD = 44;

const computeTooltipPosition = (target: HTMLElement, text: string): ActiveTooltip => {
  const rect = target.getBoundingClientRect();
  const placement: 'top' | 'bottom' = rect.top < TOP_FLIP_THRESHOLD ? 'bottom' : 'top';
  const rawCenter = rect.left + rect.width / 2;
  const clampedLeft = Math.min(
    Math.max(rawCenter, VIEWPORT_PADDING + 80),
    window.innerWidth - VIEWPORT_PADDING - 80
  );
  const top = placement === 'top' ? rect.top - TOOLTIP_OFFSET : rect.bottom + TOOLTIP_OFFSET;

  return {
    text,
    left: clampedLeft,
    top,
    placement,
  };
};

// Renders a styled, theme-aware tooltip for any element carrying a data-tooltip attribute.
const TooltipLayer = () => {
  const [tooltip, setTooltip] = useState<ActiveTooltip | null>(null);

  useEffect(() => {
    let activeTarget: HTMLElement | null = null;

    const showForElement = (element: HTMLElement | null) => {
      const host = element?.closest<HTMLElement>('[data-tooltip]') ?? null;
      const text = host?.dataset.tooltip?.trim() ?? '';
      if (!host || !text) {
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
      if (event.target instanceof HTMLElement) {
        showForElement(event.target);
      }
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!activeTarget) {
        return;
      }
      const nextTarget = event.relatedTarget instanceof HTMLElement ? event.relatedTarget : null;
      if (nextTarget && activeTarget.contains(nextTarget)) {
        return;
      }
      clearTooltip();
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (event.target instanceof HTMLElement) {
        showForElement(event.target);
      }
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

  if (!tooltip) {
    return null;
  }

  return (
    <div
      role="tooltip"
      className={
        tooltip.placement === 'top'
          ? `${styles.tooltip} ${styles.top}`
          : `${styles.tooltip} ${styles.bottom}`
      }
      style={{ left: `${tooltip.left}px`, top: `${tooltip.top}px` }}
    >
      {tooltip.text}
    </div>
  );
};

export default TooltipLayer;
