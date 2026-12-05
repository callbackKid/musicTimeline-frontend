/* Multi-criteria filter bar for selecting genres, instruments, labels, artists, and scenes. */

import { useEffect, useMemo, useRef, useState } from 'react';

import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  ALL_YEARS,
  type Artist,
  type CardVisibleFields,
  type Genre,
  GENRE_META,
  type Instrument,
  INSTRUMENT_LABELS,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';

import { countActiveFilters } from '../lib/filterEntries';
import { ERA_PRESETS, GROUP_BY_OPTIONS } from '../model/constants';
import type { FilterState, GroupByCriterion } from '../model/types';

import styles from './CriteriaBar.module.css';

type FilterTab = 'genre' | 'instrument' | 'label' | 'artist' | 'movement';

interface CriteriaBarProps {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
  filters: FilterState;
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
  onResetFilters: () => void;
  cardFields: CardVisibleFields;
  onCardFieldsChange: (updater: (previous: CardVisibleFields) => CardVisibleFields) => void;
  allArtists: Artist[];
  allLabels: string[];
  allMovements: string[];
  allEntries: TimelineAlbumEntry[];
}

const CARD_FIELD_OPTIONS: [keyof CardVisibleFields, string][] = [
  ['artist', 'Artist name'],
  ['label', 'Record label'],
  ['genres', 'Genre tags'],
  ['instruments', 'Instruments'],
  ['creditedAs', 'Credited ensemble'],
];

const toggleValue = <Value extends string>(list: Value[], value: Value): Value[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

// Renders timeline grouping controls, search, year bounds, and interactive criterion pickers.
const CriteriaBar = ({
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
}: CriteriaBarProps) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('genre');
  const [fieldsMenuOpen, setFieldsMenuOpen] = useState(false);
  const fieldsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!fieldsMenuOpen) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      if (fieldsMenuRef.current && !fieldsMenuRef.current.contains(event.target as Node)) {
        setFieldsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setFieldsMenuOpen(false);
      }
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
      for (const genre of album.genres) {
        genres.set(genre, (genres.get(genre) ?? 0) + 1);
      }
      for (const instrument of artist.instruments) {
        instruments.set(instrument, (instruments.get(instrument) ?? 0) + 1);
      }
      labels.set(album.label, (labels.get(album.label) ?? 0) + 1);
      artists.set(artist.id, (artists.get(artist.id) ?? 0) + 1);
      movements.set(artist.schoolOrMovement, (movements.get(artist.schoolOrMovement) ?? 0) + 1);
    }

    return { genres, instruments, labels, artists, movements };
  }, [allEntries]);

  const sortedArtists = useMemo(
    () => [...allArtists].sort((a, b) => a.artistName.localeCompare(b.artistName)),
    [allArtists]
  );

  const artistNameMap = useMemo(
    () => new Map(allArtists.map((artist) => [artist.id, artist.artistName])),
    [allArtists]
  );

  const handleYearStartChange = (newStart: number) => {
    onFiltersChange((previous) => ({
      ...previous,
      yearStart: newStart,
      yearEnd: Math.max(newStart, previous.yearEnd),
    }));
  };

  const handleYearEndChange = (newEnd: number) => {
    onFiltersChange((previous) => ({
      ...previous,
      yearStart: Math.min(previous.yearStart, newEnd),
      yearEnd: newEnd,
    }));
  };

  const toggleField = (field: keyof CardVisibleFields) => {
    onCardFieldsChange((previous) => ({ ...previous, [field]: !previous[field] }));
  };

  const filterTabs: { id: FilterTab; label: string; selectedCount: number }[] = [
    { id: 'genre', label: 'Genre', selectedCount: filters.genres.length },
    { id: 'instrument', label: 'Instrument', selectedCount: filters.instruments.length },
    { id: 'label', label: 'Label', selectedCount: filters.labels.length },
    { id: 'artist', label: 'Artist', selectedCount: filters.artistIds.length },
    { id: 'movement', label: 'Scene / Movement', selectedCount: filters.movements.length },
  ];

  return (
    <section className={styles.panel} aria-label="Timeline criteria and filters">
      <div className={styles.inner}>
        {/* Primary controls: lane grouping, search, year bounds, card fields */}
        <div className={`${styles.row} ${styles.rowPrimary}`}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Timeline lanes</span>
            <div
              className={styles.segmentedControl}
              role="group"
              aria-label="Group timeline by criterion"
            >
              {GROUP_BY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  data-tooltip={option.description}
                  aria-pressed={groupBy === option.value}
                  className={
                    groupBy === option.value
                      ? `${styles.segmentedBtn} ${styles.segmentedActive}`
                      : styles.segmentedBtn
                  }
                  onClick={() => onGroupByChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className={`${styles.controlGroup} ${styles.controlSearch}`}>
            <label className={styles.controlLabel} htmlFor="timeline-search">
              Search archive
            </label>
            <div className={styles.searchWrap}>
              <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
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
                className={styles.searchInput}
                placeholder="Artist, album, label, instrument…"
                value={filters.search}
                onChange={(event) =>
                  onFiltersChange((previous) => ({
                    ...previous,
                    search: event.target.value,
                  }))
                }
              />
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Year range</span>
            <div className={styles.yearRangeInputs}>
              <select
                aria-label="Start year"
                className={styles.yearSelect}
                value={filters.yearStart}
                onChange={(event) => handleYearStartChange(Number(event.target.value))}
              >
                {ALL_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
              <span className={styles.rangeDash} aria-hidden="true">
                –
              </span>
              <select
                aria-label="End year"
                className={styles.yearSelect}
                value={filters.yearEnd}
                onChange={(event) => handleYearEndChange(Number(event.target.value))}
              >
                {ALL_YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={`${styles.controlGroup} ${styles.fieldsPopoverWrap}`} ref={fieldsMenuRef}>
            <span className={styles.controlLabel}>Card details</span>
            <button
              type="button"
              className={
                fieldsMenuOpen ? `${styles.ghostBtn} ${styles.ghostBtnOpen}` : styles.ghostBtn
              }
              aria-expanded={fieldsMenuOpen}
              data-tooltip="Choose which fields appear on album cards"
              onClick={() => setFieldsMenuOpen((open) => !open)}
            >
              <span>Fields</span>
              <span className={styles.btnBadge}>
                {Object.values(cardFields).filter(Boolean).length}
              </span>
            </button>
            {fieldsMenuOpen && (
              <div className={styles.fieldsPopover} role="dialog" aria-label="Visible card fields">
                <p className={styles.popoverHeading}>Show on album cards</p>
                {CARD_FIELD_OPTIONS.map(([fieldKey, label]) => (
                  <label key={fieldKey} className={styles.checkboxRow}>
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

        {/* Criterion tabs + era quick presets */}
        <div className={`${styles.row} ${styles.rowTabs}`}>
          <div className={styles.criterionTabs} role="tablist" aria-label="Choose filter criterion">
            <span className={styles.criterionTabsCaption}>Filter by</span>
            {filterTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={
                    isSelected
                      ? `${styles.criterionTab} ${styles.criterionTabActive}`
                      : styles.criterionTab
                  }
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span>{tab.label}</span>
                  {tab.selectedCount > 0 && (
                    <span className={styles.tabCount}>{tab.selectedCount}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className={styles.eraPresets} role="group" aria-label="Era presets">
            {ERA_PRESETS.map((preset) => {
              const isActive = filters.yearStart === preset.start && filters.yearEnd === preset.end;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  className={
                    isActive ? `${styles.eraChip} ${styles.eraChipActive}` : styles.eraChip
                  }
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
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

        {/* Clickable value pills for the selected criterion */}
        <div
          className={`${styles.row} ${styles.rowValues}`}
          role="tabpanel"
          aria-label={`Select ${activeTab} values`}
        >
          <div className={styles.valuePills}>
            {activeTab === 'genre' &&
              ALL_GENRES.map((genre) => {
                const meta = GENRE_META[genre];
                const isActive = filters.genres.includes(genre);
                const count = counts.genres.get(genre) ?? 0;
                return (
                  <button
                    key={genre}
                    type="button"
                    className={
                      isActive ? `${styles.valuePill} ${styles.valuePillActive}` : styles.valuePill
                    }
                    style={
                      isActive
                        ? {
                            backgroundColor: meta.color,
                            borderColor: meta.color,
                            color: 'var(--ink-on-accent)',
                          }
                        : undefined
                    }
                    onClick={() =>
                      onFiltersChange((previous) => ({
                        ...previous,
                        genres: toggleValue(previous.genres, genre),
                      }))
                    }
                    aria-pressed={isActive}
                  >
                    <span
                      className={styles.genreDot}
                      style={{
                        backgroundColor: isActive ? 'var(--ink-on-accent)' : meta.color,
                      }}
                      aria-hidden="true"
                    />
                    <span>{meta.label}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </button>
                );
              })}

            {activeTab === 'instrument' &&
              ALL_INSTRUMENTS.map((instrument) => {
                const isActive = filters.instruments.includes(instrument);
                const count = counts.instruments.get(instrument) ?? 0;
                return (
                  <button
                    key={instrument}
                    type="button"
                    className={
                      isActive ? `${styles.valuePill} ${styles.valuePillActive}` : styles.valuePill
                    }
                    onClick={() =>
                      onFiltersChange((previous) => ({
                        ...previous,
                        instruments: toggleValue(previous.instruments, instrument),
                      }))
                    }
                    aria-pressed={isActive}
                  >
                    <span>{INSTRUMENT_LABELS[instrument]}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </button>
                );
              })}

            {activeTab === 'label' &&
              allLabels.map((label) => {
                const isActive = filters.labels.includes(label);
                const count = counts.labels.get(label) ?? 0;
                return (
                  <button
                    key={label}
                    type="button"
                    className={
                      isActive ? `${styles.valuePill} ${styles.valuePillActive}` : styles.valuePill
                    }
                    onClick={() =>
                      onFiltersChange((previous) => ({
                        ...previous,
                        labels: toggleValue(previous.labels, label),
                      }))
                    }
                    aria-pressed={isActive}
                  >
                    <span>{label}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </button>
                );
              })}

            {activeTab === 'artist' &&
              sortedArtists.map((artist) => {
                const isActive = filters.artistIds.includes(artist.id);
                const count = counts.artists.get(artist.id) ?? 0;
                return (
                  <button
                    key={artist.id}
                    type="button"
                    className={
                      isActive ? `${styles.valuePill} ${styles.valuePillActive}` : styles.valuePill
                    }
                    onClick={() =>
                      onFiltersChange((previous) => ({
                        ...previous,
                        artistIds: toggleValue(previous.artistIds, artist.id),
                      }))
                    }
                    aria-pressed={isActive}
                  >
                    <span>{artist.artistName}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </button>
                );
              })}

            {activeTab === 'movement' &&
              allMovements.map((movement) => {
                const isActive = filters.movements.includes(movement);
                const count = counts.movements.get(movement) ?? 0;
                return (
                  <button
                    key={movement}
                    type="button"
                    className={
                      isActive ? `${styles.valuePill} ${styles.valuePillActive}` : styles.valuePill
                    }
                    onClick={() =>
                      onFiltersChange((previous) => ({
                        ...previous,
                        movements: toggleValue(previous.movements, movement),
                      }))
                    }
                    aria-pressed={isActive}
                  >
                    <span>{movement}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Active criteria summary strip */}
        {activeFilterCount > 0 && (
          <div className={styles.activeStrip} aria-live="polite">
            <span className={styles.activeStripLabel}>Active criteria</span>
            <div className={styles.activeChips}>
              {filters.genres.map((genre) => (
                <button
                  key={`genre-${genre}`}
                  type="button"
                  className={styles.activeChip}
                  data-tooltip={`Remove ${GENRE_META[genre].label} filter`}
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      genres: previous.genres.filter((item) => item !== genre),
                    }))
                  }
                >
                  <span
                    className={styles.genreDot}
                    style={{ backgroundColor: GENRE_META[genre].color }}
                    aria-hidden="true"
                  />
                  <span className={styles.chipPrefix}>Genre:</span>
                  <span>{GENRE_META[genre].label}</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.instruments.map((instrument) => (
                <button
                  key={`instrument-${instrument}`}
                  type="button"
                  className={styles.activeChip}
                  data-tooltip={`Remove ${INSTRUMENT_LABELS[instrument]} filter`}
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      instruments: previous.instruments.filter((item) => item !== instrument),
                    }))
                  }
                >
                  <span className={styles.chipPrefix}>Instrument:</span>
                  <span>{INSTRUMENT_LABELS[instrument]}</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.labels.map((label) => (
                <button
                  key={`label-${label}`}
                  type="button"
                  className={styles.activeChip}
                  data-tooltip={`Remove ${label} filter`}
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      labels: previous.labels.filter((item) => item !== label),
                    }))
                  }
                >
                  <span className={styles.chipPrefix}>Label:</span>
                  <span>{label}</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.artistIds.map((artistId) => (
                <button
                  key={`artist-${artistId}`}
                  type="button"
                  className={styles.activeChip}
                  data-tooltip={`Remove ${artistNameMap.get(artistId) ?? artistId} filter`}
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      artistIds: previous.artistIds.filter((item) => item !== artistId),
                    }))
                  }
                >
                  <span className={styles.chipPrefix}>Artist:</span>
                  <span>{artistNameMap.get(artistId) ?? artistId}</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {filters.movements.map((movement) => (
                <button
                  key={`movement-${movement}`}
                  type="button"
                  className={styles.activeChip}
                  data-tooltip={`Remove ${movement} filter`}
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      movements: previous.movements.filter((item) => item !== movement),
                    }))
                  }
                >
                  <span className={styles.chipPrefix}>Scene:</span>
                  <span>{movement}</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              ))}

              {(filters.yearStart > MIN_YEAR || filters.yearEnd < MAX_YEAR) && (
                <button
                  type="button"
                  className={styles.activeChip}
                  data-tooltip="Reset year range to 1955–1981"
                  onClick={() =>
                    onFiltersChange((previous) => ({
                      ...previous,
                      yearStart: MIN_YEAR,
                      yearEnd: MAX_YEAR,
                    }))
                  }
                >
                  <span className={styles.chipPrefix}>Years:</span>
                  <span>
                    {filters.yearStart}–{filters.yearEnd}
                  </span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              )}

              {filters.search.trim() && (
                <button
                  type="button"
                  className={styles.activeChip}
                  data-tooltip="Clear search query"
                  onClick={() => onFiltersChange((previous) => ({ ...previous, search: '' }))}
                >
                  <span className={styles.chipPrefix}>Search:</span>
                  <span>“{filters.search.trim()}”</span>
                  <span className={styles.chipRemove} aria-hidden="true">
                    ×
                  </span>
                </button>
              )}
            </div>

            <button type="button" className={styles.resetBtn} onClick={onResetFilters}>
              Clear all
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CriteriaBar;
