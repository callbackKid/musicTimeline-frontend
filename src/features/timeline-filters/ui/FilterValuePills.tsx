import { Flex, Typography } from 'antd';

import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  type Artist,
  type Genre,
  GENRE_META,
  type Instrument,
  INSTRUMENT_LABELS,
} from '@/entities/music';

import type { FilterState } from '../model/types';

import styles from './CriteriaBar.module.css';

export type FilterTab = 'genre' | 'instrument' | 'label' | 'artist' | 'movement';

export interface FilterCounts {
  genres: Map<Genre, number>;
  instruments: Map<Instrument, number>;
  labels: Map<string, number>;
  artists: Map<string, number>;
  movements: Map<string, number>;
}

interface FilterValuePillsProps {
  activeTab: FilterTab;
  filters: FilterState;
  counts: FilterCounts;
  allLabels: string[];
  sortedArtists: Artist[];
  allMovements: string[];
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
}

const toggleValue = <Value extends string>(list: Value[], value: Value): Value[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

const FilterValuePills = ({
  activeTab,
  filters,
  counts,
  allLabels,
  sortedArtists,
  allMovements,
  onFiltersChange,
}: FilterValuePillsProps) => (
  <Flex
    align="center"
    gap={6}
    wrap="wrap"
    className={styles.valuePills}
    role="tabpanel"
    aria-label={`Select ${activeTab} values`}
  >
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
            <Typography.Text className={styles.inheritText}>{meta.label}</Typography.Text>
            <Typography.Text className={styles.pillCount}>{count}</Typography.Text>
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
            <Typography.Text className={styles.inheritText}>
              {INSTRUMENT_LABELS[instrument]}
            </Typography.Text>
            <Typography.Text className={styles.pillCount}>{count}</Typography.Text>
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
            <Typography.Text className={styles.inheritText}>{label}</Typography.Text>
            <Typography.Text className={styles.pillCount}>{count}</Typography.Text>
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
            <Typography.Text className={styles.inheritText}>{artist.artistName}</Typography.Text>
            <Typography.Text className={styles.pillCount}>{count}</Typography.Text>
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
            <Typography.Text className={styles.inheritText}>{movement}</Typography.Text>
            <Typography.Text className={styles.pillCount}>{count}</Typography.Text>
          </button>
        );
      })}
  </Flex>
);

export default FilterValuePills;
