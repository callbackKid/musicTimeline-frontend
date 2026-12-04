import { useCallback, useMemo, useRef, useState } from 'react';
import { japaneseJazzArtists } from './japanese-jazz-artists';
import type { Genre, Instrument } from './types';
import {
  DEFAULT_CARD_FIELDS,
  DEFAULT_FILTERS,
  MAX_YEAR,
  MIN_YEAR,
} from './timeline/constants';
import {
  buildAlbumEntries,
  buildSwimlanes,
  filterAlbumEntries,
  getAllLabels,
  getAllMovements,
  getArtistMap,
  getRelatedArtistSet,
  getVisibleYears,
  groupEntriesByYear,
} from './timeline/data';
import type {
  CardVisibleFields,
  FilterState,
  GroupByCriterion,
  LayoutOrientation,
  SelectionState,
  TimelineAlbumEntry,
} from './timeline/types';
import { Header } from './components/Header';
import { CriteriaBar } from './components/CriteriaBar';
import { YearScrubber } from './components/YearScrubber';
import { ChronologicalTimeline } from './components/ChronologicalTimeline';
import { SwimlaneTimeline } from './components/SwimlaneTimeline';
import { DetailDrawer } from './components/DetailDrawer';

function App() {
  const [groupBy, setGroupBy] = useState<GroupByCriterion>('chronological');
  const [orientation, setOrientation] =
    useState<LayoutOrientation>('horizontal');
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [cardFields, setCardFields] =
    useState<CardVisibleFields>(DEFAULT_CARD_FIELDS);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [hoveredArtistId, setHoveredArtistId] = useState<string | null>(null);
  const [activeYear, setActiveYear] = useState<number | null>(null);

  const yearRefs = useRef<Map<number, HTMLElement>>(new Map());
  const highlightTimeoutRef = useRef<number | null>(null);

  const allEntries = useMemo(
    () => buildAlbumEntries(japaneseJazzArtists),
    [],
  );
  const artistsById = useMemo(() => getArtistMap(japaneseJazzArtists), []);
  const allLabels = useMemo(() => getAllLabels(allEntries), [allEntries]);
  const allMovements = useMemo(() => getAllMovements(allEntries), [allEntries]);

  const filteredEntries = useMemo(
    () => filterAlbumEntries(allEntries, filters),
    [allEntries, filters],
  );

  const visibleYears = useMemo(
    () => getVisibleYears(filters.yearStart, filters.yearEnd),
    [filters.yearStart, filters.yearEnd],
  );

  const entriesByYear = useMemo(
    () => groupEntriesByYear(filteredEntries),
    [filteredEntries],
  );

  const yearCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const [year, items] of entriesByYear.entries()) {
      counts.set(year, items.length);
    }
    return counts;
  }, [entriesByYear]);

  const swimlanes = useMemo(() => {
    if (groupBy === 'chronological') return [];
    return buildSwimlanes(filteredEntries, groupBy, filters);
  }, [filteredEntries, groupBy, filters]);

  const visibleArtistCount = useMemo(
    () => new Set(filteredEntries.map((entry) => entry.artist.id)).size,
    [filteredEntries],
  );

  const focusedArtistId = hoveredArtistId ?? selection?.artistId ?? null;
  const relatedArtistIds = useMemo(
    () => getRelatedArtistSet(artistsById, focusedArtistId),
    [artistsById, focusedArtistId],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const handleJumpToYear = useCallback((year: number) => {
    const target = yearRefs.current.get(year);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
    setActiveYear(year);
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = window.setTimeout(() => {
      setActiveYear(null);
    }, 1800);
  }, []);

  const handleSelectEntry = useCallback((entry: TimelineAlbumEntry) => {
    setSelection({ artistId: entry.artist.id, albumKey: entry.key });
  }, []);

  const handleSelectArtist = useCallback(
    (artistId: string) => {
      const firstAlbum = allEntries.find((e) => e.artist.id === artistId);
      setSelection({ artistId, albumKey: firstAlbum?.key });
    },
    [allEntries],
  );

  const applySingleFilter = useCallback(
    (patch: Partial<FilterState>) => {
      setFilters({
        ...DEFAULT_FILTERS,
        yearStart: MIN_YEAR,
        yearEnd: MAX_YEAR,
        ...patch,
      });
      setSelection(null);
    },
    [],
  );

  const handleQuickFilterGenre = useCallback((genre: Genre) => {
    setFilters((prev) => ({
      ...prev,
      genres:
        prev.genres.length === 1 && prev.genres[0] === genre ? [] : [genre],
    }));
  }, []);

  const handleQuickFilterLabel = useCallback((label: string) => {
    setFilters((prev) => ({
      ...prev,
      labels:
        prev.labels.length === 1 && prev.labels[0] === label ? [] : [label],
    }));
  }, []);

  const handleQuickFilterInstrument = useCallback((instrument: Instrument) => {
    setFilters((prev) => ({
      ...prev,
      instruments:
        prev.instruments.length === 1 && prev.instruments[0] === instrument
          ? []
          : [instrument],
    }));
  }, []);

  return (
    <div className="app-shell">
      <Header
        visibleAlbumCount={filteredEntries.length}
        totalAlbumCount={allEntries.length}
        visibleArtistCount={visibleArtistCount}
        totalArtistCount={japaneseJazzArtists.length}
        yearStart={filters.yearStart}
        yearEnd={filters.yearEnd}
        groupBy={groupBy}
        orientation={orientation}
        onOrientationChange={setOrientation}
      />

      <CriteriaBar
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        filters={filters}
        onFiltersChange={setFilters}
        onResetFilters={handleResetFilters}
        cardFields={cardFields}
        onCardFieldsChange={setCardFields}
        allArtists={japaneseJazzArtists}
        allLabels={allLabels}
        allMovements={allMovements}
        allEntries={allEntries}
      />

      <YearScrubber
        yearCounts={yearCounts}
        yearStart={filters.yearStart}
        yearEnd={filters.yearEnd}
        activeYear={activeYear}
        onJumpToYear={handleJumpToYear}
      />

      <main className="timeline-stage">
        {filteredEntries.length === 0 ? (
          <div className="empty-state">
            <p className="empty-kicker">NO MATCHING RELEASES</p>
            <h2 className="empty-title">
              No albums match this combination of criteria
            </h2>
            <p className="empty-copy">
              Try widening the year range or removing one of the active genre,
              instrument, label, or artist filters.
            </p>
            <button
              type="button"
              className="empty-reset-btn"
              onClick={handleResetFilters}
            >
              Reset all criteria
            </button>
          </div>
        ) : groupBy === 'chronological' ? (
          <ChronologicalTimeline
            years={visibleYears}
            entriesByYear={entriesByYear}
            orientation={orientation}
            cardFields={cardFields}
            selectedAlbumKey={selection?.albumKey ?? null}
            focusedArtistId={focusedArtistId}
            relatedArtistIds={relatedArtistIds}
            activeYear={activeYear}
            yearRefs={yearRefs}
            onSelectEntry={handleSelectEntry}
            onHoverArtist={setHoveredArtistId}
            onFilterGenre={handleQuickFilterGenre}
            onFilterLabel={handleQuickFilterLabel}
            onFilterInstrument={handleQuickFilterInstrument}
          />
        ) : (
          <SwimlaneTimeline
            criterion={groupBy}
            years={visibleYears}
            lanes={swimlanes}
            cardFields={cardFields}
            selectedAlbumKey={selection?.albumKey ?? null}
            focusedArtistId={focusedArtistId}
            relatedArtistIds={relatedArtistIds}
            activeYear={activeYear}
            yearRefs={yearRefs}
            onSelectEntry={handleSelectEntry}
            onSelectArtist={handleSelectArtist}
            onHoverArtist={setHoveredArtistId}
            onFilterGenre={handleQuickFilterGenre}
            onFilterLabel={handleQuickFilterLabel}
            onFilterInstrument={handleQuickFilterInstrument}
          />
        )}
      </main>

      <DetailDrawer
        selection={selection}
        artistsById={artistsById}
        allEntries={allEntries}
        onClose={() => setSelection(null)}
        onSelect={setSelection}
        onFilterByArtist={(artistId) =>
          applySingleFilter({ artistIds: [artistId] })
        }
        onFilterByGenre={(genre) => applySingleFilter({ genres: [genre] })}
        onFilterByInstrument={(instrument) =>
          applySingleFilter({ instruments: [instrument] })
        }
        onFilterByLabel={(label) => applySingleFilter({ labels: [label] })}
        onFilterByMovement={(movement) =>
          applySingleFilter({ movements: [movement] })
        }
      />
    </div>
  );
}

export default App;
