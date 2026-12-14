import { ConfigProvider, Flex } from 'antd';
import {
  Activity,
  lazy,
  Suspense,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { TIMELINE_QUERY_KEYS } from '@/features/timeline-filters';
import { TimelinePage } from '@/pages/timeline';
import { load, save } from '@/shared/lib/storage';
import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { AppButton, Text, TooltipLayer } from '@/shared/ui';
import {
  IconDarkTheme,
  IconLightTheme,
  IconSidebarClose,
  IconSidebarOpen,
} from '@/shared/ui/icons';
import {
  AppSidebar,
  type ArchiveTab,
  getArchivePanelId,
  getArchiveTabId,
} from '@/widgets/app-sidebar';

import { applyThemeCssVars, getAntdTheme } from './antdTheme';
import ErrorBoundary from './ErrorBoundary';

import styles from './App.module.css';

const SIDEBAR_STORAGE_KEY = 'music-timeline:sidebar-open';
const MOBILE_MEDIA_QUERY = '(max-width: 760px)';

const isMobileViewport = (): boolean => window.matchMedia(MOBILE_MEDIA_QUERY).matches;

const subscribeToViewport = (listener: () => void): (() => void) => {
  const query = window.matchMedia(MOBILE_MEDIA_QUERY);
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};

const AcademicMusicPage = lazy(async () => {
  const { AcademicMusicPage } = await import('@/pages/academic-music');
  return { default: AcademicMusicPage };
});

const hasJazzFilters = (params: URLSearchParams): boolean =>
  TIMELINE_QUERY_KEYS.some((key) => params.has(key));

const readInitialTab = (): ArchiveTab => {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'jazz' || tab === 'academic') {
    return tab;
  }
  // Older shared jazz links contain filter parameters without a tab parameter.
  return hasJazzFilters(params) ? 'jazz' : 'academic';
};

const readInitialSidebarExpanded = (): boolean => {
  if (isMobileViewport()) {
    return false;
  }
  const stored = load(SIDEBAR_STORAGE_KEY);
  if (stored === 'false') {
    return false;
  }
  if (stored === 'true') {
    return true;
  }
  return true;
};

const App = () => {
  const theme = useTheme();
  const sidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const isMobile = useSyncExternalStore(subscribeToViewport, isMobileViewport);
  const [activeTab, setActiveTab] = useState<ArchiveTab>(() => readInitialTab());
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(readInitialSidebarExpanded);
  const isSidebarModal = isMobile && isSidebarExpanded;
  const [jazzFiltersContainer, setJazzFiltersContainer] = useState<HTMLDivElement | null>(null);
  const [jazzHeaderContainer, setJazzHeaderContainer] = useState<HTMLDivElement | null>(null);
  const [academicFiltersContainer, setAcademicFiltersContainer] = useState<HTMLDivElement | null>(
    null
  );

  useLayoutEffect(() => {
    applyThemeCssVars(theme);
  }, [theme]);

  useLayoutEffect(() => {
    const url = new URL(window.location.href);
    if (activeTab === 'jazz' || hasJazzFilters(url.searchParams)) {
      url.searchParams.set('tab', activeTab);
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

  const setSidebarOpen = useCallback((nextOpen: boolean) => {
    setIsSidebarExpanded(nextOpen);
    if (!isMobileViewport()) {
      save(SIDEBAR_STORAGE_KEY, String(nextOpen));
    }
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setSidebarOpen(!isSidebarExpanded);
  }, [isSidebarExpanded, setSidebarOpen]);

  const handleCloseSidebar = useCallback(() => {
    setSidebarOpen(false);
    if (isMobileViewport()) {
      window.requestAnimationFrame(() => sidebarToggleRef.current?.focus());
    }
  }, [setSidebarOpen]);

  const sidebarToggleLabel = isSidebarExpanded ? 'Hide sidebar' : 'Show sidebar and filters';
  const nextThemeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <ErrorBoundary>
        <div className={styles.appShell}>
          <header className={styles.pageHeader} inert={isSidebarModal}>
            <div className={styles.pageHeaderInner}>
              <AppButton
                ref={sidebarToggleRef}
                className={styles.sidebarToggleBtn}
                aria-controls={sidebarId}
                aria-expanded={isSidebarExpanded}
                aria-label={sidebarToggleLabel}
                data-tooltip={sidebarToggleLabel}
                onClick={handleToggleSidebar}
                icon={
                  isSidebarExpanded ? (
                    <IconSidebarClose className={styles.toggleIcon} />
                  ) : (
                    <IconSidebarOpen className={styles.toggleIcon} />
                  )
                }
              />

              {activeTab === 'jazz' && (
                <Text variant="title" level={1} className={styles.srOnly}>
                  Japanese Jazz Timeline
                </Text>
              )}

              <div
                ref={setJazzHeaderContainer}
                className={styles.headerCenter}
                hidden={activeTab !== 'jazz'}
              />

              {activeTab === 'academic' && (
                <Flex align="baseline" gap={10} className={styles.academicTitleGroup}>
                  <Text variant="title" level={1} className={styles.title}>
                    Academic Music Timeline
                  </Text>
                  <Text variant="mono" className={styles.periodTag}>
                    1890–2023
                  </Text>
                </Flex>
              )}

              <AppButton
                className={styles.themeBtn}
                onClick={toggleTheme}
                aria-label={nextThemeLabel}
                data-tooltip={nextThemeLabel}
                icon={
                  theme === 'dark' ? (
                    <IconLightTheme className={styles.headerIcon} />
                  ) : (
                    <IconDarkTheme className={styles.headerIcon} />
                  )
                }
              />
            </div>
          </header>

          <div className={styles.archiveLayout} data-expanded={isSidebarExpanded}>
            <AppSidebar
              sidebarId={sidebarId}
              activeTab={activeTab}
              onTabChange={handleTabChange}
              isExpanded={isSidebarExpanded}
              isModal={isSidebarModal}
              onClose={handleCloseSidebar}
            >
              <div ref={setJazzFiltersContainer} hidden={activeTab !== 'jazz'} />
              <div ref={setAcademicFiltersContainer} hidden={activeTab !== 'academic'} />
            </AppSidebar>

            <div className={styles.archiveContent} inert={isSidebarModal}>
              <section
                className={styles.archivePanel}
                id={getArchivePanelId('jazz')}
                role="tabpanel"
                aria-labelledby={getArchiveTabId('jazz')}
                hidden={activeTab !== 'jazz'}
              >
                {visitedTabs.has('jazz') && (
                  <Activity mode={activeTab === 'jazz' ? 'visible' : 'hidden'}>
                    <TimelinePage
                      filtersContainer={jazzFiltersContainer}
                      headerContainer={jazzHeaderContainer}
                    />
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
                        <AcademicMusicPage filtersContainer={academicFiltersContainer} />
                      </Suspense>
                    </ErrorBoundary>
                  </Activity>
                )}
              </section>
            </div>
          </div>
        </div>
        <TooltipLayer />
      </ErrorBoundary>
    </ConfigProvider>
  );
};

export default App;
