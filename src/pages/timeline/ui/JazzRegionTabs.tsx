import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import styles from './JazzRegionTabs.module.css';

export type JazzRegion = 'japan' | 'america' | 'world';

type JazzRegionTabsProps = {
  region: JazzRegion;
  onRegionChange: (region: JazzRegion) => void;
};

const REGION_ITEMS: ReadonlyArray<{ id: JazzRegion; label: string; period: string }> = [
  { id: 'japan', label: 'Japan', period: '1955–2018' },
  { id: 'america', label: 'America', period: '1895–2026' },
  { id: 'world', label: 'World', period: 'By country' },
];

const JazzRegionTabs = ({ region, onRegionChange }: JazzRegionTabsProps) => (
  <div className={styles.regionTabs} role="tablist" aria-label="Jazz archive region">
    {REGION_ITEMS.map((item) => {
      const isSelected = region === item.id;
      return (
        <AppButton
          key={item.id}
          variant="tab"
          role="tab"
          aria-selected={isSelected}
          className={joinClasses(styles.regionBtn, isSelected && styles.regionBtnActive)}
          onClick={() => {
            onRegionChange(item.id);
          }}
        >
          <Text variant="inherit" className={styles.regionLabel}>
            {item.label}
          </Text>
          <Text variant="mono" className={styles.regionPeriod}>
            {item.period}
          </Text>
        </AppButton>
      );
    })}
  </div>
);

export default JazzRegionTabs;
