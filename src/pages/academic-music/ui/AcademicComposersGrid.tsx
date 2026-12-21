import { Card, Flex } from 'antd';
import type { CSSProperties } from 'react';

import {
  type AcademicComposer,
  type AcademicMovement,
  type AcademicMovementId,
  formatLifespan,
  getMovementById,
  getWorkTimelineDateLabel,
  workBelongsToMovement,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import DirectLinkControls from '@/shared/ui/DirectLinkControls';

import type { GroupedComposerSection } from '../model/types';

import styles from './AcademicComposersGrid.module.css';

const CARD_BODY_STYLE: CSSProperties = {
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  height: '100%',
};

type AcademicComposersGridProps = {
  sections: GroupedComposerSection[];
  onSelectComposer: (
    composer: AcademicComposer,
    workId?: string | null,
    movementId?: AcademicMovementId
  ) => void;
};

const AcademicComposersGrid = ({ sections, onSelectComposer }: AcademicComposersGridProps) => {
  const renderCards = (composers: AcademicComposer[], movement?: AcademicMovement) => (
    <div className={styles.cardsGrid}>
      {composers.map((composer) => {
        const cardMovement = movement ?? getMovementById(composer.primaryMovementId);
        const works =
          movement === undefined
            ? composer.works
            : composer.works.filter((work) => workBelongsToMovement(work, movement.id));
        return (
          <Card
            key={composer.id}
            className={styles.composerCard ?? ''}
            style={{ '--composer-accent': cardMovement.accentColor }}
            styles={{ body: CARD_BODY_STYLE }}
          >
            <AppButton
              variant="unstyled"
              className={styles.cardTrigger}
              onClick={() => {
                onSelectComposer(composer, null, movement?.id);
              }}
              aria-label={`Inspect ${composer.name}`}
            >
              <Flex align="center" justify="space-between" gap={8} className={styles.cardTop}>
                <Text variant="mono" className={styles.cardLifespan}>
                  {formatLifespan(composer.born, composer.died)} · {composer.nationality}
                </Text>
                <Text variant="mono" className={styles.countryTag}>
                  {composer.country}
                </Text>
              </Flex>
              <Text variant="title" level={2} className={styles.cardTitle}>
                {composer.name}
              </Text>
              <Text variant="secondary" paragraph className={styles.cardSummary}>
                {composer.summary}
              </Text>
            </AppButton>

            <Flex vertical gap={6} className={styles.cardWorkList}>
              {works.map((work) => (
                <Flex
                  key={work.id}
                  align="center"
                  justify="space-between"
                  gap={8}
                  className={styles.cardWorkRow}
                >
                  <AppButton
                    variant="unstyled"
                    className={styles.cardWorkTrigger}
                    onClick={() => {
                      onSelectComposer(composer, work.id, movement?.id);
                    }}
                  >
                    <Text variant="mono" className={styles.cardWorkYear}>
                      {getWorkTimelineDateLabel(work)}
                    </Text>
                    <Text variant="inherit" className={styles.cardWorkTitle}>
                      {work.title}
                    </Text>
                  </AppButton>
                  <DirectLinkControls
                    itemKey={`academic:${work.id}`}
                    itemLabel={`${composer.name} — ${work.title}`}
                    catalogYoutubeUrl={work.youtubeUrl}
                    catalogSpotifyUrl={work.spotifyUrl}
                    searchQuery={`${composer.name} ${work.title}`}
                    compact
                  />
                </Flex>
              ))}
            </Flex>
          </Card>
        );
      })}
    </div>
  );

  return (
    <Flex vertical gap={24} className={styles.sectionsList}>
      {sections.map((section) => (
        <section key={section.id} className={styles.sectionBlock} aria-label={section.label}>
          <Flex align="center" justify="space-between" gap={8} className={styles.sectionHeader}>
            <Text variant="mono" className={styles.sectionTitle}>
              {section.label}
            </Text>
            <Text variant="mono" className={styles.sectionCount}>
              {section.composers.length}
            </Text>
          </Flex>

          {section.subgroups !== undefined ? (
            <Flex vertical gap={18} className={styles.subgroupsList}>
              {section.subgroups.map((subgroup) => (
                <div
                  key={subgroup.id}
                  className={styles.subgroupBlock}
                  role="group"
                  aria-label={`${section.label} — ${subgroup.label}`}
                >
                  <Flex
                    align="center"
                    justify="space-between"
                    gap={8}
                    className={styles.subgroupHeader}
                  >
                    <Text variant="mono" className={styles.subgroupTitle}>
                      {subgroup.label}
                    </Text>
                    <Text variant="mono" className={styles.sectionCount}>
                      {subgroup.composers.length}
                    </Text>
                  </Flex>
                  {renderCards(subgroup.composers, subgroup.movement ?? section.movement)}
                </div>
              ))}
            </Flex>
          ) : (
            renderCards(section.composers, section.movement)
          )}
        </section>
      ))}
    </Flex>
  );
};

export default AcademicComposersGrid;
