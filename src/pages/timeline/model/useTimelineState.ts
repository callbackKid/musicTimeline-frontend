import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import {
  buildAlbumEntries,
  type CardVisibleFields,
  type Genre,
  getAllLabels,
  getAllMovements,
  getArtistMap,
  getRelatedArtistSet,
  type Instrument,
  japaneseJazzArtists,
  MAX_YEAR,
  MIN_YEAR,
  type SelectionState,
  type TimelineAlbumEntry,
} from '@/entities/music';
import {
  buildSwimlanes,
  DEFAULT_CARD_FIELDS,
  DEFAULT_FILTERS,
  filterAlbumEntries,
  type FilterState,
  getVisibleYears,
  type GroupByCriterion,
  groupEntriesByYear,
  type LayoutOrientation,
  parseTimelineUrlState,
  serializeTimelineUrlState,
} from '@/features/timeline-filters';

const YEAR_HIGHLIGHT_DURATION_MS = 1800;

const ALL_ENTRIES = buildAlbumEntries(japaneseJazzArtists);
const ARTISTS_BY_ID = getArtistMap(japaneseJazzArtists);
const ALL_LABELS = getAllLabels(ALL_ENTRIES);
const ALL_MOVEMENTS = getAllMovements(ALL_ENTRIES);
const VALID_ARTIST_IDS = japaneseJazzArtists.map((artist) => artist.id);

const readInitialUrlState = () =>
  parseTimelineUrlState(window.location.search, {
    validLabels: ALL_LABELS,
    validArtistIds: VALID_ARTIST_IDS,
    validMovements: ALL_MOVEMENTS,
  });

export const useTimelineState = () => {
  const initialState = useMemo(() => readInitialUrlState(), []);

  const [groupBy, setGroupBy] = useState<GroupByCriterion>(initialState.groupBy);
  const [orientation, setOrientation] = useState<LayoutOrientation>(initialState.orientation);
  const [filters, setFilters] = useState<FilterState>(initialState.filters);
  const [cardFields, setCardFields] = useState<CardVisibleFields>(DEFAULT_CARD_FIELDS);
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const [hoveredArtistId, setHoveredArtistId] = useState<string | null>(null);
  const [activeYear, setActiveYear] = useState<number | null>(null);

  const yearRefs = useRef<Map<number, HTMLElement>>(new Map());
  const highlightTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const nextSearch = serializeTimelineUrlState({ groupBy, orientation, filters });
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [groupBy, orientation, filters]);

  useEffect(
    () => () => {
      if (highlightTimeoutRef.current !== null) {
        window.clearTimeout(highlightTimeoutRef.current);
      }
    },
    []
  );

  const filteredEntries = useMemo(() => filterAlbumEntries(ALL_ENTRIES, filters), [filters]);

  const visibleYears = useMemo(
    () => getVisibleYears(filters.yearStart, filters.yearEnd),
    [filters.yearStart, filters.yearEnd]
  );

  const entriesByYear = useMemo(() => groupEntriesByYear(filteredEntries), [filteredEntries]);

  const yearCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const [year, items] of entriesByYear.entries()) {
      counts.set(year, items.length);
    }
    return counts;
  }, [entriesByYear]);

  const swimlanes = useMemo(() => {
    if (groupBy === 'chronological') {
      return [];
    }
    return buildSwimlanes(filteredEntries, groupBy, filters);
  }, [filteredEntries, groupBy, filters]);

  const visibleArtistCount = useMemo(
    () => new Set(filteredEntries.map((entry) => entry.artist.id)).size,
    [filteredEntries]
  );

  const focusedArtistId = hoveredArtistId ?? selection?.artistId ?? null;
  const relatedArtistIds = useMemo(
    () => getRelatedArtistSet(ARTISTS_BY_ID, focusedArtistId),
    [focusedArtistId]
  );

  const isFiltered =
    filteredEntries.length !== ALL_ENTRIES.length ||
    visibleArtistCount !== japaneseJazzArtists.length;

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
    }, YEAR_HIGHLIGHT_DURATION_MS);
  }, []);

  const handleSelectEntry = useCallback((entry: TimelineAlbumEntry) => {
    setSelection({ artistId: entry.artist.id, albumKey: entry.key });
  }, []);

  const handleSelectArtist = useCallback((artistId: string) => {
    const firstAlbum = ALL_ENTRIES.find((entry) => entry.artist.id === artistId);
    setSelection({ artistId, albumKey: firstAlbum?.key });
  }, []);

  const applySingleFilter = useCallback((patch: Partial<FilterState>) => {
    setFilters({
      ...DEFAULT_FILTERS,
      yearStart: MIN_YEAR,
      yearEnd: MAX_YEAR,
      ...patch,
    });
    setSelection(null);
  }, []);

  const handleQuickFilterGenre = useCallback((genre: Genre) => {
    setFilters((previous) => ({
      ...previous,
      genres: previous.genres.length === 1 && previous.genres[0] === genre ? [] : [genre],
    }));
  }, []);

  const handleQuickFilterLabel = useCallback((label: string) => {
    setFilters((previous) => ({
      ...previous,
      labels: previous.labels.length === 1 && previous.labels[0] === label ? [] : [label],
    }));
  }, []);

  const handleQuickFilterInstrument = useCallback((instrument: Instrument) => {
    setFilters((previous) => ({
      ...previous,
      instruments:
        previous.instruments.length === 1 && previous.instruments[0] === instrument
          ? []
          : [instrument],
    }));
  }, []);

  return {
    allEntries: ALL_ENTRIES,
    artistsById: ARTISTS_BY_ID,
    allLabels: ALL_LABELS,
    allMovements: ALL_MOVEMENTS,
    groupBy,
    setGroupBy,
    orientation,
    setOrientation,
    filters,
    setFilters,
    cardFields,
    setCardFields,
    selection,
    setSelection,
    setHoveredArtistId,
    activeYear,
    yearRefs,
    filteredEntries,
    visibleYears,
    entriesByYear,
    yearCounts,
    swimlanes,
    visibleArtistCount,
    focusedArtistId,
    relatedArtistIds,
    isFiltered,
    handleResetFilters,
    handleJumpToYear,
    handleSelectEntry,
    handleSelectArtist,
    applySingleFilter,
    handleQuickFilterGenre,
    handleQuickFilterLabel,
    handleQuickFilterInstrument,
  };
};
