import { Flex, Input, Segmented, Select } from 'antd';

import {
  ACADEMIC_TRADITION_LABELS,
  academicComposers,
  type AcademicMovement,
  type AcademicMovementId,
  ALL_ACADEMIC_TRADITIONS,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import type { AcademicTimelineGrouping, AcademicViewMode, TraditionFilter } from '../model/types';
import { TOTAL_ACADEMIC_WORKS_COUNT } from '../model/useAcademicMusicState';

import styles from './AcademicCriteriaBar.module.css';

type AcademicCriteriaBarProps = {
  viewMode: AcademicViewMode;
  onViewModeChange: (mode: AcademicViewMode) => void;
  timelineGrouping: AcademicTimelineGrouping;
  onTimelineGroupingChange: (grouping: AcademicTimelineGrouping) => void;
  selectedTradition: TraditionFilter;
  onTraditionChange: (tradition: TraditionFilter) => void;
  availableMovements: AcademicMovement[];
  selectedMovementId: AcademicMovementId | null;
  onMovementChange: (movementId: AcademicMovementId | null) => void;
  search: string;
  onSearchChange: (search: string) => void;
  filteredComposersCount: number;
  filteredWorksCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
};

const AcademicCriteriaBar = ({
  viewMode,
  onViewModeChange,
  timelineGrouping,
  onTimelineGroupingChange,
  selectedTradition,
  onTraditionChange,
  availableMovements,
  selectedMovementId,
  onMovementChange,
  search,
  onSearchChange,
  filteredComposersCount,
  filteredWorksCount,
  hasActiveFilters,
  onResetFilters,
}: AcademicCriteriaBarProps) => (
  <section className={styles.panel} aria-label="Academic timeline criteria and filters">
    <Flex vertical gap={14} className={styles.inner}>
      <Flex vertical gap={8}>
        <Flex vertical gap={5}>
          <label htmlFor="academic-search" className={styles.controlLabel}>
            Search composers & works
          </label>
          <Input
            id="academic-search"
            type="search"
            allowClear
            prefix={<IconSearch className={styles.searchIcon} />}
            placeholder="Shostakovich, quartet, symphony…"
            value={search}
            onChange={(event) => {
              onSearchChange(event.target.value);
            }}
          />
        </Flex>

        <Flex align="center" justify="space-between" gap={8} className={styles.summaryRow}>
          <Text variant="mono" role="status" className={styles.catalogSummary}>
            {filteredComposersCount}/{academicComposers.length} composers · {filteredWorksCount}/
            {TOTAL_ACADEMIC_WORKS_COUNT} works
          </Text>
          {hasActiveFilters && (
            <AppButton variant="link" className={styles.clearBtn} onClick={onResetFilters}>
              Clear filters
            </AppButton>
          )}
        </Flex>
      </Flex>

      <Flex vertical gap={12} className={styles.sectionBlock}>
        <Flex vertical gap={5}>
          <Text variant="label">View mode</Text>
          <Segmented<AcademicViewMode>
            aria-label="View mode"
            block
            size="small"
            value={viewMode}
            onChange={onViewModeChange}
            options={[
              { label: 'Timeline', value: 'timeline' },
              { label: 'Composers', value: 'composers' },
            ]}
          />
        </Flex>

        {viewMode === 'timeline' && (
          <Flex vertical gap={5}>
            <label htmlFor="academic-timeline-grouping" className={styles.controlLabel}>
              Group by
            </label>
            <Select<AcademicTimelineGrouping>
              id="academic-timeline-grouping"
              value={timelineGrouping}
              onChange={onTimelineGroupingChange}
              options={[
                { label: 'Tradition', value: 'tradition' },
                { label: 'Movement', value: 'movement' },
              ]}
            />
          </Flex>
        )}

        <Flex vertical gap={5}>
          <label htmlFor="academic-tradition" className={styles.controlLabel}>
            Tradition
          </label>
          <Select<TraditionFilter>
            id="academic-tradition"
            value={selectedTradition}
            onChange={onTraditionChange}
            options={[
              { label: 'All', value: 'all' },
              ...ALL_ACADEMIC_TRADITIONS.map((tradition) => ({
                label: ACADEMIC_TRADITION_LABELS[tradition],
                value: tradition,
              })),
            ]}
          />
        </Flex>

        <Flex vertical gap={5}>
          <label htmlFor="academic-movement" className={styles.controlLabel}>
            Movement
          </label>
          <Select<AcademicMovementId | null>
            id="academic-movement"
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            placeholder="All movements"
            value={selectedMovementId}
            onChange={(value: AcademicMovementId | null | undefined) =>
              onMovementChange(value ?? null)
            }
            options={availableMovements.map((movement) => ({
              label: movement.name,
              value: movement.id,
            }))}
          />
        </Flex>
      </Flex>
    </Flex>
  </section>
);

export default AcademicCriteriaBar;
