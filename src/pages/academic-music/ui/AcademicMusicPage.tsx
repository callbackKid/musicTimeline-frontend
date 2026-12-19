import { Flex, Layout } from 'antd';
import { lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';

import { academicComposers, academicMovements } from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import { useAcademicMusicState } from '../model/useAcademicMusicState';
import AcademicBranchGraph from './AcademicBranchGraph';
import AcademicCriteriaBar from './AcademicCriteriaBar';
import AcademicDetailDrawer from './AcademicDetailDrawer';

import styles from './AcademicMusicPage.module.css';

const AcademicComposersGrid = lazy(() => import('./AcademicComposersGrid'));
const AcademicTimelineBoard = lazy(() => import('./AcademicTimelineBoard'));

const AcademicMusicPage = ({ filtersContainer }: { filtersContainer: HTMLElement | null }) => {
  const {
    viewMode,
    setViewMode,
    grouping,
    setGrouping,
    search,
    setSearch,
    availableCountries,
    selectedCountry,
    setSelectedCountry,
    availableMovements,
    selectedMovementId,
    setSelectedMovementId,
    selectedComposer,
    highlightedWorkId,
    initialDetail,
    hasInvalidDetail,
    filteredComposers,
    filteredWorksCount,
    groupedSections,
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
            Try clearing the search query or removing a country or movement filter.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      );
    }

    if (viewMode === 'graph') {
      return (
        <AcademicBranchGraph
          movements={
            selectedMovementId === null
              ? academicMovements
              : academicMovements.filter((movement) => movement.id === selectedMovementId)
          }
          initialDetail={initialDetail}
          filteredComposers={filteredComposers}
          onSelectComposer={handleOpenComposer}
        />
      );
    }

    return (
      <Suspense fallback={<Text role="status">Loading view…</Text>}>
        {viewMode === 'composers' ? (
          <AcademicComposersGrid sections={groupedSections} onSelectComposer={handleOpenComposer} />
        ) : (
          <AcademicTimelineBoard
            sections={groupedSections}
            filteredComposersCount={filteredComposers.length}
            filteredWorksCount={filteredWorksCount}
            onSelectComposer={handleOpenComposer}
          />
        )}
      </Suspense>
    );
  };

  return (
    <Layout className={styles.page}>
      {filtersContainer !== null &&
        createPortal(
          <AcademicCriteriaBar
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            grouping={grouping}
            onGroupingChange={setGrouping}
            availableCountries={availableCountries}
            selectedCountry={selectedCountry}
            onCountryChange={setSelectedCountry}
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

      <Layout.Content
        className={joinClasses(
          styles.stage,
          viewMode === 'graph' && filteredComposers.length > 0 && styles.stageFullBleed
        )}
      >
        {hasInvalidDetail && (
          <Text variant="secondary" paragraph role="status">
            That piece or composer wasn’t found. You can still browse the Academic archive below.
          </Text>
        )}
        {renderContent()}
      </Layout.Content>

      <AcademicDetailDrawer
        composer={selectedComposer}
        highlightedWorkId={highlightedWorkId}
        allComposers={academicComposers}
        onClose={handleCloseDrawer}
        onSelectComposer={(composer) => handleOpenComposer(composer)}
        onSelectWork={(composer, work) => handleOpenComposer(composer, work.id, work.movementId)}
        onFilterByMovement={handleFilterByMovement}
      />
    </Layout>
  );
};

export default AcademicMusicPage;
