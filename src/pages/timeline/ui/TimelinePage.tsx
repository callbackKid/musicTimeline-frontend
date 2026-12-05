import { Button, Segmented } from 'antd';

import { japaneseJazzArtists } from '@/entities/music';
import { CriteriaBar, type LayoutOrientation, YearScrubber } from '@/features/timeline-filters';
import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { DetailDrawer } from '@/widgets/detail-drawer';
import { ChronologicalTimeline, SwimlaneTimeline } from '@/widgets/timeline-board';

import { useTimelineState } from '../model/useTimelineState';

import styles from './TimelinePage.module.css';

const TimelinePage = () => {
  const theme = useTheme();
  const {
    allEntries,
    artistsById,
    allLabels,
    allMovements,
    groupBy,
    setGroupBy,
    orientation,
    setOrientation,
    filters,
    setFilters,
    cardFields,
    setCardFields,
    selection,
    setSelection,
    setHoveredArtistId,
    activeYear,
    yearRefs,
    filteredEntries,
    visibleYears,
    entriesByYear,
    yearCounts,
    swimlanes,
    visibleArtistCount,
    focusedArtistId,
    relatedArtistIds,
    isFiltered,
    handleResetFilters,
    handleJumpToYear,
    handleSelectEntry,
    handleSelectArtist,
    applySingleFilter,
    handleQuickFilterGenre,
    handleQuickFilterLabel,
    handleQuickFilterInstrument,
  } = useTimelineState();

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
          <Button type="primary" onClick={handleResetFilters}>
            Reset all criteria
          </Button>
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
              <Segmented<LayoutOrientation>
                aria-label="Timeline layout orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  {
                    value: 'horizontal',
                    label: <span data-tooltip="Horizontal year-by-year track">Horizontal</span>,
                  },
                  {
                    value: 'vertical',
                    label: <span data-tooltip="Vertical editorial list">Vertical</span>,
                  },
                ]}
              />
            )}

            <Button
              className={styles.themeBtn}
              onClick={toggleTheme}
              aria-label={nextThemeLabel}
              data-tooltip={nextThemeLabel}
              icon={
                theme === 'dark' ? (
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
                )
              }
            />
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
