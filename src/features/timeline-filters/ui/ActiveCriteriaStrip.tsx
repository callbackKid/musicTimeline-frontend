import { Flex, Tag } from 'antd';

import { GENRE_META, INSTRUMENT_LABELS, MAX_YEAR, MIN_YEAR } from '@/entities/music';
import { AppButton, Text } from '@/shared/ui';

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
  <Flex vertical gap={8} className={styles.activeStrip} aria-live="polite">
    <Flex align="center" justify="space-between" gap={8} className={styles.activeStripHeader}>
      <Text variant="kicker" className={styles.activeStripLabel}>
        Active criteria
      </Text>
      <AppButton variant="link" size="small" className={styles.clearBtn} onClick={onResetFilters}>
        Clear all
      </AppButton>
    </Flex>
    <Flex align="center" gap={6} className={styles.activeChips}>
      {filters.genres.map((genre) => (
        <Tag
          key={`genre-${genre}`}
          closable
          className={styles.activeChip ?? ''}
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
          <Text variant="muted" className={styles.chipPrefix}>
            Genre:
          </Text>
          <Text variant="inherit">{GENRE_META[genre].label}</Text>
        </Tag>
      ))}

      {filters.instruments.map((instrument) => (
        <Tag
          key={`instrument-${instrument}`}
          closable
          className={styles.activeChip ?? ''}
          data-tooltip={`Remove ${INSTRUMENT_LABELS[instrument]} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              instruments: previous.instruments.filter((item) => item !== instrument),
            }))
          }
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Instrument:
          </Text>
          <Text variant="inherit">{INSTRUMENT_LABELS[instrument]}</Text>
        </Tag>
      ))}

      {filters.labels.map((label) => (
        <Tag
          key={`label-${label}`}
          closable
          className={styles.activeChip ?? ''}
          data-tooltip={`Remove ${label} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              labels: previous.labels.filter((item) => item !== label),
            }))
          }
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Label:
          </Text>
          <Text variant="inherit">{label}</Text>
        </Tag>
      ))}

      {filters.artistIds.map((artistId) => (
        <Tag
          key={`artist-${artistId}`}
          closable
          className={styles.activeChip ?? ''}
          data-tooltip={`Remove ${artistNameMap.get(artistId) ?? artistId} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              artistIds: previous.artistIds.filter((item) => item !== artistId),
            }))
          }
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Artist:
          </Text>
          <Text variant="inherit">{artistNameMap.get(artistId) ?? artistId}</Text>
        </Tag>
      ))}

      {filters.movements.map((movement) => (
        <Tag
          key={`movement-${movement}`}
          closable
          className={styles.activeChip ?? ''}
          data-tooltip={`Remove ${movement} filter`}
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              movements: previous.movements.filter((item) => item !== movement),
            }))
          }
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Scene:
          </Text>
          <Text variant="inherit">{movement}</Text>
        </Tag>
      ))}

      {(filters.yearStart > MIN_YEAR || filters.yearEnd < MAX_YEAR) && (
        <Tag
          closable
          className={styles.activeChip ?? ''}
          data-tooltip="Reset year range to 1955–1981"
          onClose={() =>
            onFiltersChange((previous) => ({
              ...previous,
              yearStart: MIN_YEAR,
              yearEnd: MAX_YEAR,
            }))
          }
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Years:
          </Text>
          <Text variant="inherit">
            {filters.yearStart}–{filters.yearEnd}
          </Text>
        </Tag>
      )}

      {filters.search.trim().length > 0 && (
        <Tag
          closable
          className={styles.activeChip ?? ''}
          data-tooltip="Clear search query"
          onClose={() => onFiltersChange((previous) => ({ ...previous, search: '' }))}
        >
          <Text variant="muted" className={styles.chipPrefix}>
            Search:
          </Text>
          <Text variant="inherit">“{filters.search.trim()}”</Text>
        </Tag>
      )}
    </Flex>
  </Flex>
);

export default ActiveCriteriaStrip;
