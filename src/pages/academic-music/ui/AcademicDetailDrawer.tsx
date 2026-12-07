import { Drawer, Flex } from 'antd';
import type { CSSProperties } from 'react';

import {
  ACADEMIC_TRADITION_LABELS,
  type AcademicComposer,
  formatLifespan,
  getMovementById,
  getRelatedComposersByMovement,
  getWorkSpotifyUrl,
  getWorkYoutubeUrl,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import { IconSpotify, IconYoutube } from '@/shared/ui/icons';

import styles from './AcademicDetailDrawer.module.css';

type AcademicDetailDrawerProps = {
  composer: AcademicComposer | null;
  highlightedWorkId: string | null;
  allComposers: AcademicComposer[];
  onClose: () => void;
  onSelectComposer: (composer: AcademicComposer) => void;
  onFilterByMovement: (movementId: string) => void;
};

const AcademicDetailDrawer = ({
  composer,
  highlightedWorkId,
  allComposers,
  onClose,
  onSelectComposer,
  onFilterByMovement,
}: AcademicDetailDrawerProps) => {
  const primaryMovement = composer !== null ? getMovementById(composer.primaryMovementId) : null;
  const composerMovements =
    composer !== null ? composer.movementIds.map((id) => getMovementById(id)) : [];
  const relatedComposers =
    composer !== null ? getRelatedComposersByMovement(allComposers, composer) : [];
  const obiStyle =
    primaryMovement !== null
      ? ({ '--obi-accent': primaryMovement.accentColor } as CSSProperties)
      : undefined;

  return (
    <Drawer
      open={composer !== null}
      onClose={onClose}
      placement="right"
      closable={false}
      aria-label={composer !== null ? `${composer.name} composer dossier` : 'Composer dossier'}
      styles={{
        wrapper: { width: 'min(520px, 100vw)' },
        header: { display: 'none' },
        body: { padding: 0 },
      }}
    >
      {composer !== null && primaryMovement !== null && (
        <>
          <Flex align="center" justify="space-between" className={styles.topBar}>
            <Text variant="kicker">COMPOSER DOSSIER</Text>
            <AppButton
              size="small"
              onClick={onClose}
              aria-label="Close composer dossier"
              data-tooltip="Close (Esc)"
            >
              Close ✕
            </AppButton>
          </Flex>

          <div className={styles.obiHero} style={obiStyle}>
            <div className={styles.obiStrip}>
              <span className={styles.obiSpan}>{formatLifespan(composer.born, composer.died)}</span>
              <span className={styles.obiEra}>{ACADEMIC_TRADITION_LABELS[composer.tradition]}</span>
            </div>
            <div className={styles.obiMain}>
              <p className={styles.obiPeriod}>
                {composer.nationality} · {primaryMovement.name}
              </p>
              <h2 className={styles.obiTitle}>{composer.name}</h2>
            </div>
          </div>

          <div className={styles.body}>
            <section className={styles.section}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Profile
              </Text>
              <Text variant="body" paragraph className={styles.summary}>
                {composer.summary}
              </Text>
            </section>

            <section className={styles.section}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Works ({composer.works.length})
              </Text>
              <ul className={styles.workList}>
                {composer.works.map((work) => {
                  const workMovement = getMovementById(work.movementId);
                  const isHighlighted = highlightedWorkId === work.id;
                  const hasDirectYoutube =
                    work.youtubeUrl !== undefined && work.youtubeUrl.length > 0;
                  return (
                    <li
                      key={work.id}
                      className={
                        isHighlighted
                          ? `${styles.workItem} ${styles.workItemHighlighted}`
                          : styles.workItem
                      }
                    >
                      <span className={styles.workYear}>{work.year}</span>
                      <div className={styles.workInfo}>
                        <span className={styles.workTitle}>{work.title}</span>
                        <Flex align="center" gap={6} wrap="wrap">
                          <span className={styles.workMovement}>{workMovement.name}</span>
                          {work.note !== undefined && work.note.length > 0 && (
                            <span className={styles.workNote}>· {work.note}</span>
                          )}
                        </Flex>
                        <Flex align="center" gap={8} className={styles.listenRow}>
                          <a
                            href={getWorkYoutubeUrl(composer.name, work)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.listenLink}
                            data-tooltip={
                              hasDirectYoutube
                                ? 'Open curated recording on YouTube'
                                : 'Search recording on YouTube'
                            }
                          >
                            <IconYoutube className={styles.listenIcon} />
                            <span>YouTube</span>
                          </a>
                          <a
                            href={getWorkSpotifyUrl(composer.name, work)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.listenLink}
                            data-tooltip="Search recording on Spotify"
                          >
                            <IconSpotify className={styles.listenIcon} />
                            <span>Spotify</span>
                          </a>
                        </Flex>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className={styles.section}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Movements & Traditions ({composerMovements.length})
              </Text>
              <div className={styles.movementList}>
                {composerMovements.map((movement) => (
                  <div key={movement.id} className={styles.movementBox}>
                    <Flex align="baseline" justify="space-between" gap={8} wrap="wrap">
                      <AppButton
                        variant="unstyled"
                        className={styles.movementLink}
                        data-tooltip={`Filter timeline to ${movement.name}`}
                        onClick={() => onFilterByMovement(movement.id)}
                      >
                        {movement.name}
                      </AppButton>
                      <span className={styles.movementPeriod}>{movement.period}</span>
                    </Flex>
                    {movement.characteristics.length > 0 && (
                      <p className={styles.movementDesc}>{movement.characteristics}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {relatedComposers.length > 0 && (
              <section className={styles.section}>
                <Text variant="kicker" className={styles.sectionTitle}>
                  Related Composers ({relatedComposers.length})
                </Text>
                <div className={styles.relatedGrid}>
                  {relatedComposers.map((related) => (
                    <AppButton
                      key={related.id}
                      variant="unstyled"
                      className={styles.relatedCard}
                      onClick={() => onSelectComposer(related)}
                    >
                      <span className={styles.relatedName}>{related.name}</span>
                      <span className={styles.relatedPeriod}>
                        {formatLifespan(related.born, related.died)} · {related.works.length}{' '}
                        {related.works.length === 1 ? 'work' : 'works'}
                      </span>
                    </AppButton>
                  ))}
                </div>
              </section>
            )}
          </div>
        </>
      )}
    </Drawer>
  );
};

export default AcademicDetailDrawer;
