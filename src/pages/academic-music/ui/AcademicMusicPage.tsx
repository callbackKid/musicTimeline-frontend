import { Flex, Layout } from 'antd';
import { createPortal } from 'react-dom';

import { academicComposers } from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';

import { useAcademicMusicState } from '../model/useAcademicMusicState';
import AcademicComposersGrid from './AcademicComposersGrid';
import AcademicCriteriaBar from './AcademicCriteriaBar';
import AcademicDetailDrawer from './AcademicDetailDrawer';
import AcademicTimelineBoard from './AcademicTimelineBoard';

import styles from './AcademicMusicPage.module.css';

const AcademicMusicPage = ({ filtersContainer }: { filtersContainer: HTMLElement | null }) => {
  const {
    viewMode,
    setViewMode,
    timelineGrouping,
    setTimelineGrouping,
    search,
    setSearch,
    selectedTradition,
    setSelectedTradition,
    availableMovements,
    selectedMovementId,
    setSelectedMovementId,
    selectedComposer,
    highlightedWorkId,
    filteredComposers,
    filteredWorksCount,
    groupedTimelineSections,
    hasActiveFilters,
    handleResetFilters,
    handleOpenComposer,
    handleCloseDrawer,
    handleFilterByMovement,
  } = useAcademicMusicState();

  const renderContent = () => {
    if (filteredComposers.length === 0) {
      return (
        <Flex vertical align="center" className={styles.emptyState} role="status">
          <Text variant="kicker" paragraph className={styles.emptyKicker}>
            NO MATCHING COMPOSERS
          </Text>
          <Text variant="title" level={2} className={styles.emptyTitle}>
            No composers match this combination of criteria
          </Text>
          <Text variant="secondary" paragraph className={styles.emptyCopy}>
            Try clearing the search query or removing a tradition or movement filter.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      );
    }

    if (viewMode === 'composers') {
      return (
        <AcademicComposersGrid
          composers={filteredComposers}
          onSelectComposer={handleOpenComposer}
        />
      );
    }

    return (
      <AcademicTimelineBoard
        sections={groupedTimelineSections}
        filteredComposersCount={filteredComposers.length}
        filteredWorksCount={filteredWorksCount}
        onSelectComposer={handleOpenComposer}
      />
    );
  };

  return (
    <Layout className={styles.page}>
      {filtersContainer !== null &&
        createPortal(
          <AcademicCriteriaBar
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            timelineGrouping={timelineGrouping}
            onTimelineGroupingChange={setTimelineGrouping}
            selectedTradition={selectedTradition}
            onTraditionChange={setSelectedTradition}
            availableMovements={availableMovements}
            selectedMovementId={selectedMovementId}
            onMovementChange={setSelectedMovementId}
            search={search}
            onSearchChange={setSearch}
            filteredComposersCount={filteredComposers.length}
            filteredWorksCount={filteredWorksCount}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />,
          filtersContainer
        )}

      <Layout.Content className={styles.stage}>{renderContent()}</Layout.Content>

      <AcademicDetailDrawer
        composer={selectedComposer}
        highlightedWorkId={highlightedWorkId}
        allComposers={academicComposers}
        onClose={handleCloseDrawer}
        onSelectComposer={(composer) => handleOpenComposer(composer)}
        onFilterByMovement={handleFilterByMovement}
      />
    </Layout>
  );
};

export default AcademicMusicPage;
