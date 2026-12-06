import { Flex } from 'antd';

import {
  ALL_GENRES,
  ALL_INSTRUMENTS,
  type Artist,
  type Genre,
  GENRE_META,
  type Instrument,
  INSTRUMENT_LABELS,
} from '@/entities/music';
import { AppButton, Text } from '@/shared/ui';

import type { FilterState } from '../model/types';

import styles from './CriteriaBar.module.css';

export type FilterTab = 'genre' | 'instrument' | 'label' | 'artist' | 'movement';

export type FilterCounts = {
  genres: Map<Genre, number>;
  instruments: Map<Instrument, number>;
  labels: Map<string, number>;
  artists: Map<string, number>;
  movements: Map<string, number>;
};

type FilterValuePillsProps = {
  activeTab: FilterTab;
  filters: FilterState;
  counts: FilterCounts;
  allLabels: string[];
  sortedArtists: Artist[];
  allMovements: string[];
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
};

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
          <AppButton
            key={genre}
            variant="pill"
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
            <Text variant="inherit">{meta.label}</Text>
            <Text variant="inherit" className={styles.pillCount}>
              {count}
            </Text>
          </AppButton>
        );
      })}

    {activeTab === 'instrument' &&
      ALL_INSTRUMENTS.map((instrument) => {
        const isActive = filters.instruments.includes(instrument);
        const count = counts.instruments.get(instrument) ?? 0;
        return (
          <AppButton
            key={instrument}
            variant="pill"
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
            <Text variant="inherit">{INSTRUMENT_LABELS[instrument]}</Text>
            <Text variant="inherit" className={styles.pillCount}>
              {count}
            </Text>
          </AppButton>
        );
      })}

    {activeTab === 'label' &&
      allLabels.map((label) => {
        const isActive = filters.labels.includes(label);
        const count = counts.labels.get(label) ?? 0;
        return (
          <AppButton
            key={label}
            variant="pill"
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
            <Text variant="inherit">{label}</Text>
            <Text variant="inherit" className={styles.pillCount}>
              {count}
            </Text>
          </AppButton>
        );
      })}

    {activeTab === 'artist' &&
      sortedArtists.map((artist) => {
        const isActive = filters.artistIds.includes(artist.id);
        const count = counts.artists.get(artist.id) ?? 0;
        return (
          <AppButton
            key={artist.id}
            variant="pill"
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
            <Text variant="inherit">{artist.artistName}</Text>
            <Text variant="inherit" className={styles.pillCount}>
              {count}
            </Text>
          </AppButton>
        );
      })}

    {activeTab === 'movement' &&
      allMovements.map((movement) => {
        const isActive = filters.movements.includes(movement);
        const count = counts.movements.get(movement) ?? 0;
        return (
          <AppButton
            key={movement}
            variant="pill"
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
            <Text variant="inherit">{movement}</Text>
            <Text variant="inherit" className={styles.pillCount}>
              {count}
            </Text>
          </AppButton>
        );
      })}
  </Flex>
);

export default FilterValuePills;
