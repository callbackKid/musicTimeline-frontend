import { Layout } from 'antd';
import { useState } from 'react';
import { createPortal } from 'react-dom';

import AmericanJazzSection from './AmericanJazzSection';
import JapaneseJazzSection from './JapaneseJazzSection';
import JazzRegionTabs, { type JazzRegion } from './JazzRegionTabs';

import styles from './TimelinePage.module.css';

type TimelinePageProps = {
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const TimelinePage = ({ filtersContainer, headerContainer }: TimelinePageProps) => {
  const [region, setRegion] = useState<JazzRegion>('japan');
  const [regionFiltersContainer, setRegionFiltersContainer] = useState<HTMLDivElement | null>(null);

  return (
    <Layout className={styles.shell}>
      {filtersContainer !== null &&
        createPortal(
          <>
            <JazzRegionTabs region={region} onRegionChange={setRegion} />
            <div ref={setRegionFiltersContainer} />
          </>,
          filtersContainer
        )}
      <Layout.Content className={styles.stage}>
        {region === 'japan' ? (
          <JapaneseJazzSection
            filtersContainer={regionFiltersContainer}
            headerContainer={headerContainer}
          />
        ) : (
          <AmericanJazzSection
            filtersContainer={regionFiltersContainer}
            headerContainer={headerContainer}
          />
        )}
      </Layout.Content>
    </Layout>
  );
};

export default TimelinePage;
