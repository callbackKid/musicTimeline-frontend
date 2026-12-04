import { ALL_YEARS } from '../timeline/constants';

interface YearScrubberProps {
  yearCounts: Map<number, number>;
  yearStart: number;
  yearEnd: number;
  activeYear: number | null;
  onJumpToYear: (year: number) => void;
}

export function YearScrubber({
  yearCounts,
  yearStart,
  yearEnd,
  activeYear,
  onJumpToYear,
}: YearScrubberProps) {
  const maxCount = Math.max(1, ...Array.from(yearCounts.values()));

  return (
    <nav className="year-scrubber" aria-label="Jump to year on timeline">
      <div className="year-scrubber-inner">
        <span className="scrubber-caption">Jump to year</span>
        <div className="scrubber-bars">
          {ALL_YEARS.map((year) => {
            const count = yearCounts.get(year) ?? 0;
            const inRange = year >= yearStart && year <= yearEnd;
            const heightPct =
              count > 0 ? Math.max(18, Math.round((count / maxCount) * 100)) : 8;
            const isDecadeMark = year === 1955 || year % 5 === 0 || year === 1981;
            const isActive = activeYear === year;

            return (
              <button
                key={year}
                type="button"
                disabled={!inRange}
                className={[
                  'scrubber-col',
                  !inRange && 'is-out-of-range',
                  count === 0 && inRange && 'is-empty',
                  isActive && 'is-active',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => onJumpToYear(year)}
                title={`${year}: ${count} ${count === 1 ? 'album' : 'albums'}`}
                aria-label={`Jump to ${year}, ${count} ${count === 1 ? 'album' : 'albums'}`}
              >
                <span className="scrubber-track">
                  <span
                    className="scrubber-bar"
                    style={{ height: `${heightPct}%` }}
                  />
                </span>
                <span
                  className={
                    isDecadeMark
                      ? 'scrubber-year is-landmark'
                      : 'scrubber-year'
                  }
                >
                  {isDecadeMark ? year : `'${String(year).slice(2)}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
