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
} from 'react';

import type { AdditionArchive } from '@/pages/new-additions';
import { TimelinePage } from '@/pages/timeline';
import { ACADEMIC_PERIOD } from '@/shared/lib/academicPeriod';
import { save } from '@/shared/lib/storage';
import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { isMobileViewport, useIsMobileViewport } from '@/shared/lib/useIsMobileViewport';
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
import {
  getArchiveUrl,
  readInitialSidebarExpanded,
  readInitialTab,
  SIDEBAR_STORAGE_KEY,
} from './archiveNavigation';
import ErrorBoundary from './ErrorBoundary';

import styles from './App.module.css';

const AcademicMusicPage = lazy(async () => {
  const { AcademicMusicPage } = await import('@/pages/academic-music');
  return { default: AcademicMusicPage };
});

const NewAdditionsPage = lazy(async () => {
  const { NewAdditionsPage } = await import('@/pages/new-additions');
  return { default: NewAdditionsPage };
});

const App = () => {
  const theme = useTheme();
  const sidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const isMobile = useIsMobileViewport();
  const [activeTab, setActiveTab] = useState<ArchiveTab>(() => readInitialTab());
  const lastAcademicPath = useRef('/');
  const [visitedTabs, setVisitedTabs] = useState(() => new Set([activeTab]));
  const [historyRevisions, setHistoryRevisions] = useState<Record<ArchiveTab, number>>({
    academic: 0,
    jazz: 0,
    new: 0,
  });
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(readInitialSidebarExpanded);
  const isSidebarModal = isMobile && isSidebarExpanded;
  const [jazzFiltersContainer, setJazzFiltersContainer] = useState<HTMLDivElement | null>(null);
  const [jazzHeaderContainer, setJazzHeaderContainer] = useState<HTMLDivElement | null>(null);
  const [academicFiltersContainer, setAcademicFiltersContainer] = useState<HTMLDivElement | null>(
    null
  );
  const [newFiltersContainer, setNewFiltersContainer] = useState<HTMLDivElement | null>(null);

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

  const handleOpenAdditionArchive = useCallback(
    (archive: AdditionArchive) => {
      if (archive === 'academic') {
        handleTabChange('academic');
        return;
      }
      const country = archive === 'american-jazz' ? 'america' : 'japan';
      window.history.pushState(null, '', getArchiveUrl('jazz', undefined, country));
      setHistoryRevisions((previous) => ({ ...previous, jazz: previous.jazz + 1 }));
      showTab('jazz');
    },
    [handleTabChange, showTab]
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
                  Jazz Timeline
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

              {activeTab === 'new' && (
                <Flex align="baseline" gap={10} className={styles.academicTitleGroup}>
                  <Text variant="title" level={1} className={styles.title}>
                    New Additions
                  </Text>
                  <Text variant="mono" className={styles.periodTag}>
                    Artists · Albums · Works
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
              <div ref={setNewFiltersContainer} hidden={activeTab !== 'new'} />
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
              <section
                className={styles.archivePanel}
                id={getArchivePanelId('new')}
                role="tabpanel"
                aria-labelledby={getArchiveTabId('new')}
                hidden={activeTab !== 'new'}
              >
                {visitedTabs.has('new') && (
                  <Activity mode={activeTab === 'new' ? 'visible' : 'hidden'}>
                    <ErrorBoundary sectionName="New Additions">
                      <Suspense
                        fallback={
                          <Flex justify="center" role="status">
                            <Text paragraph>Loading New Additions…</Text>
                          </Flex>
                        }
                      >
                        <NewAdditionsPage
                          key={historyRevisions.new}
                          filtersContainer={newFiltersContainer}
                          onOpenArchive={handleOpenAdditionArchive}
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
