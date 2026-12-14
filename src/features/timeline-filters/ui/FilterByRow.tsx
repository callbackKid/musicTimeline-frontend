import { Flex } from 'antd';
import type { KeyboardEvent } from 'react';

import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import { ERA_PRESETS } from '../model/constants';
import type { FilterState } from '../model/types';
import type { FilterTab } from './FilterValuePills';

import styles from './CriteriaBar.module.css';

type FilterByRowProps = {
  activeTab: FilterTab;
  onActiveTabChange: (tab: FilterTab) => void;
  filters: FilterState;
  onEraSelect: (yearStart: number, yearEnd: number) => void;
};

const FilterByRow = ({ activeTab, onActiveTabChange, filters, onEraSelect }: FilterByRowProps) => {
  const filterTabs: { id: FilterTab; label: string; selectedCount: number }[] = [
    { id: 'genre', label: 'Genre', selectedCount: filters.genres.length },
    { id: 'instrument', label: 'Instrument', selectedCount: filters.instruments.length },
    { id: 'label', label: 'Label', selectedCount: filters.labels.length },
    { id: 'artist', label: 'Artist', selectedCount: filters.artistIds.length },
    { id: 'movement', label: 'Scene / Movement', selectedCount: filters.movements.length },
  ];

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = filterTabs.findIndex((tab) => tab.id === activeTab);
    let nextIndex: number;
    switch (event.key) {
      case 'ArrowLeft':
        nextIndex = (currentIndex + filterTabs.length - 1) % filterTabs.length;
        break;
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % filterTabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = filterTabs.length - 1;
        break;
      default:
        return;
    }
    const nextTab = filterTabs[nextIndex];
    if (nextTab !== undefined) {
      event.preventDefault();
      onActiveTabChange(nextTab.id);
      document.getElementById(`jazz-filter-tab-${nextTab.id}`)?.focus();
    }
  };

  return (
    <Flex vertical gap={12} className={styles.rowTabs}>
      <Flex vertical gap={6}>
        <Text variant="label" className={styles.criterionTabsCaption}>
          Era presets
        </Text>
        <Flex align="center" gap={6} wrap="wrap" role="group" aria-label="Era presets">
          {ERA_PRESETS.map((preset) => {
            const isActive = filters.yearStart === preset.start && filters.yearEnd === preset.end;
            return (
              <AppButton
                key={preset.id}
                variant="pill"
                aria-pressed={isActive}
                className={joinClasses(styles.eraChip, isActive && styles.eraChipActive)}
                onClick={() => onEraSelect(preset.start, preset.end)}
              >
                {preset.label}
              </AppButton>
            );
          })}
        </Flex>
      </Flex>

      <Flex vertical gap={6} className={styles.sectionBlock}>
        <Text variant="label" className={styles.criterionTabsCaption}>
          Filter by
        </Text>
        <Flex
          align="center"
          gap={4}
          wrap="wrap"
          role="tablist"
          aria-label="Choose filter criterion"
          onKeyDown={handleKeyDown}
        >
          {filterTabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <AppButton
                key={tab.id}
                variant="tab"
                id={`jazz-filter-tab-${tab.id}`}
                role="tab"
                tabIndex={isSelected ? 0 : -1}
                aria-controls="jazz-filter-panel"
                aria-selected={isSelected}
                className={joinClasses(
                  styles.criterionTab,
                  isSelected && styles.criterionTabActive
                )}
                onClick={() => onActiveTabChange(tab.id)}
              >
                <Text variant="inherit">{tab.label}</Text>
                {tab.selectedCount > 0 && (
                  <Text variant="mono" className={styles.tabCount}>
                    {tab.selectedCount}
                  </Text>
                )}
              </AppButton>
            );
          })}
        </Flex>
      </Flex>
    </Flex>
  );
};

export default FilterByRow;
