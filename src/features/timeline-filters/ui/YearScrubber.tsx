import { ALL_YEARS, MAX_YEAR, MIN_YEAR } from '@/entities/music';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import styles from './YearScrubber.module.css';

type YearScrubberProps = {
  yearCounts: Map<number, number>;
  yearStart: number;
  yearEnd: number;
  activeYear: number | null;
  disableEmptyYears: boolean;
  onJumpToYear: (year: number) => void;
};

const MIN_POPULATED_BAR_HEIGHT = 18;
const EMPTY_BAR_HEIGHT = 8;

const YearScrubber = ({
  yearCounts,
  yearStart,
  yearEnd,
  activeYear,
  disableEmptyYears,
  onJumpToYear,
}: YearScrubberProps) => {
  const maxCount = Math.max(1, ...Array.from(yearCounts.values()));

  return (
    <nav className={styles.scrubber} aria-label="Jump to year on timeline">
      <div className={styles.inner}>
        <Text variant="label" className={styles.caption}>
          Jump to year
        </Text>
        <div className={styles.bars}>
          {ALL_YEARS.map((year) => {
            const count = yearCounts.get(year) ?? 0;
            const inRange = year >= yearStart && year <= yearEnd;
            const heightPercent =
              count > 0
                ? Math.max(MIN_POPULATED_BAR_HEIGHT, Math.round((count / maxCount) * 100))
                : EMPTY_BAR_HEIGHT;
            const isLandmark = year === MIN_YEAR || year % 5 === 0 || year === MAX_YEAR;
            const canJump = inRange && (!disableEmptyYears || count > 0);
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
                disabled={!canJump}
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
                  className={joinClasses(styles.year, isLandmark && styles.landmark)}
                >
                  {isLandmark ? year : `'${String(year).slice(2)}`}
                </Text>
              </AppButton>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default YearScrubber;
