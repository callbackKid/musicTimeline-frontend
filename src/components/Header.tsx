import type { GroupByCriterion, LayoutOrientation } from '../timeline/types';

interface HeaderProps {
  visibleAlbumCount: number;
  totalAlbumCount: number;
  visibleArtistCount: number;
  totalArtistCount: number;
  yearStart: number;
  yearEnd: number;
  groupBy: GroupByCriterion;
  orientation: LayoutOrientation;
  onOrientationChange: (orientation: LayoutOrientation) => void;
}

export function Header({
  visibleAlbumCount,
  totalAlbumCount,
  visibleArtistCount,
  totalArtistCount,
  yearStart,
  yearEnd,
  groupBy,
  orientation,
  onOrientationChange,
}: HeaderProps) {
  const isFiltered =
    visibleAlbumCount !== totalAlbumCount ||
    visibleArtistCount !== totalArtistCount;

  return (
    <header className="masthead">
      <div className="masthead-inner">
        <div className="masthead-brand">
          <div className="masthead-eyebrow">
            <span className="eyebrow-jp" lang="ja">
              日本のジャズ年表
            </span>
            <span className="eyebrow-dot" aria-hidden="true" />
            <span>ARCHIVE {yearStart}–{yearEnd}</span>
          </div>
          <h1 className="masthead-title">Japanese Jazz Timeline</h1>
          <p className="masthead-subtitle">
            Explore postwar bebop, Three Blind Mice hard bop, spiritual modal
            sessions, and late-70s Tokyo fusion across every year.
          </p>
        </div>

        <div className="masthead-meta">
          <div className="stat-strip" aria-live="polite">
            <div className="stat-item">
              <span className="stat-value">
                {visibleAlbumCount}
                {isFiltered && (
                  <span className="stat-total">/{totalAlbumCount}</span>
                )}
              </span>
              <span className="stat-label">Albums</span>
            </div>
            <div className="stat-divider" aria-hidden="true" />
            <div className="stat-item">
              <span className="stat-value">
                {visibleArtistCount}
                {isFiltered && (
                  <span className="stat-total">/{totalArtistCount}</span>
                )}
              </span>
              <span className="stat-label">Artists</span>
            </div>
            <div className="stat-divider" aria-hidden="true" />
            <div className="stat-item">
              <span className="stat-value">{yearEnd - yearStart + 1}</span>
              <span className="stat-label">Years</span>
            </div>
          </div>

          {groupBy === 'chronological' && (
            <div
              className="orientation-toggle"
              role="group"
              aria-label="Timeline layout orientation"
            >
              <button
                type="button"
                className={
                  orientation === 'horizontal'
                    ? 'segmented-btn is-active'
                    : 'segmented-btn'
                }
                onClick={() => onOrientationChange('horizontal')}
                title="Horizontal year-by-year track"
              >
                Horizontal
              </button>
              <button
                type="button"
                className={
                  orientation === 'vertical'
                    ? 'segmented-btn is-active'
                    : 'segmented-btn'
                }
                onClick={() => onOrientationChange('vertical')}
                title="Vertical editorial list"
              >
                Vertical
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
