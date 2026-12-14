import { Flex } from 'antd';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';

import type {
  AcademicComposer,
  AcademicMovement,
  AcademicMovementId,
} from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import {
  buildTreeBranchPath,
  computeBranchGraphLayout,
  getConnectedMovementIds,
  getGraphAxisMarks,
  getGraphYearX,
  GRAPH_BASE_TRACK_WIDTH,
  GRAPH_LABEL_WIDTH,
} from '../lib/branchGraphLayout';
import { useAcademicMobile } from '../lib/useAcademicMobile';
import { useBranchMovementScrollAnchor } from '../lib/useBranchMovementScrollAnchor';
import BranchGraphNodes from './BranchGraphNodes';

import styles from './AcademicBranchGraph.module.css';

const EXPANDED_TRACK_SCALE = 1.5;

type AcademicBranchGraphProps = {
  movements: readonly AcademicMovement[];
  filteredComposers: readonly AcademicComposer[];
  onSelectComposer: (composer: AcademicComposer, workId?: string | null) => void;
};

const AcademicBranchGraph = ({
  movements,
  filteredComposers,
  onSelectComposer,
}: AcademicBranchGraphProps) => {
  const isMobile = useAcademicMobile();
  const edgeClipPrefix = useId();
  const labelWidth = isMobile ? 124 : GRAPH_LABEL_WIDTH;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const hasSetInitialScroll = useRef(false);
  const [expandedMovementIds, setExpandedMovementIds] = useState<ReadonlySet<AcademicMovementId>>(
    () => new Set()
  );
  const [expandedComposerKeys, setExpandedComposerKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [hoveredMovementId, setHoveredMovementId] = useState<AcademicMovementId | null>(null);
  const [scrollerWidth, setScrollerWidth] = useState(0);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller === null) {
      return undefined;
    }

    const updateWidth = () => {
      setScrollerWidth(scroller.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(scroller);
    return () => {
      observer.disconnect();
    };
  }, []);

  const { zoom, minZoom, maxZoom, step, setZoom, zoomIn, zoomOut, resetZoom } = useTimelineZoom({
    scrollerRef,
    minZoom: 1,
    maxZoom: 6,
    step: 0.25,
    stickyLeftWidth: labelWidth,
  });

  const baseTrackWidth = Math.max(GRAPH_BASE_TRACK_WIDTH, scrollerWidth - labelWidth);
  const hasVisibleExpansion = movements.some(
    ({ id }) =>
      expandedMovementIds.has(id) &&
      filteredComposers.some(({ movementIds }) => movementIds.includes(id))
  );
  const trackScale = hasVisibleExpansion ? EXPANDED_TRACK_SCALE : 1;
  const trackWidthPx = Math.round(baseTrackWidth * zoom * trackScale);

  const axisMarks = useMemo(() => getGraphAxisMarks(trackWidthPx), [trackWidthPx]);

  const layout = useMemo(
    () =>
      computeBranchGraphLayout({
        movements,
        filteredComposers,
        expandedMovementIds,
        expandedComposerKeys,
        trackWidthPx,
      }),
    [movements, filteredComposers, expandedMovementIds, expandedComposerKeys, trackWidthPx]
  );

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (hasSetInitialScroll.current || scroller === null || scrollerWidth === 0) {
      return;
    }
    hasSetInitialScroll.current = true;
    if (!isMobile) {
      return;
    }
    const firstMatchX = Math.min(
      ...layout.movementNodes.filter((node) => node.isMatched).map((node) => node.x)
    );
    if (Number.isFinite(firstMatchX)) {
      // Keep historical context available to the left without starting the phone view in its gaps.
      scroller.scrollLeft = Math.max(0, firstMatchX - (scrollerWidth - labelWidth) / 3);
    }
  }, [isMobile, labelWidth, layout.movementNodes, scrollerWidth]);

  const rememberMovementAnchor = useBranchMovementScrollAnchor(scrollerRef, layout.movementNodes);

  const connectedMovementIds = useMemo(
    () => getConnectedMovementIds(hoveredMovementId, layout.edges),
    [hoveredMovementId, layout.edges]
  );

  const toggleMovement = (movementId: AcademicMovementId) => {
    rememberMovementAnchor(movementId);
    setExpandedMovementIds((previous) => {
      const next = new Set(previous);
      if (next.has(movementId)) {
        next.delete(movementId);
      } else {
        next.add(movementId);
      }
      return next;
    });
  };

  const toggleComposer = (composerKey: string) => {
    setExpandedComposerKeys((previous) => {
      const next = new Set(previous);
      if (next.has(composerKey)) {
        next.delete(composerKey);
      } else {
        next.add(composerKey);
      }
      return next;
    });
  };

  const handleCollapseAll = () => {
    setExpandedMovementIds(new Set());
    setExpandedComposerKeys(new Set());
  };

  const expandedCount = layout.movementNodes.filter((node) => node.isExpanded).length;

  return (
    <div className={styles.graphShell}>
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        wrap="wrap"
        className={styles.graphToolbar}
      >
        <Text variant="muted" className={styles.graphHint}>
          Scroll sideways for more years · Published dates are marked; other dates are from the
          catalog · Composers are ordered by their earliest listed work in each movement · Open a
          movement to widen the graph · Click a composer to branch works · Click a work to listen
        </Text>
        <Flex align="center" gap={10}>
          {expandedCount > 0 && (
            <AppButton size="small" onClick={handleCollapseAll}>
              Collapse all ({expandedCount})
            </AppButton>
          )}
          <TimelineZoomControls
            zoom={zoom}
            minZoom={minZoom}
            maxZoom={maxZoom}
            step={step}
            onZoomChange={setZoom}
            onZoomIn={zoomIn}
            onZoomOut={zoomOut}
            onResetZoom={resetZoom}
          />
        </Flex>
      </Flex>

      <div className={styles.graphScroller} ref={scrollerRef}>
        <div
          className={styles.graphBoard}
          style={{ width: `${labelWidth + trackWidthPx}px`, height: `${layout.totalHeight}px` }}
        >
          <div
            className={styles.laneColumn}
            style={{ height: `${layout.totalHeight}px`, width: labelWidth }}
          >
            {layout.lanes.map(({ lane, top, height }) => (
              <div
                key={lane.id}
                className={styles.laneLabelCell}
                style={{ top: `${top}px`, height: `${height}px` }}
              >
                <span
                  className={styles.lanePill}
                  style={{
                    color: lane.accentColor,
                    backgroundColor: lane.accentSoftBg,
                    borderColor: lane.accentBorder,
                  }}
                >
                  {lane.label}
                </span>
              </div>
            ))}
            <div
              className={styles.axisCornerCell}
              style={{
                top: `${layout.centerAxisTop}px`,
                height: `${layout.centerAxisHeight}px`,
              }}
              aria-hidden="true"
            >
              <span className={styles.centerAxisLine} />
            </div>
          </div>

          <div
            className={styles.canvasTrack}
            style={{ width: `${trackWidthPx}px`, height: `${layout.totalHeight}px` }}
          >
            {layout.lanes.map(({ lane, top, height, nodeY }) => (
              <div
                key={lane.id}
                className={styles.laneTrackBand}
                style={{ top: `${top}px`, height: `${height}px` }}
                aria-hidden="true"
              >
                <span
                  className={styles.laneGuideLine}
                  style={{ top: `${nodeY - top}px`, backgroundColor: lane.accentBorder }}
                />
              </div>
            ))}

            {axisMarks.map(({ year, isMajor }) => (
              <span
                key={year}
                className={joinClasses(
                  styles.verticalGridLine,
                  !isMajor && styles.verticalGridLineMinor
                )}
                style={{ left: `${getGraphYearX(year, trackWidthPx)}px` }}
                aria-hidden="true"
              />
            ))}

            <div
              className={styles.centerAxis}
              style={{
                top: `${layout.centerAxisTop}px`,
                height: `${layout.centerAxisHeight}px`,
              }}
              aria-label="Chronological axis"
            >
              <span className={styles.centerAxisLine} aria-hidden="true" />
              {axisMarks.map(({ year, isMajor }) => (
                <span
                  key={year}
                  className={joinClasses(styles.axisYearTick, !isMajor && styles.axisYearTickMinor)}
                  style={{ left: `${getGraphYearX(year, trackWidthPx)}px` }}
                >
                  {year}
                </span>
              ))}
            </div>

            <svg
              className={styles.edgesSvg}
              width={trackWidthPx}
              height={layout.totalHeight}
              aria-hidden="true"
            >
              <defs>
                {layout.edges.map((edge, index) => (
                  <clipPath key={edge.key} id={`${edgeClipPrefix}-${index}`}>
                    <path d={edge.clipPath} clipRule="evenodd" />
                  </clipPath>
                ))}
              </defs>
              {layout.edges.map((edge, index) => {
                const isHighlighted =
                  hoveredMovementId !== null &&
                  (edge.from === hoveredMovementId || edge.to === hoveredMovementId);
                const isDimmed = hoveredMovementId !== null && !isHighlighted;
                return (
                  <g
                    key={edge.key}
                    className={joinClasses(
                      styles.movementConnection,
                      isHighlighted && styles.movementEdgeHighlighted,
                      isDimmed && styles.movementEdgeDimmed
                    )}
                    style={isHighlighted ? { color: edge.accentColor } : undefined}
                  >
                    <path
                      d={edge.path}
                      className={styles.movementEdge}
                      clipPath={`url(#${edgeClipPrefix}-${index})`}
                    />
                    <path d={edge.arrowPath} className={styles.arrowFill} />
                  </g>
                );
              })}

              {layout.movementNodes.map((movementNode) =>
                movementNode.composerNodes.length > 0 ? (
                  <g key={movementNode.movement.id}>
                    <path
                      d={buildTreeBranchPath(movementNode, movementNode.composerNodes)}
                      className={styles.composerBranchEdge}
                      style={{ stroke: movementNode.accentColor }}
                    />
                    {movementNode.composerNodes
                      .filter((composer) => composer.workNodes.length > 0)
                      .map((composer) => (
                        <path
                          key={composer.key}
                          d={buildTreeBranchPath(composer, composer.workNodes)}
                          className={styles.workBranchEdge}
                          style={{ stroke: composer.accentColor }}
                        />
                      ))}
                  </g>
                ) : null
              )}
            </svg>

            <BranchGraphNodes
              movementNodes={layout.movementNodes}
              hoveredMovementId={hoveredMovementId}
              connectedMovementIds={connectedMovementIds}
              onHoverMovement={setHoveredMovementId}
              onToggleMovement={toggleMovement}
              onToggleComposer={toggleComposer}
              onSelectComposer={onSelectComposer}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AcademicBranchGraph;
