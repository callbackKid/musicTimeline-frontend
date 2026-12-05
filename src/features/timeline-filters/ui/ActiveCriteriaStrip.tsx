import { Button, Tag } from 'antd';

import { GENRE_META, INSTRUMENT_LABELS, MAX_YEAR, MIN_YEAR } from '@/entities/music';

import type { FilterState } from '../model/types';

import styles from './CriteriaBar.module.css';

interface ActiveCriteriaStripProps {
  filters: FilterState;
  artistNameMap: Map<string, string>;
  onFiltersChange: (updater: (previous: FilterState) => FilterState) => void;
  onResetFilters: () => void;
}

const ActiveCriteriaStrip = ({
  filters,
  artistNameMap,
  onFiltersChange,
  onResetFilters,
}: ActiveCriteriaStripProps) => (
  <div className={styles.activeStrip} aria-live="polite">
    <span className={styles.activeStripLabel}>Active criteria</span>
    <div className={styles.activeChips}>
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
          <span className={styles.chipPrefix}>Genre:</span>
          <span>{GENRE_META[genre].label}</span>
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
          <span className={styles.chipPrefix}>Instrument:</span>
          <span>{INSTRUMENT_LABELS[instrument]}</span>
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
          <span className={styles.chipPrefix}>Label:</span>
          <span>{label}</span>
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
          <span className={styles.chipPrefix}>Artist:</span>
          <span>{artistNameMap.get(artistId) ?? artistId}</span>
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
          <span className={styles.chipPrefix}>Scene:</span>
          <span>{movement}</span>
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
          <span className={styles.chipPrefix}>Years:</span>
          <span>
            {filters.yearStart}–{filters.yearEnd}
          </span>
        </Tag>
      )}

      {filters.search.trim() && (
        <Tag
          closable
          className={styles.activeChip}
          data-tooltip="Clear search query"
          onClose={() => onFiltersChange((previous) => ({ ...previous, search: '' }))}
        >
          <span className={styles.chipPrefix}>Search:</span>
          <span>“{filters.search.trim()}”</span>
        </Tag>
      )}
    </div>

    <Button type="link" size="small" onClick={onResetFilters}>
      Clear all
    </Button>
  </div>
);

export default ActiveCriteriaStrip;
