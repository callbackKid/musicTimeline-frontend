import { Flex } from 'antd';

import { ALL_YEARS, MAX_YEAR, MIN_YEAR } from '@/entities/music';
import { AppButton, Text } from '@/shared/ui';

import styles from './YearScrubber.module.css';

type YearScrubberProps = {
  yearCounts: Map<number, number>;
  yearStart: number;
  yearEnd: number;
  activeYear: number | null;
  onJumpToYear: (year: number) => void;
};

const MIN_POPULATED_BAR_HEIGHT = 18;
const EMPTY_BAR_HEIGHT = 8;

const YearScrubber = ({
  yearCounts,
  yearStart,
  yearEnd,
  activeYear,
  onJumpToYear,
}: YearScrubberProps) => {
  const maxCount = Math.max(1, ...Array.from(yearCounts.values()));

  return (
    <nav className={styles.scrubber} aria-label="Jump to year on timeline">
      <Flex align="center" gap={16} className={styles.inner}>
        <Text variant="label" className={styles.caption}>
          Jump to year
        </Text>
        <Flex align="flex-end" className={styles.bars}>
          {ALL_YEARS.map((year) => {
            const count = yearCounts.get(year) ?? 0;
            const inRange = year >= yearStart && year <= yearEnd;
            const heightPercent =
              count > 0
                ? Math.max(MIN_POPULATED_BAR_HEIGHT, Math.round((count / maxCount) * 100))
                : EMPTY_BAR_HEIGHT;
            const isLandmark = year === MIN_YEAR || year % 5 === 0 || year === MAX_YEAR;
            const isActive = activeYear === year;
            const label = `${year}: ${count} ${count === 1 ? 'album' : 'albums'}`;

            const columnClasses = [
              styles.col,
              !inRange ? styles.outOfRange : '',
              count === 0 && inRange ? styles.empty : '',
              isActive ? styles.active : '',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <AppButton
                key={year}
                variant="unstyled"
                disabled={!inRange}
                className={columnClasses}
                onClick={() => onJumpToYear(year)}
                data-tooltip={inRange ? label : `${year} (outside selected range)`}
                aria-label={`Jump to ${label}`}
              >
                <span className={styles.track}>
                  <span className={styles.bar} style={{ height: `${heightPercent}%` }} />
                </span>
                <Text
                  variant="mono"
                  className={isLandmark ? `${styles.year} ${styles.landmark}` : styles.year}
                >
                  {isLandmark ? year : `'${String(year).slice(2)}`}
                </Text>
              </AppButton>
            );
          })}
        </Flex>
      </Flex>
    </nav>
  );
};

export default YearScrubber;
