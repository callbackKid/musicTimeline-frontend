import { ConfigProvider, Flex, Layout } from 'antd';
import { Activity, lazy, Suspense, useCallback, useLayoutEffect, useState } from 'react';

import { TimelinePage } from '@/pages/timeline';
import { useTheme } from '@/shared/lib/theme';
import { Text, TooltipLayer } from '@/shared/ui';
import {
  AppHeader,
  type ArchiveTab,
  getArchivePanelId,
  getArchiveTabId,
} from '@/widgets/app-header';

import { applyThemeCssVars, getAntdTheme } from './antdTheme';
import ErrorBoundary from './ErrorBoundary';

import styles from './App.module.css';

const AcademicMusicPage = lazy(async () => {
  const { AcademicMusicPage } = await import('@/pages/academic-music');
  return { default: AcademicMusicPage };
});

const readInitialTab = (): ArchiveTab => {
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'academic' ? 'academic' : 'jazz';
};

const App = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<ArchiveTab>(() => readInitialTab());
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));

  useLayoutEffect(() => {
    applyThemeCssVars(theme);
  }, [theme]);

  useLayoutEffect(() => {
    const url = new URL(window.location.href);
    if (activeTab === 'academic') {
      url.searchParams.set('tab', 'academic');
    } else {
      url.searchParams.delete('tab');
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(null, '', url);
    }
  }, [activeTab]);

  const handleTabChange = useCallback((nextTab: ArchiveTab) => {
    setActiveTab(nextTab);
    setVisitedTabs((previous) =>
      previous.has(nextTab) ? previous : new Set([...previous, nextTab])
    );
  }, []);

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <ErrorBoundary>
        <Layout style={{ minHeight: '100vh' }}>
          <AppHeader activeTab={activeTab} onTabChange={handleTabChange} />
          <section
            className={styles.archivePanel}
            id={getArchivePanelId('jazz')}
            role="tabpanel"
            aria-labelledby={getArchiveTabId('jazz')}
            hidden={activeTab !== 'jazz'}
          >
            {visitedTabs.has('jazz') && (
              <Activity mode={activeTab === 'jazz' ? 'visible' : 'hidden'}>
                <TimelinePage />
              </Activity>
            )}
          </section>
          <section
            className={styles.archivePanel}
            id={getArchivePanelId('academic')}
            role="tabpanel"
            aria-labelledby={getArchiveTabId('academic')}
            hidden={activeTab !== 'academic'}
          >
            {visitedTabs.has('academic') && (
              <Activity mode={activeTab === 'academic' ? 'visible' : 'hidden'}>
                <ErrorBoundary sectionName="Academic Timeline">
                  <Suspense
                    fallback={
                      <Flex justify="center" role="status">
                        <Text paragraph>Loading Academic Timeline…</Text>
                      </Flex>
                    }
                  >
                    <AcademicMusicPage />
                  </Suspense>
                </ErrorBoundary>
              </Activity>
            )}
          </section>
        </Layout>
        <TooltipLayer />
      </ErrorBoundary>
    </ConfigProvider>
  );
};

export default App;
