import { Flex, Input, Segmented, Select } from 'antd';

import {
  academicComposers,
  type AcademicCountry,
  type AcademicMovement,
  type AcademicMovementId,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import type { AcademicGrouping, AcademicViewMode } from '../model/types';
import { TOTAL_ACADEMIC_WORKS_COUNT } from '../model/useAcademicMusicState';

import styles from './AcademicCriteriaBar.module.css';

type AcademicCriteriaBarProps = {
  viewMode: AcademicViewMode;
  onViewModeChange: (mode: AcademicViewMode) => void;
  grouping: AcademicGrouping;
  onGroupingChange: (grouping: AcademicGrouping) => void;
  availableCountries: AcademicCountry[];
  selectedCountry: AcademicCountry | null;
  onCountryChange: (country: AcademicCountry | null) => void;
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

const GROUPING_OPTIONS: Array<{ label: string; value: AcademicGrouping }> = [
  { label: 'Country', value: 'country' },
  { label: 'Movement', value: 'movement' },
  { label: 'Movement → Country', value: 'movement-country' },
  { label: 'Country → Movement', value: 'country-movement' },
];

const AcademicCriteriaBar = ({
  viewMode,
  onViewModeChange,
  grouping,
  onGroupingChange,
  availableCountries,
  selectedCountry,
  onCountryChange,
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
            Search the academic catalog
          </label>
          <Input
            id="academic-search"
            type="search"
            allowClear
            prefix={<IconSearch className={styles.searchIcon} />}
            placeholder="Composer, work, genre, instrument, or connection…"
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
        {search.trim().length > 0 && (
          <Text variant="muted" paragraph>
            Search matches profiles, works and historical connections. The work count covers the
            listed composers, not just works that match the search.
          </Text>
        )}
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
              { label: 'Branches', value: 'graph' },
              { label: 'Timeline', value: 'timeline' },
              { label: 'Composers', value: 'composers' },
            ]}
          />
        </Flex>

        {viewMode !== 'graph' && (
          <Flex vertical gap={5}>
            <label htmlFor="academic-grouping" className={styles.controlLabel}>
              Group by
            </label>
            <Select<AcademicGrouping>
              id="academic-grouping"
              value={grouping}
              onChange={onGroupingChange}
              options={GROUPING_OPTIONS}
            />
          </Flex>
        )}

        <Flex vertical gap={5}>
          <label htmlFor="academic-country" className={styles.controlLabel}>
            Country
          </label>
          <Select<AcademicCountry | null>
            id="academic-country"
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            placeholder="All countries"
            value={selectedCountry}
            onChange={(value: AcademicCountry | null | undefined) => onCountryChange(value ?? null)}
            options={availableCountries.map((country) => ({
              label: country,
              value: country,
            }))}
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
