import { Flex } from 'antd';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import type {
  AmericanJazzMusician,
  AmericanJazzStyle,
  AmericanJazzStyleId,
} from '@/entities/american-jazz-styles';
import { joinClasses } from '@/shared/lib/joinClasses';
import { useIsMobileViewport } from '@/shared/lib/useIsMobileViewport';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import {
  buildJazzBranchPath,
  computeAmericanJazzGraphLayout,
  getConnectedJazzStyleIds,
  getJazzGraphAxisMarks,
  getJazzGraphYearX,
  JAZZ_GRAPH_BASE_TRACK_WIDTH,
  JAZZ_GRAPH_LABEL_WIDTH,
  JAZZ_GRAPH_MOBILE_LABEL_WIDTH,
} from '../lib/americanJazzGraphLayout';
import AmericanJazzBranchNodes from './AmericanJazzBranchNodes';

import styles from './AmericanJazzBranchGraph.module.css';

type AmericanJazzBranchGraphProps = {
  jazzStyles: readonly AmericanJazzStyle[];
  filteredMusicians: readonly AmericanJazzMusician[];
  onSelectMusician: (musician: AmericanJazzMusician, recordingId?: string | null) => void;
};

const AmericanJazzBranchGraph = ({
  jazzStyles,
  filteredMusicians,
  onSelectMusician,
}: AmericanJazzBranchGraphProps) => {
  const edgeClipPrefix = useId();
  const labelWidth = useIsMobileViewport() ? JAZZ_GRAPH_MOBILE_LABEL_WIDTH : JAZZ_GRAPH_LABEL_WIDTH;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [expandedStyleIds, setExpandedStyleIds] = useState<ReadonlySet<AmericanJazzStyleId>>(
    () => new Set()
  );
  const [expandedMusicianKeys, setExpandedMusicianKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [hoveredStyleId, setHoveredStyleId] = useState<AmericanJazzStyleId | null>(null);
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

  const horizontalZoom = useTimelineZoom({
    scrollerRef,
    minZoom: 0.25,
    maxZoom: 6,
    step: 0.25,
    stickyLeftWidth: labelWidth,
  });

  const baseTrackWidthPx = Math.max(JAZZ_GRAPH_BASE_TRACK_WIDTH, scrollerWidth - labelWidth);

  const layout = useMemo(
    () =>
      computeAmericanJazzGraphLayout({
        styles: jazzStyles,
        filteredMusicians,
        expandedStyleIds,
        expandedMusicianKeys,
        baseTrackWidthPx,
        zoom: horizontalZoom.zoom,
      }),
    [
      jazzStyles,
      filteredMusicians,
      expandedStyleIds,
      expandedMusicianKeys,
      baseTrackWidthPx,
      horizontalZoom.zoom,
    ]
  );

  const axisMarks = useMemo(
    () => getJazzGraphAxisMarks(layout.trackWidthPx, layout.endYear),
    [layout.trackWidthPx, layout.endYear]
  );

  const connectedStyleIds = useMemo(
    () => getConnectedJazzStyleIds(hoveredStyleId, layout.edges),
    [hoveredStyleId, layout.edges]
  );

  const toggleStyle = (styleId: AmericanJazzStyleId) => {
    setExpandedStyleIds((previous) => {
      const next = new Set(previous);
      if (next.has(styleId)) {
        next.delete(styleId);
      } else {
        next.add(styleId);
      }
      return next;
    });
  };

  const toggleMusician = (musicianKey: string) => {
    setExpandedMusicianKeys((previous) => {
      const next = new Set(previous);
      if (next.has(musicianKey)) {
        next.delete(musicianKey);
      } else {
        next.add(musicianKey);
      }
      return next;
    });
  };

  const handleCollapseAll = () => {
    setExpandedStyleIds(new Set());
    setExpandedMusicianKeys(new Set());
  };

  const expandedCount = layout.styleNodes.filter((node) => node.isExpanded).length;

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
          Highlights of the Jazz Story in USA · Click a style node to branch musicians · Click a
          musician to branch recordings · Pinch or Ctrl + scroll to zoom
        </Text>
        <Flex align="center" gap={10}>
          {expandedCount > 0 && (
            <AppButton size="small" onClick={handleCollapseAll}>
              Collapse all ({expandedCount})
            </AppButton>
          )}
          <TimelineZoomControls
            zoom={horizontalZoom.zoom}
            minZoom={horizontalZoom.minZoom}
            maxZoom={horizontalZoom.maxZoom}
            step={horizontalZoom.step}
            onZoomChange={horizontalZoom.setZoom}
            onZoomIn={horizontalZoom.zoomIn}
            onZoomOut={horizontalZoom.zoomOut}
            onResetZoom={horizontalZoom.resetZoom}
          />
        </Flex>
      </Flex>

      <div className={styles.graphScroller} ref={scrollerRef}>
        <div
          className={styles.graphBoard}
          style={{
            width: `${labelWidth + layout.trackWidthPx}px`,
            height: `${layout.totalHeight}px`,
          }}
        >
          <div className={styles.laneColumn} style={{ height: `${layout.totalHeight}px` }}>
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
            style={{ width: `${layout.trackWidthPx}px`, height: `${layout.totalHeight}px` }}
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
                style={{
                  left: `${getJazzGraphYearX(year, layout.trackWidthPx, layout.endYear)}px`,
                }}
                aria-hidden="true"
              />
            ))}

            <div
              className={styles.centerAxis}
              style={{
                top: `${layout.centerAxisTop}px`,
                height: `${layout.centerAxisHeight}px`,
              }}
              aria-label="American jazz chronological axis"
            >
              <span className={styles.centerAxisLine} aria-hidden="true" />
              {axisMarks.map(({ year, isMajor }) => (
                <span
                  key={year}
                  className={joinClasses(styles.axisYearTick, !isMajor && styles.axisYearTickMinor)}
                  style={{
                    left: `${getJazzGraphYearX(year, layout.trackWidthPx, layout.endYear)}px`,
                  }}
                >
                  {year}
                </span>
              ))}
            </div>

            <svg
              className={styles.edgesSvg}
              width={layout.trackWidthPx}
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
                  hoveredStyleId !== null &&
                  (edge.from === hoveredStyleId || edge.to === hoveredStyleId);
                const isDimmed = hoveredStyleId !== null && !isHighlighted;
                return (
                  <g
                    key={edge.key}
                    className={joinClasses(
                      styles.styleConnection,
                      isHighlighted && styles.styleEdgeHighlighted,
                      isDimmed && styles.styleEdgeDimmed
                    )}
                    style={isHighlighted ? { color: edge.accentColor } : undefined}
                  >
                    <path
                      d={edge.path}
                      className={joinClasses(
                        styles.styleEdge,
                        edge.kind === 'overlap' && styles.styleEdgeOverlap,
                        edge.kind === 'reaction' && styles.styleEdgeReaction
                      )}
                      clipPath={`url(#${edgeClipPrefix}-${index})`}
                    />
                    {edge.kind !== 'overlap' && (
                      <path d={edge.arrowPath} className={styles.arrowFill} />
                    )}
                  </g>
                );
              })}

              {layout.styleNodes.map((styleNode) =>
                styleNode.musicianNodes.map((musicianNode) => (
                  <g key={`branch-${musicianNode.key}`}>
                    <path
                      d={buildJazzBranchPath(
                        musicianNode.parentX,
                        musicianNode.parentY,
                        musicianNode.x,
                        musicianNode.y
                      )}
                      className={styles.musicianBranchEdge}
                      style={{ stroke: styleNode.accentColor }}
                    />
                    {musicianNode.recordingNodes.map((recNode) => (
                      <path
                        key={`branch-${recNode.key}`}
                        d={buildJazzBranchPath(
                          recNode.parentX,
                          recNode.parentY,
                          recNode.x,
                          recNode.y
                        )}
                        className={styles.recordingBranchEdge}
                        style={{ stroke: recNode.accentColor }}
                      />
                    ))}
                  </g>
                ))
              )}
            </svg>

            <AmericanJazzBranchNodes
              styleNodes={layout.styleNodes}
              hoveredStyleId={hoveredStyleId}
              connectedStyleIds={connectedStyleIds}
              onHoverStyle={setHoveredStyleId}
              onToggleStyle={toggleStyle}
              onToggleMusician={toggleMusician}
              onSelectMusician={onSelectMusician}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmericanJazzBranchGraph;
