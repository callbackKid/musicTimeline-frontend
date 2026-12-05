import { Button } from 'antd';

import { japaneseJazzArtists } from '@/entities/music';
import { CriteriaBar, YearScrubber } from '@/features/timeline-filters';
import { DetailDrawer } from '@/widgets/detail-drawer';
import { ChronologicalTimeline, SwimlaneTimeline } from '@/widgets/timeline-board';

import { useTimelineState } from '../model/useTimelineState';
import Header from './Header';

import styles from './TimelinePage.module.css';

const TimelinePage = () => {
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
    focusedArtistId,
    relatedArtistIds,
    handleResetFilters,
    handleJumpToYear,
    handleSelectEntry,
    handleSelectArtist,
    applySingleFilter,
    handleQuickFilterGenre,
    handleQuickFilterLabel,
    handleQuickFilterInstrument,
  } = useTimelineState();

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
      <Header groupBy={groupBy} orientation={orientation} onOrientationChange={setOrientation} />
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
