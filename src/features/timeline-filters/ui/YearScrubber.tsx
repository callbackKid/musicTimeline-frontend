/* Interactive 1955–1981 release density bar for jumping directly to any year. */

import { ALL_YEARS } from '@/entities/music';

import styles from './YearScrubber.module.css';

interface YearScrubberProps {
  yearCounts: Map<number, number>;
  yearStart: number;
  yearEnd: number;
  activeYear: number | null;
  onJumpToYear: (year: number) => void;
}

const MIN_POPULATED_BAR_HEIGHT = 18;
const EMPTY_BAR_HEIGHT = 8;

// Renders a proportional release-count sparkline across every archive year.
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
      <div className={styles.inner}>
        <span className={styles.caption}>Jump to year</span>
        <div className={styles.bars}>
          {ALL_YEARS.map((year) => {
            const count = yearCounts.get(year) ?? 0;
            const inRange = year >= yearStart && year <= yearEnd;
            const heightPct =
              count > 0
                ? Math.max(MIN_POPULATED_BAR_HEIGHT, Math.round((count / maxCount) * 100))
                : EMPTY_BAR_HEIGHT;
            const isLandmark = year === 1955 || year % 5 === 0 || year === 1981;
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
              <button
                key={year}
                type="button"
                disabled={!inRange}
                className={columnClasses}
                onClick={() => onJumpToYear(year)}
                data-tooltip={inRange ? label : `${year} (outside selected range)`}
                aria-label={`Jump to ${label}`}
              >
                <span className={styles.track}>
                  <span className={styles.bar} style={{ height: `${heightPct}%` }} />
                </span>
                <span className={isLandmark ? `${styles.year} ${styles.landmark}` : styles.year}>
                  {isLandmark ? year : `'${String(year).slice(2)}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default YearScrubber;
