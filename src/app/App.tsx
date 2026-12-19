import { ConfigProvider, Flex } from 'antd';
import {
  Activity,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { TimelinePage } from '@/pages/timeline';
import { ACADEMIC_PERIOD } from '@/shared/lib/academicPeriod';
import { isAcademicDetailPath, TIMELINE_QUERY_KEYS } from '@/shared/lib/archivePaths';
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
const ACADEMIC_QUERY_PREFIX = 'academic-';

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
  if (isAcademicDetailPath(window.location.pathname)) {
    return 'academic';
  }
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'jazz' || tab === 'academic') {
    return tab;
  }
  // Older shared jazz links contain filter parameters without a tab parameter.
  if (Array.from(params.keys()).some((key) => key.startsWith(ACADEMIC_QUERY_PREFIX))) {
    return 'academic';
  }
  return hasJazzFilters(params) ? 'jazz' : 'academic';
};

const getArchiveUrl = (tab: ArchiveTab, academicPath?: string): URL => {
  const url = new URL(window.location.href);
  if (tab === 'jazz') {
    if (isAcademicDetailPath(url.pathname)) {
      url.pathname = '/';
    }
    for (const key of Array.from(url.searchParams.keys())) {
      if (key.startsWith(ACADEMIC_QUERY_PREFIX)) {
        url.searchParams.delete(key);
      }
    }
    url.searchParams.set('tab', tab);
  } else {
    if (academicPath !== undefined) {
      url.pathname = academicPath;
    }
    for (const key of TIMELINE_QUERY_KEYS) {
      url.searchParams.delete(key);
    }
    url.searchParams.delete('country');
    url.searchParams.delete('tab');
  }
  return url;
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
  const lastAcademicPath = useRef('/');
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));
  const [historyRevisions, setHistoryRevisions] = useState<Record<ArchiveTab, number>>({
    academic: 0,
    jazz: 0,
  });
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
    const url = getArchiveUrl(activeTab);
    if (url.href !== window.location.href) {
      window.history.replaceState(null, '', url);
    }
  }, [activeTab]);

  const showTab = useCallback((nextTab: ArchiveTab) => {
    setActiveTab(nextTab);
    setVisitedTabs((previous) =>
      previous.has(nextTab) ? previous : new Set([...previous, nextTab])
    );
  }, []);

  useEffect(() => {
    const restoreArchive = () => {
      const nextTab = readInitialTab();
      // Restore the URL snapshot rather than reusing the retained Activity state.
      setHistoryRevisions((previous) => ({ ...previous, [nextTab]: previous[nextTab] + 1 }));
      showTab(nextTab);
    };
    window.addEventListener('popstate', restoreArchive);
    return () => window.removeEventListener('popstate', restoreArchive);
  }, [showTab]);

  const handleTabChange = useCallback(
    (nextTab: ArchiveTab) => {
      if (nextTab !== activeTab) {
        if (activeTab === 'academic') {
          lastAcademicPath.current = window.location.pathname;
        }
        const academicPath = nextTab === 'academic' ? lastAcademicPath.current : undefined;
        window.history.pushState(null, '', getArchiveUrl(nextTab, academicPath));
        showTab(nextTab);
      }
    },
    [activeTab, showTab]
  );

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
                    {ACADEMIC_PERIOD}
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
                    <ErrorBoundary sectionName="Jazz Timeline">
                      <TimelinePage
                        key={historyRevisions.jazz}
                        isActive={activeTab === 'jazz'}
                        filtersContainer={jazzFiltersContainer}
                        headerContainer={jazzHeaderContainer}
                      />
                    </ErrorBoundary>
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
                        <AcademicMusicPage
                          key={historyRevisions.academic}
                          filtersContainer={academicFiltersContainer}
                        />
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
