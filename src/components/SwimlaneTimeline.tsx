import { useRef } from 'react';
import type { Genre, Instrument } from '../types';
import { GENRE_META } from '../timeline/constants';
import type {
  CardVisibleFields,
  GroupByCriterion,
  SwimlaneRow,
  TimelineAlbumEntry,
} from '../timeline/types';
import { AlbumCard } from './AlbumCard';

interface SwimlaneTimelineProps {
  criterion: Exclude<GroupByCriterion, 'chronological'>;
  years: number[];
  lanes: SwimlaneRow[];
  cardFields: CardVisibleFields;
  selectedAlbumKey: string | null;
  focusedArtistId: string | null;
  relatedArtistIds: Set<string>;
  activeYear: number | null;
  yearRefs: React.MutableRefObject<Map<number, HTMLElement>>;
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onSelectArtist: (artistId: string) => void;
  onHoverArtist: (artistId: string | null) => void;
  onFilterGenre: (genre: Genre) => void;
  onFilterLabel: (label: string) => void;
  onFilterInstrument: (instrument: Instrument) => void;
}

const LANE_LABEL_WIDTH = 216;
const YEAR_CELL_WIDTH = 176;

export function SwimlaneTimeline({
  criterion,
  years,
  lanes,
  cardFields,
  selectedAlbumKey,
  focusedArtistId,
  relatedArtistIds,
  activeYear,
  yearRefs,
  onSelectEntry,
  onSelectArtist,
  onHoverArtist,
  onFilterGenre,
  onFilterLabel,
  onFilterInstrument,
}: SwimlaneTimelineProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollMatrix = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction * Math.max(400, el.clientWidth * 0.6),
      behavior: 'smooth',
    });
  };

  const handleLaneHeaderClick = (lane: SwimlaneRow) => {
    if (criterion === 'artist' && lane.artist) {
      onSelectArtist(lane.artist.id);
    } else if (criterion === 'genre') {
      onFilterGenre(lane.id as Genre);
    } else if (criterion === 'instrument') {
      onFilterInstrument(lane.id as Instrument);
    } else if (criterion === 'label') {
      onFilterLabel(lane.id);
    }
  };

  const gridTemplateColumns = `${LANE_LABEL_WIDTH}px repeat(${years.length}, ${YEAR_CELL_WIDTH}px)`;

  return (
    <div className="swimlane-shell">
      <div className="timeline-scroll-controls">
        <span className="timeline-hint">
          Showing {lanes.length}{' '}
          {lanes.length === 1 ? criterion : `${criterion}s`} across{' '}
          {years[0]}–{years[years.length - 1]} · Click any lane heading to focus
        </span>
        <div className="scroll-nav-btns">
          <button
            type="button"
            className="scroll-arrow-btn"
            onClick={() => scrollMatrix(-1)}
          >
            ← Earlier
          </button>
          <button
            type="button"
            className="scroll-arrow-btn"
            onClick={() => scrollMatrix(1)}
          >
            Later →
          </button>
        </div>
      </div>

      <div className="swimlane-scroller" ref={scrollerRef}>
        <div
          className="swimlane-grid"
          style={{
            minWidth: `${LANE_LABEL_WIDTH + years.length * YEAR_CELL_WIDTH}px`,
          }}
        >
          {/* Sticky Year Axis Header */}
          <div
            className="swimlane-header-row"
            style={{ gridTemplateColumns }}
          >
            <div className="swimlane-corner">
              <span>{criterion.toUpperCase()}</span>
              <span className="corner-arrow" aria-hidden="true">
                YEAR →
              </span>
            </div>
            {years.map((year) => {
              const isDecade = year % 10 === 0 || year === 1955;
              return (
                <div
                  key={year}
                  ref={(node) => {
                    if (node) yearRefs.current.set(year, node);
                    else yearRefs.current.delete(year);
                  }}
                  className={[
                    'swimlane-year-head',
                    isDecade && 'is-decade',
                    activeYear === year && 'is-highlighted',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span>{year}</span>
                </div>
              );
            })}
          </div>

          {/* Swimlane Rows */}
          {lanes.map((lane) => {
            const firstIdx =
              lane.firstYear !== null ? years.indexOf(lane.firstYear) : -1;
            const lastIdx =
              lane.lastYear !== null ? years.indexOf(lane.lastYear) : -1;
            const spanStartPx =
              firstIdx >= 0
                ? LANE_LABEL_WIDTH + firstIdx * YEAR_CELL_WIDTH + YEAR_CELL_WIDTH / 2
                : 0;
            const spanWidthPx =
              firstIdx >= 0 && lastIdx > firstIdx
                ? (lastIdx - firstIdx) * YEAR_CELL_WIDTH
                : 0;

            const isLaneRelated =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              relatedArtistIds.has(lane.artist.id);
            const isLaneFocused =
              criterion === 'artist' &&
              lane.artist !== undefined &&
              focusedArtistId === lane.artist.id;

            const accentColor =
              lane.accentColor ??
              (criterion === 'genre'
                ? GENRE_META[lane.id as Genre]?.color
                : '#24496E');

            return (
              <div
                key={lane.id}
                className={[
                  'swimlane-row',
                  isLaneFocused && 'is-lane-focused',
                  isLaneRelated && 'is-lane-related',
                ]
                  .filter(Boolean)
                  .join(' ')}
                style={{ gridTemplateColumns }}
                onMouseEnter={() => {
                  if (criterion === 'artist' && lane.artist) {
                    onHoverArtist(lane.artist.id);
                  }
                }}
                onMouseLeave={() => {
                  if (criterion === 'artist') onHoverArtist(null);
                }}
              >
                {spanWidthPx > 0 && (
                  <div
                    className="lane-span-line"
                    style={{
                      left: `${spanStartPx}px`,
                      width: `${spanWidthPx}px`,
                      backgroundColor: accentColor,
                    }}
                    aria-hidden="true"
                  />
                )}

                <button
                  type="button"
                  className="swimlane-label-cell"
                  onClick={() => handleLaneHeaderClick(lane)}
                  title={
                    criterion === 'artist'
                      ? `Open profile for ${lane.label}`
                      : `Filter timeline to ${lane.label}`
                  }
                >
                  <span
                    className="lane-accent-bar"
                    style={{ backgroundColor: accentColor }}
                    aria-hidden="true"
                  />
                  <div className="lane-label-content">
                    <span className="lane-title">{lane.label}</span>
                    {lane.subtitle && (
                      <span className="lane-subtitle">{lane.subtitle}</span>
                    )}
                    {lane.firstYear !== null && lane.lastYear !== null && (
                      <span className="lane-span-years">
                        {lane.firstYear === lane.lastYear
                          ? lane.firstYear
                          : `${lane.firstYear}–${lane.lastYear}`}
                      </span>
                    )}
                  </div>
                </button>

                {years.map((year) => {
                  const items = lane.entriesByYear.get(year) ?? [];
                  return (
                    <div
                      key={year}
                      className={[
                        'swimlane-cell',
                        year % 5 === 0 && 'is-fifth-year',
                        activeYear === year && 'is-highlighted',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {items.map((entry) => (
                        <AlbumCard
                          key={entry.key}
                          entry={entry}
                          cardFields={{
                            ...cardFields,
                            artist:
                              criterion === 'artist'
                                ? false
                                : cardFields.artist,
                            label:
                              criterion === 'label' ? false : cardFields.label,
                          }}
                          compact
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
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
