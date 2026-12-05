import { Button, Checkbox, Input, Popover, Segmented, Select } from 'antd';
import { useMemo, useState } from 'react';

import {
  ALL_YEARS,
  type Artist,
  type CardVisibleFields,
  type Genre,
  type Instrument,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';

import { countActiveFilters } from '../lib/filterEntries';
import { ERA_PRESETS, GROUP_BY_OPTIONS } from '../model/constants';
import type { FilterState, GroupByCriterion } from '../model/types';
import ActiveCriteriaStrip from './ActiveCriteriaStrip';
import FilterValuePills, { type FilterCounts, type FilterTab } from './FilterValuePills';

import styles from './CriteriaBar.module.css';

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

const YEAR_OPTIONS = ALL_YEARS.map((year) => ({ value: year, label: String(year) }));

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

  const activeFilterCount = countActiveFilters(filters, MIN_YEAR, MAX_YEAR);

  const counts = useMemo<FilterCounts>(() => {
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

  const fieldsPopoverContent = (
    <div className={styles.fieldsPopoverContent}>
      <p className={styles.popoverHeading}>Show on album cards</p>
      {CARD_FIELD_OPTIONS.map(([fieldKey, label]) => (
        <Checkbox
          key={fieldKey}
          checked={cardFields[fieldKey]}
          onChange={() => toggleField(fieldKey)}
        >
          {label}
        </Checkbox>
      ))}
    </div>
  );

  return (
    <section className={styles.panel} aria-label="Timeline criteria and filters">
      <div className={styles.inner}>
        <div className={`${styles.row} ${styles.rowPrimary}`}>
          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Timeline lanes</span>
            <Segmented<GroupByCriterion>
              aria-label="Group timeline by criterion"
              value={groupBy}
              onChange={onGroupByChange}
              options={GROUP_BY_OPTIONS.map((option) => ({
                value: option.value,
                label: <span data-tooltip={option.description}>{option.label}</span>,
              }))}
            />
          </div>

          <div className={`${styles.controlGroup} ${styles.controlSearch}`}>
            <label className={styles.controlLabel} htmlFor="timeline-search">
              Search archive
            </label>
            <Input
              id="timeline-search"
              type="search"
              allowClear
              placeholder="Artist, album, label, instrument…"
              value={filters.search}
              prefix={
                <svg
                  className={styles.searchIcon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M13.5 13.5L17 17"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              }
              onChange={(event) =>
                onFiltersChange((previous) => ({
                  ...previous,
                  search: event.target.value,
                }))
              }
            />
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Year range</span>
            <div className={styles.yearRangeInputs}>
              <Select<number>
                aria-label="Start year"
                className={styles.yearSelect}
                value={filters.yearStart}
                options={YEAR_OPTIONS}
                popupMatchSelectWidth={false}
                onChange={handleYearStartChange}
              />
              <span className={styles.rangeDash} aria-hidden="true">
                –
              </span>
              <Select<number>
                aria-label="End year"
                className={styles.yearSelect}
                value={filters.yearEnd}
                options={YEAR_OPTIONS}
                popupMatchSelectWidth={false}
                onChange={handleYearEndChange}
              />
            </div>
          </div>

          <div className={styles.controlGroup}>
            <span className={styles.controlLabel}>Card details</span>
            <Popover trigger="click" placement="bottomRight" content={fieldsPopoverContent}>
              <Button data-tooltip="Choose which fields appear on album cards">
                <span>Fields</span>
                <span className={styles.btnBadge}>
                  {Object.values(cardFields).filter(Boolean).length}
                </span>
              </Button>
            </Popover>
          </div>
        </div>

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

        <FilterValuePills
          activeTab={activeTab}
          filters={filters}
          counts={counts}
          allLabels={allLabels}
          sortedArtists={sortedArtists}
          allMovements={allMovements}
          onFiltersChange={onFiltersChange}
        />

        {activeFilterCount > 0 && (
          <ActiveCriteriaStrip
            filters={filters}
            artistNameMap={artistNameMap}
            onFiltersChange={onFiltersChange}
            onResetFilters={onResetFilters}
          />
        )}
      </div>
    </section>
  );
};

export default CriteriaBar;
