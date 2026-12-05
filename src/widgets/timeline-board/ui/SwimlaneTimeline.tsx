/* Swimlane matrix timeline plotting releases by genre, instrument, label, or artist across years. */

import { type RefObject, useRef } from 'react';

import {
  AlbumCard,
  type CardVisibleFields,
  type Genre,
  GENRE_META,
  type Instrument,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';
import type { GroupByCriterion, SwimlaneRow } from '@/features/timeline-filters';

import styles from './SwimlaneTimeline.module.css';

interface SwimlaneTimelineProps {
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
}

// Fixed pixel widths keep sticky lane labels aligned with year columns and span bars.
const LANE_LABEL_WIDTH = 216;
const YEAR_CELL_WIDTH = 176;
const MIN_MATRIX_SCROLL_PX = 400;
const MATRIX_SCROLL_RATIO = 0.6;

// Displays a year-by-year swimlane matrix grouped by the selected criterion.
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

  const scrollMatrix = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    scroller.scrollBy({
      left: direction * Math.max(MIN_MATRIX_SCROLL_PX, scroller.clientWidth * MATRIX_SCROLL_RATIO),
      behavior: 'smooth',
    });
  };

  const handleLaneHeaderClick = (lane: SwimlaneRow) => {
    switch (criterion) {
      case 'artist': {
        if (lane.artist) {
          onSelectArtist(lane.artist.id);
        }
        return;
      }
      case 'genre': {
        onFilterGenre(lane.id as Genre);
        return;
      }
      case 'instrument': {
        onFilterInstrument(lane.id as Instrument);
        return;
      }
      case 'label': {
        onFilterLabel(lane.id);
        return;
      }
    }
  };

  const gridTemplateColumns = `${LANE_LABEL_WIDTH}px repeat(${years.length}, ${YEAR_CELL_WIDTH}px)`;
  const firstVisibleYear = years[0] ?? MIN_YEAR;
  const lastVisibleYear = years[years.length - 1] ?? MAX_YEAR;

  return (
    <div className={styles.shell}>
      <div className={styles.scrollControls}>
        <span className={styles.hint}>
          Showing {lanes.length} {lanes.length === 1 ? criterion : `${criterion}s`} across{' '}
          {firstVisibleYear}–{lastVisibleYear} · Click any lane heading to focus
        </span>
        <div className={styles.scrollNavBtns}>
          <button
            type="button"
            className={styles.scrollArrowBtn}
            onClick={() => scrollMatrix(-1)}
            data-tooltip="Scroll to earlier years"
          >
            ← Earlier
          </button>
          <button
            type="button"
            className={styles.scrollArrowBtn}
            onClick={() => scrollMatrix(1)}
            data-tooltip="Scroll to later years"
          >
            Later →
          </button>
        </div>
      </div>

      <div className={styles.scroller} ref={scrollerRef}>
        <div
          className={styles.grid}
          style={{
            minWidth: `${LANE_LABEL_WIDTH + years.length * YEAR_CELL_WIDTH}px`,
          }}
        >
          {/* Sticky year header axis */}
          <div className={styles.headerRow} style={{ gridTemplateColumns }}>
            <div className={styles.corner}>
              <span>{criterion.toUpperCase()}</span>
              <span className={styles.cornerArrow} aria-hidden="true">
                YEAR →
              </span>
            </div>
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
                    if (node) {
                      yearRefs.current.set(year, node);
                    } else {
                      yearRefs.current.delete(year);
                    }
                  }}
                  className={headClasses}
                >
                  <span>{year}</span>
                </div>
              );
            })}
          </div>

          {/* Swimlane rows */}
          {lanes.map((lane) => {
            const firstIndex = lane.firstYear !== null ? years.indexOf(lane.firstYear) : -1;
            const lastIndex = lane.lastYear !== null ? years.indexOf(lane.lastYear) : -1;
            const spanStartPx =
              firstIndex >= 0
                ? LANE_LABEL_WIDTH + firstIndex * YEAR_CELL_WIDTH + YEAR_CELL_WIDTH / 2
                : 0;
            const spanWidthPx =
              firstIndex >= 0 && lastIndex > firstIndex
                ? (lastIndex - firstIndex) * YEAR_CELL_WIDTH
                : 0;

            const isLaneRelated =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              relatedArtistIds.has(lane.artist.id);
            const isLaneFocused =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              focusedArtistId === lane.artist.id;

            const accentColor =
              lane.accentColor ??
              (criterion === 'genre'
                ? (GENRE_META[lane.id as Genre]?.color ?? 'var(--accent-indigo)')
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
                  if (criterion === 'artist' && lane.artist) {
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

                <button
                  type="button"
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
                  <div className={styles.labelContent}>
                    <span className={styles.laneTitle}>{lane.label}</span>
                    {lane.subtitle && <span className={styles.laneSubtitle}>{lane.subtitle}</span>}
                    {lane.firstYear !== null && lane.lastYear !== null && (
                      <span className={styles.spanYears}>
                        {lane.firstYear === lane.lastYear
                          ? lane.firstYear
                          : `${lane.firstYear}–${lane.lastYear}`}
                      </span>
                    )}
                  </div>
                </button>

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
        </div>
      </div>
    </div>
  );
};

export default SwimlaneTimeline;
