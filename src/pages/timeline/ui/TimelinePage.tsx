/* Main Japanese Jazz Timeline page combining header, filters, scrubber, timeline board, and drawer. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  buildAlbumEntries,
  type CardVisibleFields,
  type Genre,
  getAllLabels,
  getAllMovements,
  getArtistMap,
  getRelatedArtistSet,
  type Instrument,
  japaneseJazzArtists,
  MAX_YEAR,
  MIN_YEAR,
  type SelectionState,
  type TimelineAlbumEntry,
} from '@/entities/music';
import {
  buildSwimlanes,
  CriteriaBar,
  DEFAULT_CARD_FIELDS,
  DEFAULT_FILTERS,
  filterAlbumEntries,
  type FilterState,
  getVisibleYears,
  type GroupByCriterion,
  groupEntriesByYear,
  type LayoutOrientation,
  YearScrubber,
} from '@/features/timeline-filters';
import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { DetailDrawer } from '@/widgets/detail-drawer';
import { ChronologicalTimeline, SwimlaneTimeline } from '@/widgets/timeline-board';

import styles from './TimelinePage.module.css';

const YEAR_HIGHLIGHT_DURATION_MS = 1800;

// Renders the full Japanese Jazz Timeline experience.
const TimelinePage = () => {
  const theme = useTheme();
  const [groupBy, setGroupBy] = useState<GroupByCriterion>('chronological');
  const [orientation, setOrientation] = useState<LayoutOrientation>('horizontal');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [cardFields, setCardFields] = useState<CardVisibleFields>(DEFAULT_CARD_FIELDS);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [hoveredArtistId, setHoveredArtistId] = useState<string | null>(null);
  const [activeYear, setActiveYear] = useState<number | null>(null);

  const yearRefs = useRef<Map<number, HTMLElement>>(new Map());
  const highlightTimeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    },
    []
  );

  const allEntries = useMemo(() => buildAlbumEntries(japaneseJazzArtists), []);
  const artistsById = useMemo(() => getArtistMap(japaneseJazzArtists), []);
  const allLabels = useMemo(() => getAllLabels(allEntries), [allEntries]);
  const allMovements = useMemo(() => getAllMovements(allEntries), [allEntries]);

  const filteredEntries = useMemo(
    () => filterAlbumEntries(allEntries, filters),
    [allEntries, filters]
  );

  const visibleYears = useMemo(
    () => getVisibleYears(filters.yearStart, filters.yearEnd),
    [filters.yearStart, filters.yearEnd]
  );

  const entriesByYear = useMemo(() => groupEntriesByYear(filteredEntries), [filteredEntries]);

  const yearCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const [year, items] of entriesByYear.entries()) {
      counts.set(year, items.length);
    }
    return counts;
  }, [entriesByYear]);

  const swimlanes = useMemo(() => {
    if (groupBy === 'chronological') {
      return [];
    }
    return buildSwimlanes(filteredEntries, groupBy, filters);
  }, [filteredEntries, groupBy, filters]);

  const visibleArtistCount = useMemo(
    () => new Set(filteredEntries.map((entry) => entry.artist.id)).size,
    [filteredEntries]
  );

  const focusedArtistId = hoveredArtistId ?? selection?.artistId ?? null;
  const relatedArtistIds = useMemo(
    () => getRelatedArtistSet(artistsById, focusedArtistId),
    [artistsById, focusedArtistId]
  );

  const isFiltered =
    filteredEntries.length !== allEntries.length ||
    visibleArtistCount !== japaneseJazzArtists.length;

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const handleJumpToYear = useCallback((year: number) => {
    const target = yearRefs.current.get(year);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    setActiveYear(year);
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = window.setTimeout(() => {
      setActiveYear(null);
    }, YEAR_HIGHLIGHT_DURATION_MS);
  }, []);

  const handleSelectEntry = useCallback((entry: TimelineAlbumEntry) => {
    setSelection({ artistId: entry.artist.id, albumKey: entry.key });
  }, []);

  const handleSelectArtist = useCallback(
    (artistId: string) => {
      const firstAlbum = allEntries.find((entry) => entry.artist.id === artistId);
      setSelection({ artistId, albumKey: firstAlbum?.key });
    },
    [allEntries]
  );

  const applySingleFilter = useCallback((patch: Partial<FilterState>) => {
    setFilters({
      ...DEFAULT_FILTERS,
      yearStart: MIN_YEAR,
      yearEnd: MAX_YEAR,
      ...patch,
    });
    setSelection(null);
  }, []);

  const handleQuickFilterGenre = useCallback((genre: Genre) => {
    setFilters((previous) => ({
      ...previous,
      genres: previous.genres.length === 1 && previous.genres[0] === genre ? [] : [genre],
    }));
  }, []);

  const handleQuickFilterLabel = useCallback((label: string) => {
    setFilters((previous) => ({
      ...previous,
      labels: previous.labels.length === 1 && previous.labels[0] === label ? [] : [label],
    }));
  }, []);

  const handleQuickFilterInstrument = useCallback((instrument: Instrument) => {
    setFilters((previous) => ({
      ...previous,
      instruments:
        previous.instruments.length === 1 && previous.instruments[0] === instrument
          ? []
          : [instrument],
    }));
  }, []);

  const nextThemeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  const renderTimelineContent = () => {
    if (filteredEntries.length === 0) {
      return (
        <div className={styles.emptyState} role="status">
          <p className={styles.emptyKicker}>NO MATCHING RELEASES</p>
          <h2 className={styles.emptyTitle}>No albums match this combination of criteria</h2>
          <p className={styles.emptyCopy}>
            Try widening the year range or removing one of the active genre, instrument, label, or
            artist filters.
          </p>
          <button type="button" className={styles.emptyResetBtn} onClick={handleResetFilters}>
            Reset all criteria
          </button>
        </div>
      );
    }

    if (groupBy === 'chronological') {
      return (
        <ChronologicalTimeline
          years={visibleYears}
          entriesByYear={entriesByYear}
          orientation={orientation}
          cardFields={cardFields}
          selectedAlbumKey={selection?.albumKey ?? null}
          focusedArtistId={focusedArtistId}
          relatedArtistIds={relatedArtistIds}
          activeYear={activeYear}
          yearRefs={yearRefs}
          onSelectEntry={handleSelectEntry}
          onHoverArtist={setHoveredArtistId}
          onFilterGenre={handleQuickFilterGenre}
          onFilterLabel={handleQuickFilterLabel}
          onFilterInstrument={handleQuickFilterInstrument}
        />
      );
    }

    return (
      <SwimlaneTimeline
        criterion={groupBy}
        years={visibleYears}
        lanes={swimlanes}
        cardFields={cardFields}
        selectedAlbumKey={selection?.albumKey ?? null}
        focusedArtistId={focusedArtistId}
        relatedArtistIds={relatedArtistIds}
        activeYear={activeYear}
        yearRefs={yearRefs}
        onSelectEntry={handleSelectEntry}
        onSelectArtist={handleSelectArtist}
        onHoverArtist={setHoveredArtistId}
        onFilterGenre={handleQuickFilterGenre}
        onFilterLabel={handleQuickFilterLabel}
        onFilterInstrument={handleQuickFilterInstrument}
      />
    );
  };

  return (
    <div className={styles.shell}>
      <header className={styles.masthead}>
        <div className={styles.mastheadInner}>
          <div>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowJp} lang="ja">
                日本のジャズ年表
              </span>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>
                ARCHIVE {filters.yearStart}–{filters.yearEnd}
              </span>
            </div>
            <h1 className={styles.title}>Japanese Jazz Timeline</h1>
            <p className={styles.subtitle}>
              Explore postwar bebop, Three Blind Mice hard bop, spiritual modal sessions, and
              late-70s Tokyo fusion across every year.
            </p>
          </div>

          <div className={styles.mastheadMeta}>
            <div className={styles.statStrip} aria-live="polite">
              <div className={styles.statItem}>
                <span className={styles.statValue}>
                  {filteredEntries.length}
                  {isFiltered && <span className={styles.statTotal}>/{allEntries.length}</span>}
                </span>
                <span className={styles.statLabel}>Albums</span>
              </div>
              <div className={styles.statDivider} aria-hidden="true" />
              <div className={styles.statItem}>
                <span className={styles.statValue}>
                  {visibleArtistCount}
                  {isFiltered && (
                    <span className={styles.statTotal}>/{japaneseJazzArtists.length}</span>
                  )}
                </span>
                <span className={styles.statLabel}>Artists</span>
              </div>
              <div className={styles.statDivider} aria-hidden="true" />
              <div className={styles.statItem}>
                <span className={styles.statValue}>{filters.yearEnd - filters.yearStart + 1}</span>
                <span className={styles.statLabel}>Years</span>
              </div>
            </div>

            {groupBy === 'chronological' && (
              <div
                className={styles.orientationToggle}
                role="group"
                aria-label="Timeline layout orientation"
              >
                <button
                  type="button"
                  aria-pressed={orientation === 'horizontal'}
                  className={
                    orientation === 'horizontal'
                      ? `${styles.segmentedBtn} ${styles.segmentedActive}`
                      : styles.segmentedBtn
                  }
                  onClick={() => setOrientation('horizontal')}
                  data-tooltip="Horizontal year-by-year track"
                >
                  Horizontal
                </button>
                <button
                  type="button"
                  aria-pressed={orientation === 'vertical'}
                  className={
                    orientation === 'vertical'
                      ? `${styles.segmentedBtn} ${styles.segmentedActive}`
                      : styles.segmentedBtn
                  }
                  onClick={() => setOrientation('vertical')}
                  data-tooltip="Vertical editorial list"
                >
                  Vertical
                </button>
              </div>
            )}

            <button
              type="button"
              className={styles.themeBtn}
              onClick={toggleTheme}
              aria-label={nextThemeLabel}
              data-tooltip={nextThemeLabel}
            >
              {theme === 'dark' ? (
                <svg
                  className={styles.themeIcon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  className={styles.themeIcon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      <CriteriaBar
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        filters={filters}
        onFiltersChange={setFilters}
        onResetFilters={handleResetFilters}
        cardFields={cardFields}
        onCardFieldsChange={setCardFields}
        allArtists={japaneseJazzArtists}
        allLabels={allLabels}
        allMovements={allMovements}
        allEntries={allEntries}
      />

      <YearScrubber
        yearCounts={yearCounts}
        yearStart={filters.yearStart}
        yearEnd={filters.yearEnd}
        activeYear={activeYear}
        onJumpToYear={handleJumpToYear}
      />

      <main className={styles.stage}>{renderTimelineContent()}</main>

      <DetailDrawer
        selection={selection}
        artistsById={artistsById}
        allEntries={allEntries}
        onClose={() => setSelection(null)}
        onSelect={setSelection}
        onFilterByArtist={(artistId) => applySingleFilter({ artistIds: [artistId] })}
        onFilterByGenre={(genre) => applySingleFilter({ genres: [genre] })}
        onFilterByInstrument={(instrument) => applySingleFilter({ instruments: [instrument] })}
        onFilterByLabel={(label) => applySingleFilter({ labels: [label] })}
        onFilterByMovement={(movement) => applySingleFilter({ movements: [movement] })}
      />
    </div>
  );
};

export default TimelinePage;
