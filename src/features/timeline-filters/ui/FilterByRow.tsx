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
    <div className={`${styles.row} ${styles.rowTabs}`}>
      <div className={styles.criterionTabs} role="tablist" aria-label="Choose filter criterion">
        <span className={styles.criterionTabsCaption}>Filter by</span>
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
              <span>{tab.label}</span>
              {tab.selectedCount > 0 && (
                <span className={styles.tabCount}>{tab.selectedCount}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className={styles.eraPresets} role="group" aria-label="Era presets">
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
      </div>
    </div>
  );
};

export default FilterByRow;
