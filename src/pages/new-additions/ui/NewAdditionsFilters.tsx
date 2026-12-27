import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import type { AdditionArchive, AdditionKind } from '../model/recentAdditions';

import styles from './NewAdditionsPage.module.css';

type NewAdditionsFiltersProps = {
  archive: AdditionArchive | 'all';
  kind: AdditionKind | 'all';
  search: string;
  filteredCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onArchiveChange: (archive: AdditionArchive | 'all') => void;
  onKindChange: (kind: AdditionKind | 'all') => void;
  onSearchChange: (search: string) => void;
  onReset: () => void;
};

const ARCHIVE_OPTIONS: ReadonlyArray<{ id: AdditionArchive | 'all'; label: string }> = [
  { id: 'all', label: 'All archives' },
  { id: 'academic', label: 'Academic' },
  { id: 'american-jazz', label: 'American Jazz' },
  { id: 'japanese-jazz', label: 'Japanese Jazz' },
];

const KIND_OPTIONS: ReadonlyArray<{ id: AdditionKind | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'artist', label: 'New artists' },
  { id: 'work', label: 'Albums & works' },
];

const NewAdditionsFilters = ({
  archive,
  kind,
  search,
  filteredCount,
  totalCount,
  hasActiveFilters,
  onArchiveChange,
  onKindChange,
  onSearchChange,
  onReset,
}: NewAdditionsFiltersProps) => (
  <div className={styles.sidebarPanel}>
    <div className={styles.filterSection}>
      <Text variant="label" className={styles.filterLabel}>
        Search
      </Text>
      <label className={styles.search}>
        <IconSearch />
        <input
          type="search"
          value={search}
          placeholder="Artist, album, work, movement…"
          aria-label="Search new additions"
          onChange={(event) => {
            onSearchChange(event.currentTarget.value);
          }}
        />
      </label>
    </div>

    <div className={styles.filterSection}>
      <Text variant="label" className={styles.filterLabel}>
        Archive
      </Text>
      <div className={styles.pills} role="group" aria-label="Filter new additions by archive">
        {ARCHIVE_OPTIONS.map((option) => (
          <AppButton
            key={option.id}
            variant="pill"
            aria-pressed={archive === option.id}
            className={joinClasses(archive === option.id && styles.pillActive)}
            onClick={() => {
              onArchiveChange(option.id);
            }}
          >
            {option.label}
          </AppButton>
        ))}
      </div>
    </div>

    <div className={styles.filterSection}>
      <Text variant="label" className={styles.filterLabel}>
        Type
      </Text>
      <div className={styles.pills} role="group" aria-label="Filter new additions by type">
        {KIND_OPTIONS.map((option) => (
          <AppButton
            key={option.id}
            variant="pill"
            aria-pressed={kind === option.id}
            className={joinClasses(kind === option.id && styles.pillActive)}
            onClick={() => {
              onKindChange(option.id);
            }}
          >
            {option.label}
          </AppButton>
        ))}
      </div>
    </div>

    <div className={styles.summaryRow}>
      <Text variant="mono" className={styles.summaryText} role="status">
        {filteredCount}/{totalCount} additions
      </Text>
      {hasActiveFilters && (
        <AppButton size="small" onClick={onReset}>
          Reset
        </AppButton>
      )}
    </div>
  </div>
);

export default NewAdditionsFilters;
