import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import { AppButton } from '@/shared/ui';
import { IconSpotify, IconYoutube } from '@/shared/ui/icons';

import {
  type AdditionArchive,
  type AdditionKind,
  filterRecentAdditions,
  RECENT_ADDITIONS,
  type ResolvedAddition,
} from '../model/recentAdditions';
import NewAdditionsFilters from './NewAdditionsFilters';

import styles from './NewAdditionsPage.module.css';

type NewAdditionsPageProps = {
  filtersContainer: HTMLElement | null;
  onOpenArchive: (archive: AdditionArchive) => void;
};

const NewAdditionsPage = ({ filtersContainer, onOpenArchive }: NewAdditionsPageProps) => {
  const [archive, setArchive] = useState<AdditionArchive | 'all'>('all');
  const [kind, setKind] = useState<AdditionKind | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(
    () => filterRecentAdditions(RECENT_ADDITIONS, { archive, kind, search }),
    [archive, kind, search]
  );

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, ResolvedAddition[]>();
    for (const item of filtered) {
      const bucket = groups.get(item.addedDate);
      if (bucket !== undefined) {
        bucket.push(item);
      } else {
        groups.set(item.addedDate, [item]);
      }
    }
    return Array.from(groups.entries());
  }, [filtered]);

  const hasActiveFilters = archive !== 'all' || kind !== 'all' || search.trim().length > 0;

  const handleReset = () => {
    setArchive('all');
    setKind('all');
    setSearch('');
  };

  return (
    <>
      {filtersContainer !== null &&
        createPortal(
          <NewAdditionsFilters
            archive={archive}
            kind={kind}
            search={search}
            filteredCount={filtered.length}
            totalCount={RECENT_ADDITIONS.length}
            hasActiveFilters={hasActiveFilters}
            onArchiveChange={setArchive}
            onKindChange={setKind}
            onSearchChange={setSearch}
            onReset={handleReset}
          />,
          filtersContainer
        )}

      <div className={styles.page}>
        <p className={styles.intro}>
          Recently added composers, musicians, albums, and concert works across the archive.
        </p>

        {groupedByDate.length === 0 ? (
          <div className={styles.emptyState} role="status">
            <p>No new additions match this filter combination.</p>
            <AppButton variant="primary" onClick={handleReset}>
              Reset filters
            </AppButton>
          </div>
        ) : (
          groupedByDate.map(([date, items]) => (
            <section key={date} className={styles.dateGroup} aria-label={`Added ${date}`}>
              <h2 className={styles.dateHeading}>Added {date}</h2>
              <div className={styles.grid}>
                {items.map((item) => (
                  <article key={item.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <span className={styles.badgeGroup}>
                        <span className={styles.archiveBadge}>{item.archiveLabel}</span>
                        <span className={styles.kindBadge}>
                          {item.kind === 'artist' ? 'New artist' : 'New work'}
                        </span>
                      </span>
                      <span className={styles.year}>{item.yearLabel}</span>
                    </div>
                    <h3 className={styles.workTitle}>{item.workTitle}</h3>
                    <div className={styles.artistName}>{item.artistName}</div>
                    <div className={styles.meta}>
                      {item.categoryLabel} · {item.detailLine}
                    </div>
                    <p className={styles.note}>{item.note}</p>
                    <div className={styles.actions}>
                      <span className={styles.links}>
                        {item.youtubeUrl !== undefined && (
                          <a
                            href={item.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.listenLink}
                          >
                            <IconYoutube />
                            <span>YouTube</span>
                          </a>
                        )}
                        {item.spotifyUrl !== undefined && (
                          <a
                            href={item.spotifyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.listenLink}
                          >
                            <IconSpotify />
                            <span>Spotify</span>
                          </a>
                        )}
                      </span>
                      <AppButton
                        size="small"
                        onClick={() => {
                          onOpenArchive(item.archive);
                        }}
                      >
                        Open archive ↗
                      </AppButton>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </>
  );
};

export default NewAdditionsPage;
