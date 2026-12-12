import { Card, Flex } from 'antd';
import type { CSSProperties } from 'react';

import {
  ACADEMIC_TRADITION_LABELS,
  type AcademicComposer,
  formatLifespan,
  getMovementById,
} from '@/entities/academic-movements';
import { AppButton, DirectLinkControls, Text } from '@/shared/ui';

import styles from './AcademicComposersGrid.module.css';

const CARD_BODY_STYLE: CSSProperties = {
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-start',
  height: '100%',
};

type AcademicComposersGridProps = {
  composers: AcademicComposer[];
  onSelectComposer: (composer: AcademicComposer, workId?: string | null) => void;
};

const AcademicComposersGrid = ({ composers, onSelectComposer }: AcademicComposersGridProps) => (
  <div className={styles.cardsGrid}>
    {composers.map((composer) => {
      const primaryMovement = getMovementById(composer.primaryMovementId);
      return (
        <Card
          key={composer.id}
          className={styles.composerCard ?? ''}
          style={{ '--composer-accent': primaryMovement.accentColor }}
          styles={{ body: CARD_BODY_STYLE }}
        >
          <AppButton
            variant="unstyled"
            className={styles.cardTrigger}
            onClick={() => {
              onSelectComposer(composer);
            }}
            aria-label={`Inspect ${composer.name}`}
          >
            <Flex align="center" justify="space-between" gap={8} className={styles.cardTop}>
              <Text variant="mono" className={styles.cardLifespan}>
                {formatLifespan(composer.born, composer.died)} · {composer.nationality}
              </Text>
              <Text variant="mono" className={styles.traditionTag}>
                {ACADEMIC_TRADITION_LABELS[composer.tradition]}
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
            {composer.works.map((work) => (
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
                    onSelectComposer(composer, work.id);
                  }}
                >
                  <Text variant="mono" className={styles.cardWorkYear}>
                    {work.year}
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

export default AcademicComposersGrid;
