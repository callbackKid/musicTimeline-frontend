import { Flex, Layout } from 'antd';
import { createPortal } from 'react-dom';

import { japaneseJazzArtists } from '@/entities/music';
import { CriteriaBar, YearScrubber } from '@/features/timeline-filters';
import { AppButton, Text } from '@/shared/ui';
import { DetailDrawer } from '@/widgets/detail-drawer';
import { ChronologicalTimeline, SwimlaneTimeline } from '@/widgets/timeline-board';

import { useTimelineState } from '../model/useTimelineState';

import styles from './TimelinePage.module.css';

type TimelinePageProps = {
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const TimelinePage = ({ filtersContainer, headerContainer }: TimelinePageProps) => {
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
    <Layout className={styles.shell}>
      {filtersContainer !== null &&
        createPortal(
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
          />,
          filtersContainer
        )}
      {headerContainer !== null &&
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
      <Layout.Content className={styles.stage}>{renderTimelineContent()}</Layout.Content>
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
    </Layout>
  );
};

export default TimelinePage;
