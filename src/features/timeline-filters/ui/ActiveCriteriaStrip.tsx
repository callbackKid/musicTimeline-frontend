import { Button, Flex, Tag, Typography } from 'antd';

import { GENRE_META, INSTRUMENT_LABELS, MAX_YEAR, MIN_YEAR } from '@/entities/music';

import type { FilterState } from '../model/types';

import styles from './CriteriaBar.module.css';

type ActiveCriteriaStripProps = {
  filters: FilterState;
  artistNameMap: Map<string, string>;
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
  onResetFilters: () => void;
};

const ActiveCriteriaStrip = ({
  filters,
  artistNameMap,
  onFiltersChange,
  onResetFilters,
}: ActiveCriteriaStripProps) => (
  <Flex align="center" gap={10} wrap="wrap" className={styles.activeStrip} aria-live="polite">
    <Typography.Text className={styles.activeStripLabel}>Active criteria</Typography.Text>
    <Flex align="center" gap={6} wrap="wrap" flex={1}>
      {filters.genres.map((genre) => (
        <Tag
          key={`genre-${genre}`}
          closable
          className={styles.activeChip}
          data-tooltip={`Remove ${GENRE_META[genre].label} filter`}
          onClose={() =>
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
          <Typography.Text className={styles.chipPrefix}>Genre:</Typography.Text>
          <Typography.Text>{GENRE_META[genre].label}</Typography.Text>
        </Tag>
      ))}

      {filters.instruments.map((instrument) => (
        <Tag
          key={`instrument-${instrument}`}
          closable
          className={styles.activeChip}
          data-tooltip={`Remove ${INSTRUMENT_LABELS[instrument]} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              instruments: previous.instruments.filter((item) => item !== instrument),
            }))
          }
        >
          <Typography.Text className={styles.chipPrefix}>Instrument:</Typography.Text>
          <Typography.Text>{INSTRUMENT_LABELS[instrument]}</Typography.Text>
        </Tag>
      ))}

      {filters.labels.map((label) => (
        <Tag
          key={`label-${label}`}
          closable
          className={styles.activeChip}
          data-tooltip={`Remove ${label} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              labels: previous.labels.filter((item) => item !== label),
            }))
          }
        >
          <Typography.Text className={styles.chipPrefix}>Label:</Typography.Text>
          <Typography.Text>{label}</Typography.Text>
        </Tag>
      ))}

      {filters.artistIds.map((artistId) => (
        <Tag
          key={`artist-${artistId}`}
          closable
          className={styles.activeChip}
          data-tooltip={`Remove ${artistNameMap.get(artistId) ?? artistId} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              artistIds: previous.artistIds.filter((item) => item !== artistId),
            }))
          }
        >
          <Typography.Text className={styles.chipPrefix}>Artist:</Typography.Text>
          <Typography.Text>{artistNameMap.get(artistId) ?? artistId}</Typography.Text>
        </Tag>
      ))}

      {filters.movements.map((movement) => (
        <Tag
          key={`movement-${movement}`}
          closable
          className={styles.activeChip}
          data-tooltip={`Remove ${movement} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              movements: previous.movements.filter((item) => item !== movement),
            }))
          }
        >
          <Typography.Text className={styles.chipPrefix}>Scene:</Typography.Text>
          <Typography.Text>{movement}</Typography.Text>
        </Tag>
      ))}

      {(filters.yearStart > MIN_YEAR || filters.yearEnd < MAX_YEAR) && (
        <Tag
          closable
          className={styles.activeChip}
          data-tooltip="Reset year range to 1955–1981"
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              yearStart: MIN_YEAR,
              yearEnd: MAX_YEAR,
            }))
          }
        >
          <Typography.Text className={styles.chipPrefix}>Years:</Typography.Text>
          <Typography.Text>
            {filters.yearStart}–{filters.yearEnd}
          </Typography.Text>
        </Tag>
      )}

      {filters.search.trim().length > 0 && (
        <Tag
          closable
          className={styles.activeChip}
          data-tooltip="Clear search query"
          onClose={() => onFiltersChange((previous) => ({ ...previous, search: '' }))}
        >
          <Typography.Text className={styles.chipPrefix}>Search:</Typography.Text>
          <Typography.Text>“{filters.search.trim()}”</Typography.Text>
        </Tag>
      )}
    </Flex>

    <Button type="link" size="small" onClick={onResetFilters}>
      Clear all
    </Button>
  </Flex>
);

export default ActiveCriteriaStrip;
