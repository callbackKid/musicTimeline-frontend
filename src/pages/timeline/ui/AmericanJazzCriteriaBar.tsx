import { Input } from 'antd';

import type { AmericanJazzStyle, AmericanJazzStyleId } from '@/entities/american-jazz-styles';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import styles from './AmericanJazzCriteriaBar.module.css';

type AmericanJazzCriteriaBarProps = {
  jazzStyles: readonly AmericanJazzStyle[];
  selectedStyleId: AmericanJazzStyleId | null;
  onSelectStyle: (styleId: AmericanJazzStyleId | null) => void;
  search: string;
  onSearchChange: (search: string) => void;
  filteredMusiciansCount: number;
  filteredRecordingsCount: number;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
};

const AmericanJazzCriteriaBar = ({
  jazzStyles,
  selectedStyleId,
  onSelectStyle,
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
      <Input
        allowClear
        size="small"
        value={search}
        prefix={<IconSearch />}
        placeholder="Musician, recording, label, year…"
        aria-label="Search American jazz musicians and recordings"
        onChange={(event) => {
          onSearchChange(event.target.value);
        }}
      />
    </div>

    <div className={styles.section}>
      <Text variant="label" className={styles.sectionLabel}>
        Style
      </Text>
      <div className={styles.pills} role="group" aria-label="Filter by American jazz style">
        <AppButton
          variant="pill"
          className={joinClasses(selectedStyleId === null && styles.pillActive)}
          aria-pressed={selectedStyleId === null}
          onClick={() => {
            onSelectStyle(null);
          }}
        >
          All styles
        </AppButton>
        {jazzStyles.map((style) => {
          const isSelected = selectedStyleId === style.id;
          return (
            <AppButton
              key={style.id}
              variant="pill"
              className={joinClasses(isSelected && styles.pillActive)}
              aria-pressed={isSelected}
              onClick={() => {
                onSelectStyle(isSelected ? null : style.id);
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
