import { Flex } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';

import type {
  AcademicComposer,
  AcademicMovement,
  AcademicMovementId,
} from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import {
  buildGitBranchPath,
  computeBranchGraphLayout,
  getConnectedMovementIds,
  getGraphAxisMarks,
  getGraphYearX,
  GRAPH_BASE_TRACK_WIDTH,
  GRAPH_LABEL_WIDTH,
} from '../lib/branchGraphLayout';
import { useAcademicMobile } from '../lib/useAcademicMobile';
import BranchGraphNodes from './BranchGraphNodes';

import styles from './AcademicBranchGraph.module.css';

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
  const labelWidth = isMobile ? 124 : GRAPH_LABEL_WIDTH;
  const scrollerRef = useRef<HTMLDivElement>(null);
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
  const trackWidthPx = Math.round(baseTrackWidth * zoom);
  const boardWidthPx = labelWidth + trackWidthPx;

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

  const connectedMovementIds = useMemo(
    () => getConnectedMovementIds(hoveredMovementId, layout.edges),
    [hoveredMovementId, layout.edges]
  );

  const toggleMovement = (movementId: AcademicMovementId) => {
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
          Scroll sideways for later years · Composers are ordered by their earliest listed work in
          each movement · Click a movement node to expand · Click a composer to branch works · Click
          a work to listen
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
          style={{ width: `max(100%, ${boardWidthPx}px)`, height: `${layout.totalHeight}px` }}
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
                <marker
                  id="git-branch-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" className={styles.arrowFill} />
                </marker>
              </defs>

              {layout.edges.map((edge) => {
                const isHighlighted =
                  hoveredMovementId !== null &&
                  (edge.from === hoveredMovementId || edge.to === hoveredMovementId);
                const isDimmed = hoveredMovementId !== null && !isHighlighted;
                return (
                  <path
                    key={edge.key}
                    d={edge.path}
                    className={joinClasses(
                      styles.movementEdge,
                      isHighlighted && styles.movementEdgeHighlighted,
                      isDimmed && styles.movementEdgeDimmed
                    )}
                    style={isHighlighted ? { stroke: edge.accentColor } : undefined}
                    markerEnd="url(#git-branch-arrow)"
                  />
                );
              })}

              {layout.movementNodes.map((movementNode) =>
                movementNode.composerNodes.map((composerNode) => (
                  <g key={`branch-${composerNode.key}`}>
                    <path
                      d={buildGitBranchPath(
                        composerNode.parentX,
                        composerNode.parentY,
                        composerNode.x,
                        composerNode.y
                      )}
                      className={styles.composerBranchEdge}
                      style={{ stroke: movementNode.accentColor }}
                    />
                    {composerNode.workNodes.map((workNode) => (
                      <path
                        key={`branch-${workNode.key}`}
                        d={buildGitBranchPath(
                          workNode.parentX,
                          workNode.parentY,
                          workNode.x,
                          workNode.y
                        )}
                        className={styles.workBranchEdge}
                        style={{ stroke: workNode.accentColor }}
                      />
                    ))}
                  </g>
                ))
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
