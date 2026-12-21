import { Drawer, Flex } from 'antd';
import { useEffect, useRef } from 'react';

import {
  type AcademicComposer,
  type AcademicMovementId,
  type AcademicWork,
  formatLifespan,
  getMovementById,
  getRelatedComposersByMovement,
  getWorkTimelineDateLabel,
} from '@/entities/academic-movements';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import DirectLinkControls from '@/shared/ui/DirectLinkControls';

import AcademicHistoricalConnections from './AcademicHistoricalConnections';
import AcademicWorkPermalink from './AcademicWorkPermalink';

import styles from './AcademicDetailDrawer.module.css';

type AcademicDetailDrawerProps = {
  composer: AcademicComposer | null;
  highlightedWorkId: string | null;
  allComposers: readonly AcademicComposer[];
  onClose: () => void;
  onSelectComposer: (composer: AcademicComposer) => void;
  onSelectWork: (composer: AcademicComposer, work: AcademicWork) => void;
  onFilterByMovement: (movementId: AcademicMovementId) => void;
};

const AcademicDetailDrawer = ({
  composer,
  highlightedWorkId,
  allComposers,
  onClose,
  onSelectComposer,
  onSelectWork,
  onFilterByMovement,
}: AcademicDetailDrawerProps) => {
  const highlightedWork = useRef<HTMLDivElement>(null);
  const revealHighlightedWork = () =>
    highlightedWork.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' });

  useEffect(() => {
    revealHighlightedWork();
  }, [composer, highlightedWorkId]);

  const primaryMovement = composer !== null ? getMovementById(composer.primaryMovementId) : null;
  const composerMovements =
    composer !== null ? composer.movementIds.map((id) => getMovementById(id)) : [];
  const relatedComposers =
    composer !== null ? getRelatedComposersByMovement(allComposers, composer) : [];
  const obiStyle =
    primaryMovement !== null ? { '--obi-accent': primaryMovement.accentColor } : undefined;

  return (
    <Drawer
      open={composer !== null}
      onClose={onClose}
      afterOpenChange={(isOpen) => {
        if (isOpen) {
          revealHighlightedWork();
        }
      }}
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

          <Flex className={styles.obiHero} style={obiStyle}>
            <Flex
              vertical
              align="center"
              justify="space-between"
              gap={12}
              className={styles.obiStrip}
            >
              <Text variant="mono" className={styles.obiSpan}>
                {formatLifespan(composer.born, composer.died)}
              </Text>
              <Text variant="mono" className={styles.obiEra}>
                {composer.country}
              </Text>
            </Flex>
            <Flex vertical gap={8} className={styles.obiMain}>
              <Text variant="mono" paragraph className={styles.obiPeriod}>
                {composer.nationality} · {primaryMovement.name}
              </Text>
              <Text variant="title" level={2} className={styles.obiTitle}>
                {composer.name}
              </Text>
            </Flex>
          </Flex>

          <Flex vertical gap={24} className={styles.body}>
            <Flex vertical gap={10}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Profile
              </Text>
              <Text variant="body" paragraph className={styles.summary}>
                {composer.summary}
              </Text>
            </Flex>

            <Flex vertical gap={10}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Works ({composer.works.length})
              </Text>
              <Flex vertical gap={8}>
                {composer.works.map((work) => {
                  const movementNames = [work.movementId, ...(work.relatedMovementIds ?? [])].map(
                    (id) => getMovementById(id).name
                  );
                  const isHighlighted = highlightedWorkId === work.id;
                  return (
                    <Flex
                      key={work.id}
                      ref={isHighlighted ? highlightedWork : undefined}
                      align="flex-start"
                      gap={12}
                      className={joinClasses(
                        styles.workItem,
                        isHighlighted && styles.workItemHighlighted
                      )}
                    >
                      <Text variant="mono" className={styles.workYear}>
                        {getWorkTimelineDateLabel(work)}
                      </Text>
                      <Flex vertical gap={4} className={styles.workInfo}>
                        <AcademicWorkPermalink
                          composer={composer}
                          work={work}
                          onSelectWork={() => onSelectWork(composer, work)}
                        />
                        <Text variant="secondary">
                          Lead instrument or forces · {work.leadInstrument}
                        </Text>
                        <Flex align="center" gap={6} wrap="wrap">
                          <Text variant="secondary" className={styles.workMovement}>
                            {movementNames.join(' · ')}
                            {work.genre !== undefined && ` · ${work.genre}`}
                          </Text>
                          {work.note !== undefined && work.note.length > 0 && (
                            <Text variant="muted" className={styles.workNote}>
                              · {work.note}
                            </Text>
                          )}
                        </Flex>
                        {work.reference !== undefined && (
                          <Text variant="muted">{work.reference}</Text>
                        )}
                        <DirectLinkControls
                          itemKey={`academic:${work.id}`}
                          itemLabel={`${composer.name} — ${work.title}`}
                          catalogYoutubeUrl={work.youtubeUrl}
                          catalogSpotifyUrl={work.spotifyUrl}
                          searchQuery={`${composer.name} ${work.title}`}
                        />
                      </Flex>
                    </Flex>
                  );
                })}
              </Flex>
            </Flex>

            <Flex vertical gap={10}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Movements ({composerMovements.length})
              </Text>
              <Flex vertical gap={8}>
                {composerMovements.map((movement) => (
                  <Flex vertical gap={6} key={movement.id} className={styles.movementBox}>
                    <Flex align="baseline" justify="space-between" gap={8} wrap="wrap">
                      <AppButton
                        variant="unstyled"
                        className={styles.movementLink}
                        data-tooltip={`Filter timeline to ${movement.name}`}
                        onClick={() => {
                          onFilterByMovement(movement.id);
                        }}
                      >
                        {movement.name}
                      </AppButton>
                      <Text variant="mono" className={styles.movementPeriod}>
                        {movement.period}
                      </Text>
                    </Flex>
                    {movement.characteristics.length > 0 && (
                      <Text variant="secondary" paragraph className={styles.movementDesc}>
                        {movement.characteristics}
                      </Text>
                    )}
                  </Flex>
                ))}
              </Flex>
            </Flex>

            <AcademicHistoricalConnections
              composer={composer}
              allComposers={allComposers}
              onSelectComposer={onSelectComposer}
            />

            {relatedComposers.length > 0 && (
              <Flex vertical gap={10}>
                <Text variant="kicker" className={styles.sectionTitle}>
                  Composers sharing a movement ({relatedComposers.length})
                </Text>
                <div className={styles.relatedGrid}>
                  {relatedComposers.map((related) => (
                    <AppButton
                      key={related.id}
                      variant="unstyled"
                      className={styles.relatedCard}
                      onClick={() => {
                        onSelectComposer(related);
                      }}
                    >
                      <Text variant="title" className={styles.relatedName}>
                        {related.name}
                      </Text>
                      <Text variant="muted" className={styles.relatedPeriod}>
                        {formatLifespan(related.born, related.died)} · {related.works.length}{' '}
                        {related.works.length === 1 ? 'work' : 'works'}
                      </Text>
                    </AppButton>
                  ))}
                </div>
              </Flex>
            )}
          </Flex>
        </>
      )}
    </Drawer>
  );
};

export default AcademicDetailDrawer;
