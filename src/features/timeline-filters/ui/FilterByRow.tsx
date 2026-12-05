import { Flex, Typography } from 'antd';

import { ERA_PRESETS } from '../model/constants';
import type { FilterState } from '../model/types';
import type { FilterTab } from './FilterValuePills';

import styles from './CriteriaBar.module.css';

interface FilterByRowProps {
  activeTab: FilterTab;
  onActiveTabChange: (tab: FilterTab) => void;
  filters: FilterState;
  onEraSelect: (yearStart: number, yearEnd: number) => void;
}

const FilterByRow = ({ activeTab, onActiveTabChange, filters, onEraSelect }: FilterByRowProps) => {
  const filterTabs: { id: FilterTab; label: string; selectedCount: number }[] = [
    { id: 'genre', label: 'Genre', selectedCount: filters.genres.length },
    { id: 'instrument', label: 'Instrument', selectedCount: filters.instruments.length },
    { id: 'label', label: 'Label', selectedCount: filters.labels.length },
    { id: 'artist', label: 'Artist', selectedCount: filters.artistIds.length },
    { id: 'movement', label: 'Scene / Movement', selectedCount: filters.movements.length },
  ];

  return (
    <Flex align="center" justify="space-between" gap={16} wrap="wrap" className={styles.rowTabs}>
      <Flex align="center" gap={6} wrap="wrap">
        <Typography.Text className={styles.criterionTabsCaption}>Filter by</Typography.Text>
        <Flex
          align="center"
          gap={6}
          wrap="wrap"
          role="tablist"
          aria-label="Choose filter criterion"
        >
          {filterTabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={
                  isSelected
                    ? `${styles.criterionTab} ${styles.criterionTabActive}`
                    : styles.criterionTab
                }
                onClick={() => onActiveTabChange(tab.id)}
              >
                <Typography.Text className={styles.inheritText}>{tab.label}</Typography.Text>
                {tab.selectedCount > 0 && (
                  <Typography.Text className={styles.tabCount}>{tab.selectedCount}</Typography.Text>
                )}
              </button>
            );
          })}
        </Flex>
      </Flex>

      <Flex align="center" gap={6} wrap="wrap" role="group" aria-label="Era presets">
        {ERA_PRESETS.map((preset) => {
          const isActive = filters.yearStart === preset.start && filters.yearEnd === preset.end;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isActive}
              className={isActive ? `${styles.eraChip} ${styles.eraChipActive}` : styles.eraChip}
              onClick={() => onEraSelect(preset.start, preset.end)}
            >
              {preset.label}
            </button>
          );
        })}
      </Flex>
    </Flex>
  );
};

export default FilterByRow;
