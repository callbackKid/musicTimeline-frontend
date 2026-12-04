import { useRef } from 'react';
import type { Genre, Instrument } from '../types';
import type {
  CardVisibleFields,
  LayoutOrientation,
  TimelineAlbumEntry,
} from '../timeline/types';
import { AlbumCard } from './AlbumCard';

interface ChronologicalTimelineProps {
  years: number[];
  entriesByYear: Map<number, TimelineAlbumEntry[]>;
  orientation: LayoutOrientation;
  cardFields: CardVisibleFields;
  selectedAlbumKey: string | null;
  focusedArtistId: string | null;
  relatedArtistIds: Set<string>;
  activeYear: number | null;
  yearRefs: React.MutableRefObject<Map<number, HTMLElement>>;
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onHoverArtist: (artistId: string | null) => void;
  onFilterGenre: (genre: Genre) => void;
  onFilterLabel: (label: string) => void;
  onFilterInstrument: (instrument: Instrument) => void;
}

export function ChronologicalTimeline({
  years,
  entriesByYear,
  orientation,
  cardFields,
  selectedAlbumKey,
  focusedArtistId,
  relatedArtistIds,
  activeYear,
  yearRefs,
  onSelectEntry,
  onHoverArtist,
  onFilterGenre,
  onFilterLabel,
  onFilterInstrument,
}: ChronologicalTimelineProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollTrack = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(420, el.clientWidth * 0.65),
      behavior: 'smooth',
    });
  };

  if (orientation === 'vertical') {
    const populatedYears = years.filter(
      (year) => (entriesByYear.get(year)?.length ?? 0) > 0,
    );

    return (
      <div className="vertical-timeline">
        {populatedYears.map((year, idx) => {
          const items = entriesByYear.get(year) ?? [];
          const prevYear = idx > 0 ? populatedYears[idx - 1] : null;
          const decadeChanged =
            prevYear === null ||
            Math.floor(year / 10) !== Math.floor(prevYear / 10);
          const decadeLabel = `${Math.floor(year / 10) * 10}s`;

          return (
            <section
              key={year}
              ref={(node) => {
                if (node) yearRefs.current.set(year, node);
                else yearRefs.current.delete(year);
              }}
              className={
                activeYear === year
                  ? 'vertical-year-row is-highlighted'
                  : 'vertical-year-row'
              }
            >
              <div className="vertical-year-marker">
                {decadeChanged && (
                  <span className="decade-pill">{decadeLabel}</span>
                )}
                <div className="vertical-year-badge">
                  <span className="year-number">{year}</span>
                  <span className="year-count">
                    {items.length} {items.length === 1 ? 'album' : 'albums'}
                  </span>
                </div>
              </div>

              <div className="vertical-year-grid">
                {items.map((entry) => (
                  <AlbumCard
                    key={entry.key}
                    entry={entry}
                    cardFields={cardFields}
                    isSelected={selectedAlbumKey === entry.key}
                    isArtistFocused={focusedArtistId === entry.artist.id}
                    isRelated={relatedArtistIds.has(entry.artist.id)}
                    onSelect={onSelectEntry}
                    onHoverArtist={onHoverArtist}
                    onFilterGenre={onFilterGenre}
                    onFilterLabel={onFilterLabel}
                    onFilterInstrument={onFilterInstrument}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  return (
    <div className="horizontal-timeline-shell">
      <div className="timeline-scroll-controls">
        <span className="timeline-hint">
          Scroll horizontally across years · Click any album for full artist
          liner notes · Click tags to filter
        </span>
        <div className="scroll-nav-btns">
          <button
            type="button"
            className="scroll-arrow-btn"
            onClick={() => scrollTrack(-1)}
            aria-label="Scroll earlier in timeline"
          >
            ← Earlier
          </button>
          <button
            type="button"
            className="scroll-arrow-btn"
            onClick={() => scrollTrack(1)}
            aria-label="Scroll later in timeline"
          >
            Later →
          </button>
        </div>
      </div>

      <div className="horizontal-timeline-scroller" ref={scrollerRef}>
        <div className="horizontal-timeline-track">
          {years.map((year, idx) => {
            const items = entriesByYear.get(year) ?? [];
            const isEmpty = items.length === 0;
            const prevYear = idx > 0 ? years[idx - 1] : null;
            const isDecadeStart =
              prevYear === null ||
              Math.floor(year / 10) !== Math.floor(prevYear / 10);
            const decadeLabel = `${Math.floor(year / 10) * 10}s`;

            return (
              <section
                key={year}
                ref={(node) => {
                  if (node) yearRefs.current.set(year, node);
                  else yearRefs.current.delete(year);
                }}
                className={[
                  'year-column',
                  isEmpty && 'is-empty-year',
                  isDecadeStart && 'is-decade-start',
                  activeYear === year && 'is-highlighted',
                ]
                  .filter(Boolean)
                  .join(' ')}
                aria-label={`${year} releases`}
              >
                <header className="year-column-header">
                  <div className="year-decade-slot">
                    {isDecadeStart && (
                      <span className="decade-tag">{decadeLabel}</span>
                    )}
                  </div>
                  <div className="year-rail-row">
                    <span className="year-node" aria-hidden="true" />
                    <h2 className="year-heading">{year}</h2>
                    {!isEmpty && (
                      <span className="year-pill-count">{items.length}</span>
                    )}
                  </div>
                </header>

                <div className="year-column-cards">
                  {isEmpty ? (
                    <div className="empty-year-tick" aria-hidden="true">
                      <span className="empty-year-line" />
                    </div>
                  ) : (
                    items.map((entry) => (
                      <AlbumCard
                        key={entry.key}
                        entry={entry}
                        cardFields={cardFields}
                        isSelected={selectedAlbumKey === entry.key}
                        isArtistFocused={focusedArtistId === entry.artist.id}
                        isRelated={relatedArtistIds.has(entry.artist.id)}
                        onSelect={onSelectEntry}
                        onHoverArtist={onHoverArtist}
                        onFilterGenre={onFilterGenre}
                        onFilterLabel={onFilterLabel}
                        onFilterInstrument={onFilterInstrument}
                      />
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
