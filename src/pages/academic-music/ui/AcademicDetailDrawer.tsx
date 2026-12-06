import { Drawer, Flex } from 'antd';
import type { CSSProperties } from 'react';

import {
  ACADEMIC_ERA_LABELS,
  type AcademicMovement,
  getRelatedMovementsByComposer,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';

import styles from './AcademicDetailDrawer.module.css';

type AcademicDetailDrawerProps = {
  movement: AcademicMovement | null;
  allMovements: AcademicMovement[];
  onClose: () => void;
  onSelectMovement: (movement: AcademicMovement) => void;
  onFilterByComposer: (composer: string) => void;
};

const AcademicDetailDrawer = ({
  movement,
  allMovements,
  onClose,
  onSelectMovement,
  onFilterByComposer,
}: AcademicDetailDrawerProps) => {
  const relatedMovements =
    movement !== null ? getRelatedMovementsByComposer(allMovements, movement) : [];
  const obiStyle =
    movement !== null ? ({ '--obi-accent': movement.accentColor } as CSSProperties) : undefined;

  return (
    <Drawer
      open={movement !== null}
      onClose={onClose}
      placement="right"
      closable={false}
      aria-label={movement !== null ? `${movement.name} program notes` : 'Program notes'}
      styles={{
        wrapper: { width: 'min(480px, 100vw)' },
        header: { display: 'none' },
        body: { padding: 0 },
      }}
    >
      {movement !== null && (
        <>
          <Flex align="center" justify="space-between" className={styles.topBar}>
            <Text variant="kicker">PROGRAM NOTES</Text>
            <AppButton
              size="small"
              onClick={onClose}
              aria-label="Close program notes"
              data-tooltip="Close (Esc)"
            >
              Close ✕
            </AppButton>
          </Flex>

          <div className={styles.obiHero} style={obiStyle}>
            <div className={styles.obiStrip}>
              <span className={styles.obiSpan}>
                {movement.startYear}–{movement.endYear}
              </span>
              <span className={styles.obiEra}>{ACADEMIC_ERA_LABELS[movement.era]}</span>
            </div>
            <div className={styles.obiMain}>
              <p className={styles.obiPeriod}>{movement.period}</p>
              <h2 className={styles.obiTitle}>{movement.name}</h2>
            </div>
          </div>

          <div className={styles.body}>
            <section className={styles.section}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Key Characteristics
              </Text>
              <Text variant="body" paragraph className={styles.characteristics}>
                {movement.characteristics}
              </Text>
            </section>

            <section className={styles.section}>
              <Text variant="kicker" className={styles.sectionTitle}>
                Major Figures & Works ({movement.works.length})
              </Text>
              <ul className={styles.workList}>
                {movement.works.map((work) => (
                  <li key={`${work.composer}-${work.title}`} className={styles.workItem}>
                    <span className={styles.workYear}>{work.year}</span>
                    <div className={styles.workInfo}>
                      <span className={styles.workTitle}>{work.title}</span>
                      <Flex align="center" gap={8} wrap="wrap">
                        <AppButton
                          variant="unstyled"
                          className={styles.composerLink}
                          data-tooltip={`Filter timeline to ${work.composer}`}
                          onClick={() => onFilterByComposer(work.composer)}
                        >
                          {work.composer}
                        </AppButton>
                        {work.note !== undefined && work.note.length > 0 && (
                          <span className={styles.workNote}>· {work.note}</span>
                        )}
                      </Flex>
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {relatedMovements.length > 0 && (
              <section className={styles.section}>
                <Text variant="kicker" className={styles.sectionTitle}>
                  Shared Composers Appear In ({relatedMovements.length})
                </Text>
                <div className={styles.relatedGrid}>
                  {relatedMovements.map((related) => (
                    <AppButton
                      key={related.id}
                      variant="unstyled"
                      className={styles.relatedCard}
                      onClick={() => onSelectMovement(related)}
                    >
                      <span className={styles.relatedName}>{related.name}</span>
                      <span className={styles.relatedPeriod}>{related.period}</span>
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
