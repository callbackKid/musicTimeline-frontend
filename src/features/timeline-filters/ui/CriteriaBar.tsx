import { Flex, Segmented } from 'antd';
import { useId, useMemo, useRef, useState } from 'react';

import {
  type Artist,
  type CardVisibleFields,
  type Genre,
  type Instrument,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';
import { AppButton, Text } from '@/shared/ui';

import { countActiveFilters } from '../lib/filterEntries';
import type { FilterState, GroupByCriterion, LayoutOrientation } from '../model/types';
import ActiveCriteriaStrip from './ActiveCriteriaStrip';
import CardDetailsControl from './CardDetailsControl';
import FilterByRow from './FilterByRow';
import FilterValuePills, { type FilterCounts, type FilterTab } from './FilterValuePills';
import SearchControl from './SearchControl';
import TimelineLanesControl from './TimelineLanesControl';
import YearRangeControl from './YearRangeControl';

import styles from './CriteriaBar.module.css';

type CriteriaBarProps = {
  groupBy: GroupByCriterion;
  onGroupByChange: (value: GroupByCriterion) => void;
  orientation: LayoutOrientation;
  onOrientationChange: (orientation: LayoutOrientation) => void;
  filters: FilterState;
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
  onResetFilters: () => void;
  cardFields: CardVisibleFields;
  onCardFieldsChange: (updater: (previous: CardVisibleFields) => CardVisibleFields) => void;
  allArtists: Artist[];
  allLabels: string[];
  allMovements: string[];
  allEntries: TimelineAlbumEntry[];
  releaseCount: number;
};

const CriteriaBar = ({
  groupBy,
  onGroupByChange,
  orientation,
  onOrientationChange,
  filters,
  onFiltersChange,
  onResetFilters,
  cardFields,
  onCardFieldsChange,
  allArtists,
  allLabels,
  allMovements,
  allEntries,
  releaseCount,
}: CriteriaBarProps) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('genre');
  const [areOptionsExpanded, setAreOptionsExpanded] = useState(false);
  const optionsId = useId();
  const optionsButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);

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

  const handleSearchChange = (search: string) => {
    onFiltersChange((previous) => ({ ...previous, search }));
  };

  const handleYearRangeChange = (yearStart: number, yearEnd: number) => {
    onFiltersChange((previous) => ({ ...previous, yearStart, yearEnd }));
  };

  const handleMobileReset = () => {
    optionsButton.current?.focus();
    onResetFilters();
  };

  return (
    <section className={styles.panel} aria-label="Timeline criteria and filters">
      <div className={styles.inner}>
        <SearchControl value={filters.search} onChange={handleSearchChange} />

        <div className={styles.mobileActions}>
          <AppButton
            ref={optionsButton}
            aria-controls={optionsId}
            aria-expanded={areOptionsExpanded}
            onClick={() => setAreOptionsExpanded((previous) => !previous)}
          >
            {areOptionsExpanded ? 'Hide filters' : 'Show filters'}
          </AppButton>
          <span role="status" className={styles.resultCount}>
            {releaseCount} {releaseCount === 1 ? 'release' : 'releases'}
          </span>
          {activeFilterCount > 0 && (
            <AppButton variant="link" onClick={handleMobileReset}>
              Clear all
            </AppButton>
          )}
        </div>

        <div id={optionsId} className={styles.options} data-expanded={areOptionsExpanded}>
          <Flex align="flex-end" gap={16} wrap="wrap">
            <TimelineLanesControl groupBy={groupBy} onGroupByChange={onGroupByChange} />
            {groupBy === 'chronological' && (
              <Flex vertical gap={5}>
                <Text variant="label">Direction</Text>
                <Segmented<LayoutOrientation>
                  aria-label="Timeline layout orientation"
                  value={orientation}
                  onChange={onOrientationChange}
                  options={[
                    {
                      value: 'horizontal',
                      label: (
                        <Text variant="inherit" data-tooltip="Horizontal year-by-year track">
                          Horizontal
                        </Text>
                      ),
                    },
                    {
                      value: 'vertical',
                      label: (
                        <Text variant="inherit" data-tooltip="Vertical editorial list">
                          Vertical
                        </Text>
                      ),
                    },
                  ]}
                />
              </Flex>
            )}
            <YearRangeControl
              yearStart={filters.yearStart}
              yearEnd={filters.yearEnd}
              onRangeChange={handleYearRangeChange}
            />
            <CardDetailsControl cardFields={cardFields} onCardFieldsChange={onCardFieldsChange} />
          </Flex>
          <FilterByRow
            activeTab={activeTab}
            onActiveTabChange={setActiveTab}
            filters={filters}
            onEraSelect={handleYearRangeChange}
          />

          <FilterValuePills
            activeTab={activeTab}
            filters={filters}
            counts={counts}
            allLabels={allLabels}
            sortedArtists={sortedArtists}
            allMovements={allMovements}
            onFiltersChange={onFiltersChange}
          />
        </div>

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
