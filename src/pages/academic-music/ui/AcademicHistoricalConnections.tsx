import { Flex } from 'antd';

import { type AcademicComposer, academicConnections } from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';

import styles from './AcademicDetailDrawer.module.css';

const AcademicHistoricalConnections = ({
  composer,
  allComposers,
  onSelectComposer,
}: {
  composer: AcademicComposer;
  allComposers: readonly AcademicComposer[];
  onSelectComposer: (composer: AcademicComposer) => void;
}) => {
  const connections = academicConnections.filter((connection) =>
    connection.composerIds.includes(composer.id)
  );

  if (connections.length === 0) {
    return null;
  }

  return (
    <Flex vertical gap={10}>
      <Text variant="kicker" className={styles.sectionTitle}>
        Historical connections
      </Text>
      {connections.map((connection) => (
        <Flex vertical gap={6} key={connection.title} className={styles.movementBox}>
          <Text variant="title">{connection.title}</Text>
          <Text variant="body" paragraph className={styles.movementDesc}>
            {connection.detail}
          </Text>
          <Text variant="muted">{connection.reference}</Text>
          <Flex wrap="wrap" gap={8}>
            {allComposers
              .filter(
                (candidate) =>
                  candidate.id !== composer.id && connection.composerIds.includes(candidate.id)
              )
              .map((candidate) => (
                <AppButton
                  key={candidate.id}
                  variant="unstyled"
                  className={styles.movementLink}
                  onClick={() => onSelectComposer(candidate)}
                >
                  {candidate.name}
                </AppButton>
              ))}
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
};

export default AcademicHistoricalConnections;
