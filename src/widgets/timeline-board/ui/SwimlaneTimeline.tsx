import { Flex } from 'antd';
import { type RefObject, useRef } from 'react';

import {
  AlbumCard,
  ALL_GENRES,
  ALL_INSTRUMENTS,
  type CardVisibleFields,
  type Genre,
  GENRE_META,
  type Instrument,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';
import type { GroupByCriterion, SwimlaneRow } from '@/features/timeline-filters';
import { getScrollBehavior } from '@/shared/lib/scrollBehavior';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import styles from './SwimlaneTimeline.module.css';

type SwimlaneTimelineProps = {
  criterion: Exclude<GroupByCriterion, 'chronological'>;
  years: number[];
  lanes: SwimlaneRow[];
  cardFields: CardVisibleFields;
  selectedAlbumKey: string | null;
  focusedArtistId: string | null;
  relatedArtistIds: Set<string>;
  activeYear: number | null;
  yearRefs: RefObject<Map<number, HTMLElement>>;
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onSelectArtist: (artistId: string) => void;
  onHoverArtist: (artistId: string | null) => void;
  onFilterGenre: (genre: Genre) => void;
  onFilterLabel: (label: string) => void;
  onFilterInstrument: (instrument: Instrument) => void;
};

// Fixed pixel widths keep sticky lane labels aligned with year columns and span bars.
const LANE_LABEL_WIDTH = 176;
const YEAR_CELL_WIDTH = 148;
const MIN_MATRIX_SCROLL_PX = 360;
const MATRIX_SCROLL_RATIO = 0.6;

const SwimlaneTimeline = ({
  criterion,
  years,
  lanes,
  cardFields,
  selectedAlbumKey,
  focusedArtistId,
  relatedArtistIds,
  activeYear,
  yearRefs,
  onSelectEntry,
  onSelectArtist,
  onHoverArtist,
  onFilterGenre,
  onFilterLabel,
  onFilterInstrument,
}: SwimlaneTimelineProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const { zoom, minZoom, maxZoom, step, setZoom, zoomIn, zoomOut, resetZoom } = useTimelineZoom({
    scrollerRef,
    minZoom: 0.75,
    maxZoom: 2.25,
    step: 0.25,
    stickyLeftWidth: LANE_LABEL_WIDTH,
  });
  const yearCellWidth = Math.round(YEAR_CELL_WIDTH * zoom);

  const scrollMatrix = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (scroller === null) {
      return;
    }
    scroller.scrollBy({
      left: direction * Math.max(MIN_MATRIX_SCROLL_PX, scroller.clientWidth * MATRIX_SCROLL_RATIO),
      behavior: getScrollBehavior(),
    });
  };

  const handleLaneHeaderClick = (lane: SwimlaneRow) => {
    switch (criterion) {
      case 'artist': {
        if (lane.artist !== undefined) {
          onSelectArtist(lane.artist.id);
        }
        return;
      }
      case 'genre': {
        const matchedGenre = ALL_GENRES.find((genre) => genre === lane.id);
        if (matchedGenre !== undefined) {
          onFilterGenre(matchedGenre);
        }
        return;
      }
      case 'instrument': {
        const matchedInstrument = ALL_INSTRUMENTS.find((instrument) => instrument === lane.id);
        if (matchedInstrument !== undefined) {
          onFilterInstrument(matchedInstrument);
        }
        return;
      }
      case 'label': {
        onFilterLabel(lane.id);
        return;
      }
    }
  };

  const gridTemplateColumns = `${LANE_LABEL_WIDTH}px repeat(${years.length}, ${yearCellWidth}px)`;
  const firstVisibleYear = years[0] ?? MIN_YEAR;
  const lastVisibleYear = years[years.length - 1] ?? MAX_YEAR;

  return (
    <Flex vertical className={styles.shell}>
      <Flex align="center" justify="space-between" gap={12} className={styles.scrollControls}>
        <Text variant="muted" className={styles.hint}>
          Showing {lanes.length} {lanes.length === 1 ? criterion : `${criterion}s`} across{' '}
          {firstVisibleYear}–{lastVisibleYear} · Pinch or Ctrl + scroll to zoom
        </Text>
        <Flex align="center" gap={12} wrap="wrap">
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
          <Flex gap={6} className={styles.scrollNavBtns}>
            <AppButton
              size="small"
              className={styles.scrollArrowBtn}
              onClick={() => scrollMatrix(-1)}
              aria-label="Scroll earlier in timeline"
              data-tooltip="Scroll to earlier years"
            >
              ← Earlier
            </AppButton>
            <AppButton
              size="small"
              className={styles.scrollArrowBtn}
              onClick={() => scrollMatrix(1)}
              aria-label="Scroll later in timeline"
              data-tooltip="Scroll to later years"
            >
              Later →
            </AppButton>
          </Flex>
        </Flex>
      </Flex>

      <div className={styles.scroller} ref={scrollerRef}>
        <Flex
          vertical
          className={styles.grid}
          style={{
            minWidth: `${LANE_LABEL_WIDTH + years.length * yearCellWidth}px`,
          }}
        >
          <div className={styles.headerRow} style={{ gridTemplateColumns }}>
            <Flex align="center" justify="space-between" className={styles.corner}>
              <Text variant="inherit">{criterion.toUpperCase()}</Text>
              <Text variant="inherit" className={styles.cornerArrow} aria-hidden>
                YEAR →
              </Text>
            </Flex>
            {years.map((year) => {
              const isDecade = year % 10 === 0 || year === MIN_YEAR;
              const headClasses = [
                styles.yearHead,
                isDecade ? styles.yearHeadDecade : '',
                activeYear === year ? styles.yearHeadHighlighted : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={year}
                  ref={(node) => {
                    if (node !== null) {
                      yearRefs.current.set(year, node);
                    } else {
                      yearRefs.current.delete(year);
                    }
                  }}
                  className={headClasses}
                >
                  <Text variant="inherit">{year}</Text>
                </div>
              );
            })}
          </div>

          {lanes.map((lane) => {
            const firstIndex = lane.firstYear !== null ? years.indexOf(lane.firstYear) : -1;
            const lastIndex = lane.lastYear !== null ? years.indexOf(lane.lastYear) : -1;
            const spanStartPx =
              firstIndex >= 0
                ? LANE_LABEL_WIDTH + firstIndex * yearCellWidth + yearCellWidth / 2
                : 0;
            const spanWidthPx =
              firstIndex >= 0 && lastIndex > firstIndex
                ? (lastIndex - firstIndex) * yearCellWidth
                : 0;

            const isLaneRelated =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              relatedArtistIds.has(lane.artist.id);
            const isLaneFocused =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              focusedArtistId === lane.artist.id;

            const matchedGenre =
              criterion === 'genre' ? ALL_GENRES.find((genre) => genre === lane.id) : undefined;
            const accentColor =
              lane.accentColor ??
              (matchedGenre !== undefined
                ? GENRE_META[matchedGenre].color
                : 'var(--accent-indigo)');

            const rowClasses = [
              styles.row,
              isLaneFocused ? styles.laneFocused : '',
              isLaneRelated ? styles.laneRelated : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <div
                key={lane.id}
                className={rowClasses}
                style={{ gridTemplateColumns }}
                onMouseEnter={() => {
                  if (criterion === 'artist' && lane.artist !== undefined) {
                    onHoverArtist(lane.artist.id);
                  }
                }}
                onMouseLeave={() => {
                  if (criterion === 'artist') {
                    onHoverArtist(null);
                  }
                }}
              >
                {spanWidthPx > 0 && (
                  <div
                    className={styles.spanLine}
                    style={{
                      left: `${spanStartPx}px`,
                      width: `${spanWidthPx}px`,
                      backgroundColor: accentColor,
                    }}
                    aria-hidden="true"
                  />
                )}

                <AppButton
                  variant="unstyled"
                  className={styles.labelCell}
                  onClick={() => handleLaneHeaderClick(lane)}
                  data-tooltip={
                    criterion === 'artist'
                      ? `Open liner notes for ${lane.label}`
                      : `Filter timeline to ${lane.label}`
                  }
                >
                  <span
                    className={styles.accentBar}
                    style={{ backgroundColor: accentColor }}
                    aria-hidden="true"
                  />
                  <Flex vertical justify="center" className={styles.labelContent}>
                    <Text variant="title" level={2} className={styles.laneTitle}>
                      {lane.label}
                    </Text>
                    {lane.subtitle !== undefined && lane.subtitle.length > 0 && (
                      <Text variant="muted" className={styles.laneSubtitle}>
                        {lane.subtitle}
                      </Text>
                    )}
                    {lane.firstYear !== null && lane.lastYear !== null && (
                      <Text variant="mono" className={styles.spanYears}>
                        {lane.firstYear === lane.lastYear
                          ? lane.firstYear
                          : `${lane.firstYear}–${lane.lastYear}`}
                      </Text>
                    )}
                  </Flex>
                </AppButton>

                {years.map((year) => {
                  const items = lane.entriesByYear.get(year) ?? [];
                  const cellClasses = [
                    styles.cell,
                    year % 5 === 0 ? styles.fifthYear : '',
                    activeYear === year ? styles.cellHighlighted : '',
                  ]
                    .filter(Boolean)
                    .join(' ');

                  return (
                    <div key={year} className={cellClasses}>
                      {items.map((entry) => (
                        <AlbumCard
                          key={entry.key}
                          entry={entry}
                          cardFields={{
                            ...cardFields,
                            artist: criterion === 'artist' ? false : cardFields.artist,
                            label: criterion === 'label' ? false : cardFields.label,
                          }}
                          compact
                          isSelected={selectedAlbumKey === entry.key}
                          isArtistFocused={focusedArtistId === entry.artist.id}
                          isRelated={relatedArtistIds.has(entry.artist.id)}
                          onSelect={onSelectEntry}
                          onHoverArtist={onHoverArtist}
                          onFilterGenre={onFilterGenre}
                          onFilterLabel={onFilterLabel}
                          onFilterInstrument={onFilterInstrument}
                        />
                      ))}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </Flex>
      </div>
    </Flex>
  );
};

export default SwimlaneTimeline;
