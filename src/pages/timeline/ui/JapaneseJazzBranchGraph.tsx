import { Flex } from 'antd';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import type { Genre, TimelineAlbumEntry } from '@/entities/music';
import { joinClasses } from '@/shared/lib/joinClasses';
import { useIsMobileViewport } from '@/shared/lib/useIsMobileViewport';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import {
  buildJapanBranchPath,
  computeJapaneseJazzGraphLayout,
  getConnectedJapanGenres,
  getJapanGraphAxisMarks,
  getJapanGraphYearX,
  JAPAN_GRAPH_BASE_TRACK_WIDTH,
  JAPAN_GRAPH_LABEL_WIDTH,
} from '../lib/japaneseJazzGraphLayout';
import JapaneseJazzBranchNodes from './JapaneseJazzBranchNodes';

import styles from './AmericanJazzBranchGraph.module.css';

type JapaneseJazzBranchGraphProps = {
  filteredEntries: readonly TimelineAlbumEntry[];
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onSelectArtist: (artistId: string) => void;
};

const JAPAN_GRAPH_MOBILE_LABEL_WIDTH = 116;

const JapaneseJazzBranchGraph = ({
  filteredEntries,
  onSelectEntry,
  onSelectArtist,
}: JapaneseJazzBranchGraphProps) => {
  const edgeClipPrefix = useId();
  const isMobile = useIsMobileViewport();
  const labelWidth = isMobile ? JAPAN_GRAPH_MOBILE_LABEL_WIDTH : JAPAN_GRAPH_LABEL_WIDTH;
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [expandedGenres, setExpandedGenres] = useState<ReadonlySet<Genre>>(() => new Set());
  const [expandedArtistKeys, setExpandedArtistKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [hoveredGenre, setHoveredGenre] = useState<Genre | null>(null);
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

  const baseTrackWidthPx = Math.max(JAPAN_GRAPH_BASE_TRACK_WIDTH, scrollerWidth - labelWidth);

  const layout = useMemo(
    () =>
      computeJapaneseJazzGraphLayout({
        filteredEntries,
        expandedGenres,
        expandedArtistKeys,
        baseTrackWidthPx,
        zoom: horizontalZoom.zoom,
      }),
    [filteredEntries, expandedGenres, expandedArtistKeys, baseTrackWidthPx, horizontalZoom.zoom]
  );

  const axisMarks = useMemo(
    () => getJapanGraphAxisMarks(layout.trackWidthPx),
    [layout.trackWidthPx]
  );

  const connectedGenres = useMemo(
    () => getConnectedJapanGenres(hoveredGenre, layout.edges),
    [hoveredGenre, layout.edges]
  );

  const toggleGenre = (genre: Genre) => {
    setExpandedGenres((previous) => {
      const next = new Set(previous);
      if (next.has(genre)) {
        next.delete(genre);
      } else {
        next.add(genre);
      }
      return next;
    });
  };

  const toggleArtist = (artistKey: string) => {
    setExpandedArtistKeys((previous) => {
      const next = new Set(previous);
      if (next.has(artistKey)) {
        next.delete(artistKey);
      } else {
        next.add(artistKey);
      }
      return next;
    });
  };

  const handleCollapseAll = () => {
    setExpandedGenres(new Set());
    setExpandedArtistKeys(new Set());
  };

  const expandedCount = layout.genreNodes.filter((node) => node.isExpanded).length;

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
          Japanese Jazz (1955–2018) · Click a genre node to branch artists · Click an artist to
          branch albums · Click an album to inspect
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
                style={{ left: `${getJapanGraphYearX(year, layout.trackWidthPx)}px` }}
                aria-hidden="true"
              />
            ))}

            <div
              className={styles.centerAxis}
              style={{
                top: `${layout.centerAxisTop}px`,
                height: `${layout.centerAxisHeight}px`,
              }}
              aria-label="Japanese jazz chronological axis"
            >
              <span className={styles.centerAxisLine} aria-hidden="true" />
              {axisMarks.map(({ year, isMajor }) => (
                <span
                  key={year}
                  className={joinClasses(styles.axisYearTick, !isMajor && styles.axisYearTickMinor)}
                  style={{ left: `${getJapanGraphYearX(year, layout.trackWidthPx)}px` }}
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
                  hoveredGenre !== null && (edge.from === hoveredGenre || edge.to === hoveredGenre);
                const isDimmed = hoveredGenre !== null && !isHighlighted;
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

              {layout.genreNodes.map((genreNode) =>
                genreNode.artistNodes.map((artistNode) => (
                  <g key={`branch-${artistNode.key}`}>
                    <path
                      d={buildJapanBranchPath(
                        artistNode.parentX,
                        artistNode.parentY,
                        artistNode.x,
                        artistNode.y
                      )}
                      className={styles.musicianBranchEdge}
                      style={{ stroke: genreNode.accentColor }}
                    />
                    {artistNode.albumNodes.map((albumNode) => (
                      <path
                        key={`branch-${albumNode.key}`}
                        d={buildJapanBranchPath(
                          albumNode.parentX,
                          albumNode.parentY,
                          albumNode.x,
                          albumNode.y
                        )}
                        className={styles.recordingBranchEdge}
                        style={{ stroke: albumNode.accentColor }}
                      />
                    ))}
                  </g>
                ))
              )}
            </svg>

            <JapaneseJazzBranchNodes
              genreNodes={layout.genreNodes}
              hoveredGenre={hoveredGenre}
              connectedGenres={connectedGenres}
              onHoverGenre={setHoveredGenre}
              onToggleGenre={toggleGenre}
              onToggleArtist={toggleArtist}
              onSelectEntry={onSelectEntry}
              onSelectArtist={onSelectArtist}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default JapaneseJazzBranchGraph;
