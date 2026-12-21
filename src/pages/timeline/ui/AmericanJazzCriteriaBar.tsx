import type { AmericanJazzStyle, AmericanJazzStyleId } from '@/entities/american-jazz-styles';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import styles from './AmericanJazzCriteriaBar.module.css';

type AmericanJazzCriteriaBarProps = {
  jazzStyles: readonly AmericanJazzStyle[];
  selectedStyleIds: readonly AmericanJazzStyleId[];
  onToggleStyle: (styleId: AmericanJazzStyleId) => void;
  onClearStyles: () => void;
  search: string;
  onSearchChange: (search: string) => void;
  filteredMusiciansCount: number;
  filteredRecordingsCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
};

const AmericanJazzCriteriaBar = ({
  jazzStyles,
  selectedStyleIds,
  onToggleStyle,
  onClearStyles,
  search,
  onSearchChange,
  filteredMusiciansCount,
  filteredRecordingsCount,
  hasActiveFilters,
  onResetFilters,
}: AmericanJazzCriteriaBarProps) => (
  <div className={styles.bar}>
    <div className={styles.section}>
      <Text variant="label" className={styles.sectionLabel}>
        Search
      </Text>
      <div className={styles.search}>
        <IconSearch />
        <input
          type="search"
          value={search}
          placeholder="Musician, recording, label, year…"
          aria-label="Search American jazz musicians and recordings"
          onChange={(event) => {
            onSearchChange(event.target.value);
          }}
        />
      </div>
    </div>

    <div className={styles.section}>
      <Text variant="label" className={styles.sectionLabel}>
        {selectedStyleIds.length > 0 ? `Styles (${selectedStyleIds.length})` : 'Styles'}
      </Text>
      <div className={styles.pills} role="group" aria-label="Filter by American jazz styles">
        <AppButton
          variant="pill"
          className={joinClasses(
            styles.pillBtn,
            selectedStyleIds.length === 0 && styles.pillActive
          )}
          aria-pressed={selectedStyleIds.length === 0}
          onClick={onClearStyles}
        >
          All styles
        </AppButton>
        {jazzStyles.map((style) => {
          const isSelected = selectedStyleIds.includes(style.id);
          return (
            <AppButton
              key={style.id}
              variant="pill"
              className={joinClasses(styles.pillBtn, isSelected && styles.pillActive)}
              aria-pressed={isSelected}
              onClick={() => {
                onToggleStyle(style.id);
              }}
            >
              {style.name}
            </AppButton>
          );
        })}
      </div>
    </div>

    <div className={styles.summaryRow}>
      <Text variant="mono" className={styles.summaryText} role="status">
        {filteredMusiciansCount} musicians · {filteredRecordingsCount} recordings
      </Text>
      {hasActiveFilters && (
        <AppButton size="small" onClick={onResetFilters}>
          Reset
        </AppButton>
      )}
    </div>
  </div>
);

export default AmericanJazzCriteriaBar;
