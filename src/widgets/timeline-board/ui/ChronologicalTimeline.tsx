import { type RefObject, useRef } from 'react';

import {
  AlbumCard,
  type CardVisibleFields,
  type Genre,
  type Instrument,
  type TimelineAlbumEntry,
} from '@/entities/music';
import type { LayoutOrientation } from '@/features/timeline-filters';
import { AppButton, Text } from '@/shared/ui';

import styles from './ChronologicalTimeline.module.css';

type ChronologicalTimelineProps = {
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
};

const MIN_SCROLL_STEP_PX = 420;
const SCROLL_VIEWPORT_RATIO = 0.65;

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
    if (scroller === null) {
      return;
    }
    scroller.scrollBy({
      left: direction * Math.max(MIN_SCROLL_STEP_PX, scroller.clientWidth * SCROLL_VIEWPORT_RATIO),
      behavior: 'smooth',
    });
  };

  const registerYearNode = (year: number, node: HTMLElement | null) => {
    if (node !== null) {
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
                {decadeChanged && (
                  <Text variant="kicker" className={styles.decadeTag}>
                    {decadeLabel}
                  </Text>
                )}
                <div className={styles.verticalYearBadge}>
                  <Text variant="mono" level={2} className={styles.yearNumber}>
                    {year}
                  </Text>
                  <Text variant="muted" className={styles.yearCount}>
                    {items.length} {items.length === 1 ? 'album' : 'albums'}
                  </Text>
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
        <Text variant="muted" className={styles.hint}>
          Scroll horizontally across years · Click any album for liner notes · Click tags to filter
        </Text>
        <div className={styles.scrollNavBtns}>
          <AppButton
            size="small"
            className={styles.scrollArrowBtn}
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll earlier in timeline"
            data-tooltip="Scroll to earlier years"
          >
            ← Earlier
          </AppButton>
          <AppButton
            size="small"
            className={styles.scrollArrowBtn}
            onClick={() => scrollTrack(1)}
            aria-label="Scroll later in timeline"
            data-tooltip="Scroll to later years"
          >
            Later →
          </AppButton>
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
                    {isDecadeStart && (
                      <Text variant="kicker" className={styles.decadeTag}>
                        {decadeLabel}
                      </Text>
                    )}
                  </div>
                  <div className={styles.yearRailRow}>
                    <span className={styles.yearNode} aria-hidden="true" />
                    <Text variant="mono" level={2} className={styles.yearHeading}>
                      {year}
                    </Text>
                    {!isEmpty && (
                      <Text variant="mono" className={styles.yearPillCount}>
                        {items.length}
                      </Text>
                    )}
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
