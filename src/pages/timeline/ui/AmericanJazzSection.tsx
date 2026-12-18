import { Flex } from 'antd';
import { createPortal } from 'react-dom';

import { AppButton, Text } from '@/shared/ui';

import { useAmericanJazzState } from '../model/useAmericanJazzState';
import AmericanJazzBranchGraph from './AmericanJazzBranchGraph';
import AmericanJazzCriteriaBar from './AmericanJazzCriteriaBar';
import AmericanJazzDetailDrawer from './AmericanJazzDetailDrawer';

import styles from './TimelinePage.module.css';

type AmericanJazzSectionProps = {
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const AmericanJazzSection = ({ filtersContainer, headerContainer }: AmericanJazzSectionProps) => {
  const {
    allStyles,
    visibleStyles,
    search,
    setSearch,
    selectedStyleIds,
    handleToggleStyle,
    handleClearStyles,
    selectedMusician,
    highlightedRecordingId,
    filteredMusicians,
    filteredRecordingsCount,
    hasActiveFilters,
    handleResetFilters,
    handleSelectMusician,
    handleCloseDrawer,
    handleFilterByStyle,
  } = useAmericanJazzState();

  return (
    <>
      {filtersContainer !== null &&
        createPortal(
          <AmericanJazzCriteriaBar
            jazzStyles={allStyles}
            selectedStyleIds={selectedStyleIds}
            onToggleStyle={handleToggleStyle}
            onClearStyles={handleClearStyles}
            search={search}
            onSearchChange={setSearch}
            filteredMusiciansCount={filteredMusicians.length}
            filteredRecordingsCount={filteredRecordingsCount}
            hasActiveFilters={hasActiveFilters}
            onResetFilters={handleResetFilters}
          />,
          filtersContainer
        )}

      {headerContainer !== null &&
        createPortal(
          <Flex align="baseline" gap={10}>
            <Text variant="title" level={2} className={styles.americaHeaderTitle}>
              American Jazz Timeline
            </Text>
            <Text variant="mono" className={styles.americaHeaderPeriod}>
              1895–2005
            </Text>
          </Flex>,
          headerContainer
        )}

      {filteredMusicians.length === 0 ? (
        <Flex vertical align="center" className={styles.emptyState} role="status">
          <Text variant="kicker" paragraph className={styles.emptyKicker}>
            NO MATCHING MUSICIANS
          </Text>
          <Text variant="title" level={2} className={styles.emptyTitle}>
            No musicians match this combination of criteria
          </Text>
          <Text variant="secondary" paragraph className={styles.emptyCopy}>
            Try clearing the search query or selecting all styles.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      ) : (
        <AmericanJazzBranchGraph
          jazzStyles={visibleStyles}
          filteredMusicians={filteredMusicians}
          onSelectMusician={handleSelectMusician}
        />
      )}

      <AmericanJazzDetailDrawer
        musician={selectedMusician}
        highlightedRecordingId={highlightedRecordingId}
        onClose={handleCloseDrawer}
        onFilterByStyle={handleFilterByStyle}
      />
    </>
  );
};

export default AmericanJazzSection;
