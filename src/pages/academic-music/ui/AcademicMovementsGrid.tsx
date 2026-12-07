import { Card, Flex } from 'antd';
import type { CSSProperties } from 'react';

import {
  type AcademicComposer,
  type AcademicMovement,
  getWorksForMovement,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';

import styles from './AcademicMovementsGrid.module.css';

const CARD_BODY_STYLE: CSSProperties = {
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%',
};

type AcademicMovementsGridProps = {
  movements: AcademicMovement[];
  composers: AcademicComposer[];
  onSelectComposer: (composer: AcademicComposer, workId?: string | null) => void;
};

const AcademicMovementsGrid = ({
  movements,
  composers,
  onSelectComposer,
}: AcademicMovementsGridProps) => (
  <div className={styles.cardsGrid}>
    {movements.map((movement) => {
      const movementWorks = getWorksForMovement(composers, movement.id);
      return (
        <Card
          key={movement.id}
          className={styles.movementCard}
          style={{ '--composer-accent': movement.accentColor } as CSSProperties}
          styles={{ body: CARD_BODY_STYLE }}
        >
          <Flex vertical gap={6} className={styles.movementHeader}>
            <Text variant="mono" className={styles.cardPeriod}>
              {movement.period}
            </Text>
            <Text variant="title" level={2} className={styles.cardTitle}>
              {movement.name}
            </Text>
            <Text variant="secondary" paragraph className={styles.cardSummary}>
              {movement.characteristics}
            </Text>
          </Flex>

          <Flex wrap="wrap" gap={6} className={styles.movementWorks}>
            {movementWorks.map(({ composer, work }) => (
              <AppButton
                key={work.id}
                variant="pill"
                className={styles.workChip}
                data-tooltip={`${work.year} · ${composer.name} — ${work.title}`}
                onClick={() => onSelectComposer(composer, work.id)}
              >
                <Text variant="mono" className={styles.workChipYear}>
                  {work.year}
                </Text>
                <Text variant="inherit" className={styles.workChipComposer}>
                  {composer.name}
                </Text>
                <Text variant="inherit" className={styles.workChipTitle}>
                  {work.title}
                </Text>
              </AppButton>
            ))}
          </Flex>
        </Card>
      );
    })}
  </div>
);

export default AcademicMovementsGrid;
