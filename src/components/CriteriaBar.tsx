import { useEffect, useMemo, useRef, useState } from 'react';
import type { Artist, Genre, Instrument } from '../types';
import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  ALL_YEARS,
  ERA_PRESETS,
  GENRE_META,
  GROUP_BY_OPTIONS,
  INSTRUMENT_LABELS,
  MAX_YEAR,
  MIN_YEAR,
} from '../timeline/constants';
import { countActiveFilters } from '../timeline/data';
import type {
  CardVisibleFields,
  FilterState,
  GroupByCriterion,
  TimelineAlbumEntry,
} from '../timeline/types';

type FilterTab = 'genre' | 'instrument' | 'label' | 'artist' | 'movement';

interface CriteriaBarProps {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
  filters: FilterState;
  onFiltersChange: (updater: (prev: FilterState) => FilterState) => void;
  onResetFilters: () => void;
  cardFields: CardVisibleFields;
  onCardFieldsChange: (
    updater: (prev: CardVisibleFields) => CardVisibleFields,
  ) => void;
  allArtists: Artist[];
  allLabels: string[];
  allMovements: string[];
  allEntries: TimelineAlbumEntry[];
}

export function CriteriaBar({
  groupBy,
  onGroupByChange,
  filters,
  onFiltersChange,
  onResetFilters,
  cardFields,
  onCardFieldsChange,
  allArtists,
  allLabels,
  allMovements,
  allEntries,
}: CriteriaBarProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>('genre');
  const [fieldsMenuOpen, setFieldsMenuOpen] = useState(false);
  const fieldsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fieldsMenuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        fieldsMenuRef.current &&
        !fieldsMenuRef.current.contains(event.target as Node)
      ) {
        setFieldsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setFieldsMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [fieldsMenuOpen]);

  const activeFilterCount = countActiveFilters(filters, MIN_YEAR, MAX_YEAR);

  const counts = useMemo(() => {
    const genres = new Map<Genre, number>();
    const instruments = new Map<Instrument, number>();
    const labels = new Map<string, number>();
    const artists = new Map<string, number>();
    const movements = new Map<string, number>();

    for (const { album, artist } of allEntries) {
      for (const g of album.genres) genres.set(g, (genres.get(g) ?? 0) + 1);
      for (const inst of artist.instruments) {
        instruments.set(inst, (instruments.get(inst) ?? 0) + 1);
      }
      labels.set(album.label, (labels.get(album.label) ?? 0) + 1);
      artists.set(artist.id, (artists.get(artist.id) ?? 0) + 1);
      movements.set(
        artist.schoolOrMovement,
        (movements.get(artist.schoolOrMovement) ?? 0) + 1,
      );
    }

    return { genres, instruments, labels, artists, movements };
  }, [allEntries]);

  const sortedArtists = useMemo(
    () =>
      [...allArtists].sort((a, b) => a.artistName.localeCompare(b.artistName)),
    [allArtists],
  );

  const artistNameMap = useMemo(
    () => new Map(allArtists.map((a) => [a.id, a.artistName])),
    [allArtists],
  );

  const toggleValue = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];

  const handleYearStartChange = (newStart: number) => {
    onFiltersChange((prev) => ({
      ...prev,
      yearStart: newStart,
      yearEnd: Math.max(newStart, prev.yearEnd),
    }));
  };

  const handleYearEndChange = (newEnd: number) => {
    onFiltersChange((prev) => ({
      ...prev,
      yearStart: Math.min(prev.yearStart, newEnd),
      yearEnd: newEnd,
    }));
  };

  const toggleField = (field: keyof CardVisibleFields) => {
    onCardFieldsChange((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const filterTabs: { id: FilterTab; label: string; selectedCount: number }[] =
    [
      { id: 'genre', label: 'Genre', selectedCount: filters.genres.length },
      {
        id: 'instrument',
        label: 'Instrument',
        selectedCount: filters.instruments.length,
      },
      { id: 'label', label: 'Label', selectedCount: filters.labels.length },
      {
        id: 'artist',
        label: 'Artist',
        selectedCount: filters.artistIds.length,
      },
      {
        id: 'movement',
        label: 'Scene / Movement',
        selectedCount: filters.movements.length,
      },
    ];

  return (
    <section
      className="criteria-panel"
      aria-label="Timeline criteria and filters"
    >
      <div className="criteria-inner">
        {/* Top Row: Group By, Search, Year Range, Card Details */}
        <div className="criteria-row criteria-row-primary">
          <div className="control-group">
            <span className="control-label">Timeline lanes</span>
            <div
              className="segmented-control"
              role="group"
              aria-label="Group timeline by criterion"
            >
              {GROUP_BY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  title={option.description}
                  className={
                    groupBy === option.value
                      ? 'segmented-btn is-active'
                      : 'segmented-btn'
                  }
                  onClick={() => onGroupByChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group control-search">
            <label className="control-label" htmlFor="timeline-search">
              Search archive
            </label>
            <div className="search-input-wrap">
              <svg
                className="search-icon"
                viewBox="0 0 20 20"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="9"
                  cy="9"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.6"
                />
                <path
                  d="M13.5 13.5L17 17"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
              <input
                id="timeline-search"
                type="search"
                className="search-input"
                placeholder="Artist, album, label, instrument…"
                value={filters.search}
                onChange={(e) =>
                  onFiltersChange((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className="control-group">
            <span className="control-label">Year range</span>
            <div className="year-range-inputs">
              <select
                aria-label="Start year"
                className="compact-select mono-select"
                value={filters.yearStart}
                onChange={(e) => handleYearStartChange(Number(e.target.value))}
              >
                {ALL_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <span className="range-dash" aria-hidden="true">
                –
              </span>
              <select
                aria-label="End year"
                className="compact-select mono-select"
                value={filters.yearEnd}
                onChange={(e) => handleYearEndChange(Number(e.target.value))}
              >
                {ALL_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="control-group fields-popover-wrap" ref={fieldsMenuRef}>
            <span className="control-label">Card details</span>
            <button
              type="button"
              className={fieldsMenuOpen ? 'ghost-btn is-open' : 'ghost-btn'}
              aria-expanded={fieldsMenuOpen}
              onClick={() => setFieldsMenuOpen((open) => !open)}
            >
              <span>Fields</span>
              <span className="btn-badge">
                {Object.values(cardFields).filter(Boolean).length}
              </span>
            </button>
            {fieldsMenuOpen && (
              <div
                className="fields-popover"
                role="dialog"
                aria-label="Visible card fields"
              >
                <p className="popover-heading">Show on album cards</p>
                {(
                  [
                    ['artist', 'Artist name'],
                    ['label', 'Record label'],
                    ['genres', 'Genre tags'],
                    ['instruments', 'Instruments'],
                    ['creditedAs', 'Credited ensemble'],
                  ] as [keyof CardVisibleFields, string][]
                ).map(([fieldKey, label]) => (
                  <label key={fieldKey} className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={cardFields[fieldKey]}
                      onChange={() => toggleField(fieldKey)}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Criterion Picker Tabs + Era Presets */}
        <div className="criteria-row criteria-row-tabs">
          <div className="criterion-tabs" role="tablist" aria-label="Choose filter criterion">
            <span className="criterion-tabs-caption">Filter by</span>
            {filterTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={
                    isSelected ? 'criterion-tab is-active' : 'criterion-tab'
                  }
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  {tab.selectedCount > 0 && (
                    <span className="tab-count">{tab.selectedCount}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="era-presets" role="group" aria-label="Era presets">
            {ERA_PRESETS.map((preset) => {
              const isActive =
                filters.yearStart === preset.start &&
                filters.yearEnd === preset.end;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={isActive ? 'era-chip is-active' : 'era-chip'}
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      yearStart: preset.start,
                      yearEnd: preset.end,
                    }))
                  }
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Criterion Value Pills */}
        <div
          className="criteria-row criteria-row-values"
          role="tabpanel"
          aria-label={`Select ${activeTab} values`}
        >
          <div className="value-pills">
            {activeTab === 'genre' &&
              ALL_GENRES.map((genre) => {
                const meta = GENRE_META[genre];
                const active = filters.genres.includes(genre);
                const count = counts.genres.get(genre) ?? 0;
                return (
                  <button
                    key={genre}
                    type="button"
                    className={active ? 'value-pill is-active' : 'value-pill'}
                    style={
                      active
                        ? {
                            backgroundColor: meta.color,
                            borderColor: meta.color,
                            color: '#FAF6EE',
                          }
                        : undefined
                    }
                    onClick={() =>
                      onFiltersChange((prev) => ({
                        ...prev,
                        genres: toggleValue(prev.genres, genre),
                      }))
                    }
                    aria-pressed={active}
                  >
                    <span
                      className="genre-dot"
                      style={{
                        backgroundColor: active ? '#FAF6EE' : meta.color,
                      }}
                      aria-hidden="true"
                    />
                    <span>{meta.label}</span>
                    <span className="pill-count">{count}</span>
                  </button>
                );
              })}

            {activeTab === 'instrument' &&
              ALL_INSTRUMENTS.map((instrument) => {
                const active = filters.instruments.includes(instrument);
                const count = counts.instruments.get(instrument) ?? 0;
                return (
                  <button
                    key={instrument}
                    type="button"
                    className={active ? 'value-pill is-active' : 'value-pill'}
                    onClick={() =>
                      onFiltersChange((prev) => ({
                        ...prev,
                        instruments: toggleValue(prev.instruments, instrument),
                      }))
                    }
                    aria-pressed={active}
                  >
                    <span>{INSTRUMENT_LABELS[instrument]}</span>
                    <span className="pill-count">{count}</span>
                  </button>
                );
              })}

            {activeTab === 'label' &&
              allLabels.map((label) => {
                const active = filters.labels.includes(label);
                const count = counts.labels.get(label) ?? 0;
                return (
                  <button
                    key={label}
                    type="button"
                    className={active ? 'value-pill is-active' : 'value-pill'}
                    onClick={() =>
                      onFiltersChange((prev) => ({
                        ...prev,
                        labels: toggleValue(prev.labels, label),
                      }))
                    }
                    aria-pressed={active}
                  >
                    <span>{label}</span>
                    <span className="pill-count">{count}</span>
                  </button>
                );
              })}

            {activeTab === 'artist' &&
              sortedArtists.map((artist) => {
                const active = filters.artistIds.includes(artist.id);
                const count = counts.artists.get(artist.id) ?? 0;
                return (
                  <button
                    key={artist.id}
                    type="button"
                    className={active ? 'value-pill is-active' : 'value-pill'}
                    onClick={() =>
                      onFiltersChange((prev) => ({
                        ...prev,
                        artistIds: toggleValue(prev.artistIds, artist.id),
                      }))
                    }
                    aria-pressed={active}
                  >
                    <span>{artist.artistName}</span>
                    <span className="pill-count">{count}</span>
                  </button>
                );
              })}

            {activeTab === 'movement' &&
              allMovements.map((movement) => {
                const active = filters.movements.includes(movement);
                const count = counts.movements.get(movement) ?? 0;
                return (
                  <button
                    key={movement}
                    type="button"
                    className={active ? 'value-pill is-active' : 'value-pill'}
                    onClick={() =>
                      onFiltersChange((prev) => ({
                        ...prev,
                        movements: toggleValue(prev.movements, movement),
                      }))
                    }
                    aria-pressed={active}
                  >
                    <span>{movement}</span>
                    <span className="pill-count">{count}</span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Active Criteria Chips Strip */}
        {activeFilterCount > 0 && (
          <div className="active-criteria-strip" aria-live="polite">
            <span className="active-strip-label">Active criteria</span>
            <div className="active-chips">
              {filters.genres.map((genre) => (
                <button
                  key={`g-${genre}`}
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      genres: prev.genres.filter((g) => g !== genre),
                    }))
                  }
                >
                  <span
                    className="genre-dot"
                    style={{ backgroundColor: GENRE_META[genre].color }}
                    aria-hidden="true"
                  />
                  <span className="chip-prefix">Genre:</span>
                  <span>{GENRE_META[genre].label}</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.instruments.map((inst) => (
                <button
                  key={`i-${inst}`}
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      instruments: prev.instruments.filter((i) => i !== inst),
                    }))
                  }
                >
                  <span className="chip-prefix">Instrument:</span>
                  <span>{INSTRUMENT_LABELS[inst]}</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.labels.map((label) => (
                <button
                  key={`l-${label}`}
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      labels: prev.labels.filter((l) => l !== label),
                    }))
                  }
                >
                  <span className="chip-prefix">Label:</span>
                  <span>{label}</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.artistIds.map((artistId) => (
                <button
                  key={`a-${artistId}`}
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      artistIds: prev.artistIds.filter((id) => id !== artistId),
                    }))
                  }
                >
                  <span className="chip-prefix">Artist:</span>
                  <span>{artistNameMap.get(artistId) ?? artistId}</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.movements.map((movement) => (
                <button
                  key={`m-${movement}`}
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      movements: prev.movements.filter((m) => m !== movement),
                    }))
                  }
                >
                  <span className="chip-prefix">Scene:</span>
                  <span>{movement}</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {(filters.yearStart > MIN_YEAR || filters.yearEnd < MAX_YEAR) && (
                <button
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({
                      ...prev,
                      yearStart: MIN_YEAR,
                      yearEnd: MAX_YEAR,
                    }))
                  }
                >
                  <span className="chip-prefix">Years:</span>
                  <span>
                    {filters.yearStart}–{filters.yearEnd}
                  </span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              )}

              {filters.search.trim() && (
                <button
                  type="button"
                  className="active-chip"
                  onClick={() =>
                    onFiltersChange((prev) => ({ ...prev, search: '' }))
                  }
                >
                  <span className="chip-prefix">Search:</span>
                  <span>“{filters.search.trim()}”</span>
                  <span className="chip-remove" aria-hidden="true">
                    ×
                  </span>
                </button>
              )}
            </div>

            <button
              type="button"
              className="reset-filters-btn"
              onClick={onResetFilters}
            >
              Clear all
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
