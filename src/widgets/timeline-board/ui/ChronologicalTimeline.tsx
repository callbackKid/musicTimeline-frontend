/* Chronological year-by-year timeline supporting horizontal track and vertical list layouts. */

import { type RefObject, useRef } from 'react';

import {
  AlbumCard,
  type CardVisibleFields,
  type Genre,
  type Instrument,
  type TimelineAlbumEntry,
} from '@/entities/music';
import type { LayoutOrientation } from '@/features/timeline-filters';

import styles from './ChronologicalTimeline.module.css';

interface ChronologicalTimelineProps {
  years: number[];
  entriesByYear: Map<number, TimelineAlbumEntry[]>;
  orientation: LayoutOrientation;
  cardFields: CardVisibleFields;
  selectedAlbumKey: string | null;
  focusedArtistId: string | null;
  relatedArtistIds: Set<string>;
  activeYear: number | null;
  yearRefs: RefObject<Map<number, HTMLElement>>;
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onHoverArtist: (artistId: string | null) => void;
  onFilterGenre: (genre: Genre) => void;
  onFilterLabel: (label: string) => void;
  onFilterInstrument: (instrument: Instrument) => void;
}

const MIN_SCROLL_STEP_PX = 420;
const SCROLL_VIEWPORT_RATIO = 0.65;

// Displays matching album entries sequentially across every year in the selected range.
const ChronologicalTimeline = ({
  years,
  entriesByYear,
  orientation,
  cardFields,
  selectedAlbumKey,
  focusedArtistId,
  relatedArtistIds,
  activeYear,
  yearRefs,
  onSelectEntry,
  onHoverArtist,
  onFilterGenre,
  onFilterLabel,
  onFilterInstrument,
}: ChronologicalTimelineProps) => {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) {
      return;
    }
    scroller.scrollBy({
      left: direction * Math.max(MIN_SCROLL_STEP_PX, scroller.clientWidth * SCROLL_VIEWPORT_RATIO),
      behavior: 'smooth',
    });
  };

  const registerYearNode = (year: number, node: HTMLElement | null) => {
    if (node) {
      yearRefs.current.set(year, node);
    } else {
      yearRefs.current.delete(year);
    }
  };

  if (orientation === 'vertical') {
    const populatedYears = years.filter((year) => (entriesByYear.get(year)?.length ?? 0) > 0);

    return (
      <div className={styles.verticalTimeline}>
        {populatedYears.map((year, index) => {
          const items = entriesByYear.get(year) ?? [];
          const previousYear = index > 0 ? populatedYears[index - 1] : undefined;
          const decadeChanged =
            previousYear === undefined || Math.floor(year / 10) !== Math.floor(previousYear / 10);
          const decadeLabel = `${Math.floor(year / 10) * 10}s`;

          return (
            <section
              key={year}
              ref={(node) => registerYearNode(year, node)}
              className={
                activeYear === year
                  ? `${styles.verticalYearRow} ${styles.highlightedRow}`
                  : styles.verticalYearRow
              }
            >
              <div className={styles.verticalYearMarker}>
                {decadeChanged && <span className={styles.decadeTag}>{decadeLabel}</span>}
                <div className={styles.verticalYearBadge}>
                  <span className={styles.yearNumber}>{year}</span>
                  <span className={styles.yearCount}>
                    {items.length} {items.length === 1 ? 'album' : 'albums'}
                  </span>
                </div>
              </div>

              <div className={styles.verticalYearGrid}>
                {items.map((entry) => (
                  <AlbumCard
                    key={entry.key}
                    entry={entry}
                    cardFields={cardFields}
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
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className={styles.horizontalShell}>
      <div className={styles.scrollControls}>
        <span className={styles.hint}>
          Scroll horizontally across years · Click any album for liner notes · Click tags to filter
        </span>
        <div className={styles.scrollNavBtns}>
          <button
            type="button"
            className={styles.scrollArrowBtn}
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll earlier in timeline"
            data-tooltip="Scroll to earlier years"
          >
            ← Earlier
          </button>
          <button
            type="button"
            className={styles.scrollArrowBtn}
            onClick={() => scrollTrack(1)}
            aria-label="Scroll later in timeline"
            data-tooltip="Scroll to later years"
          >
            Later →
          </button>
        </div>
      </div>

      <div className={styles.horizontalScroller} ref={scrollerRef}>
        <div className={styles.horizontalTrack}>
          {years.map((year, index) => {
            const items = entriesByYear.get(year) ?? [];
            const isEmpty = items.length === 0;
            const previousYear = index > 0 ? years[index - 1] : undefined;
            const isDecadeStart =
              previousYear === undefined || Math.floor(year / 10) !== Math.floor(previousYear / 10);
            const decadeLabel = `${Math.floor(year / 10) * 10}s`;

            const columnClasses = [
              styles.yearColumn,
              isEmpty ? styles.emptyYear : '',
              isDecadeStart ? styles.decadeStart : '',
              activeYear === year ? styles.highlightedCol : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <section
                key={year}
                ref={(node) => registerYearNode(year, node)}
                className={columnClasses}
                aria-label={`${year} releases`}
              >
                <header className={styles.yearColumnHeader}>
                  <div className={styles.yearDecadeSlot}>
                    {isDecadeStart && <span className={styles.decadeTag}>{decadeLabel}</span>}
                  </div>
                  <div className={styles.yearRailRow}>
                    <span className={styles.yearNode} aria-hidden="true" />
                    <h2 className={styles.yearHeading}>{year}</h2>
                    {!isEmpty && <span className={styles.yearPillCount}>{items.length}</span>}
                  </div>
                </header>

                <div className={styles.yearColumnCards}>
                  {isEmpty ? (
                    <div className={styles.emptyYearTick} aria-hidden="true">
                      <span className={styles.emptyYearLine} />
                    </div>
                  ) : (
                    items.map((entry) => (
                      <AlbumCard
                        key={entry.key}
                        entry={entry}
                        cardFields={cardFields}
                        isSelected={selectedAlbumKey === entry.key}
                        isArtistFocused={focusedArtistId === entry.artist.id}
                        isRelated={relatedArtistIds.has(entry.artist.id)}
                        onSelect={onSelectEntry}
                        onHoverArtist={onHoverArtist}
                        onFilterGenre={onFilterGenre}
                        onFilterLabel={onFilterLabel}
                        onFilterInstrument={onFilterInstrument}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ChronologicalTimeline;
