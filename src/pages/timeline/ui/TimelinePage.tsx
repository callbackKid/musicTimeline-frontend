import { Flex, Layout } from 'antd';
import { lazy, Suspense, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { TIMELINE_QUERY_KEYS } from '@/shared/lib/archivePaths';
import { Text } from '@/shared/ui';

import JazzRegionTabs, { type JazzRegion } from './JazzRegionTabs';

import styles from './TimelinePage.module.css';

const JAZZ_SECTIONS = {
  america: lazy(() => import('./AmericanJazzSection')),
  japan: lazy(() => import('./JapaneseJazzSection')),
  world: lazy(() => import('./WorldJazzSection')),
};

type TimelinePageProps = {
  isActive: boolean;
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const readInitialJazzRegion = (): JazzRegion => {
  const country = new URLSearchParams(window.location.search).get('country');
  return country === 'america' || country === 'world' ? country : 'japan';
};

const TimelinePage = ({ isActive, filtersContainer, headerContainer }: TimelinePageProps) => {
  const [region, setRegion] = useState<JazzRegion>(readInitialJazzRegion);
  const [regionFiltersContainer, setRegionFiltersContainer] = useState<HTMLDivElement | null>(null);
  const JazzSection = JAZZ_SECTIONS[region];

  useEffect(() => {
    const handlePopState = () => {
      setRegion(readInitialJazzRegion());
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (!isActive) {
      return;
    }
    const url = new URL(window.location.href);
    if (url.searchParams.get('tab') !== 'jazz') {
      return;
    }
    url.searchParams.set('country', region);
    if (region !== 'japan') {
      for (const key of TIMELINE_QUERY_KEYS) {
        url.searchParams.delete(key);
      }
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(null, '', url);
    }
  }, [isActive, region]);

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
        <Suspense
          key={region}
          fallback={
            <Flex justify="center" role="status">
              <Text paragraph>Loading Jazz Timeline…</Text>
            </Flex>
          }
        >
          <JazzSection
            filtersContainer={regionFiltersContainer}
            headerContainer={headerContainer}
          />
        </Suspense>
      </Layout.Content>
    </Layout>
  );
};

export default TimelinePage;
