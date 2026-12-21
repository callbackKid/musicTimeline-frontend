import { Flex } from 'antd';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import { japaneseJazzArtists } from '@/entities/music';
import { CriteriaBar, YearScrubber } from '@/features/timeline-filters';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import { DetailDrawer } from '@/widgets/detail-drawer';
import { ChronologicalTimeline, SwimlaneTimeline } from '@/widgets/timeline-board';

import { useTimelineState } from '../model/useTimelineState';
import JapaneseJazzBranchGraph from './JapaneseJazzBranchGraph';

import styles from './TimelinePage.module.css';

type JapaneseJazzViewMode = 'graph' | 'timeline';

type JapaneseJazzSectionProps = {
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const JapaneseJazzSection = ({ filtersContainer, headerContainer }: JapaneseJazzSectionProps) => {
  const [viewMode, setViewMode] = useState<JapaneseJazzViewMode>('graph');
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

  const renderContent = () => {
    if (filteredEntries.length === 0) {
      return (
        <Flex vertical align="center" className={styles.emptyState} role="status">
          <Text variant="kicker" paragraph className={styles.emptyKicker}>
            NO MATCHING RELEASES
          </Text>
          <Text variant="title" level={2} className={styles.emptyTitle}>
            No albums match this combination of criteria
          </Text>
          <Text variant="secondary" paragraph className={styles.emptyCopy}>
            Try changing your search, widening the year range, or removing a filter.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      );
    }

    if (viewMode === 'graph') {
      return (
        <JapaneseJazzBranchGraph
          filteredEntries={filteredEntries}
          onSelectEntry={handleSelectEntry}
          onSelectArtist={handleSelectArtist}
        />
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
    <>
      {filtersContainer !== null &&
        createPortal(
          <>
            <div className={styles.viewToggle} role="group" aria-label="Japanese jazz view mode">
              <AppButton
                variant="tab"
                aria-pressed={viewMode === 'graph'}
                className={joinClasses(
                  styles.viewToggleBtn,
                  viewMode === 'graph' && styles.viewToggleBtnActive
                )}
                onClick={() => {
                  setViewMode('graph');
                }}
              >
                Graph
              </AppButton>
              <AppButton
                variant="tab"
                aria-pressed={viewMode === 'timeline'}
                className={joinClasses(
                  styles.viewToggleBtn,
                  viewMode === 'timeline' && styles.viewToggleBtnActive
                )}
                onClick={() => {
                  setViewMode('timeline');
                }}
              >
                Timeline
              </AppButton>
            </div>
            <CriteriaBar
              groupBy={groupBy}
              onGroupByChange={setGroupBy}
              orientation={orientation}
              onOrientationChange={setOrientation}
              filters={filters}
              onFiltersChange={setFilters}
              onResetFilters={handleResetFilters}
              cardFields={cardFields}
              onCardFieldsChange={setCardFields}
              allArtists={japaneseJazzArtists}
              allLabels={allLabels}
              allMovements={allMovements}
              allEntries={allEntries}
              releaseCount={filteredEntries.length}
              showTimelineLayoutControls={viewMode === 'timeline'}
            />
          </>,
          filtersContainer
        )}
      {headerContainer !== null &&
        viewMode === 'graph' &&
        createPortal(
          <Flex align="baseline" gap={10} className={styles.jazzHeaderGroup}>
            <Text variant="title" level={2} className={styles.jazzHeaderTitle}>
              Japanese Jazz Timeline
            </Text>
            <Text variant="mono" className={styles.jazzHeaderPeriod}>
              1955–2018
            </Text>
          </Flex>,
          headerContainer
        )}
      {headerContainer !== null &&
        viewMode === 'timeline' &&
        filteredEntries.length > 0 &&
        createPortal(
          <YearScrubber
            yearCounts={yearCounts}
            yearStart={filters.yearStart}
            yearEnd={filters.yearEnd}
            activeYear={activeYear}
            disableEmptyYears={groupBy === 'chronological' && orientation === 'vertical'}
            onJumpToYear={handleJumpToYear}
          />,
          headerContainer
        )}
      {renderContent()}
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
    </>
  );
};

export default JapaneseJazzSection;
