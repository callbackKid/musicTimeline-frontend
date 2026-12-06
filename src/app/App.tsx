import { ConfigProvider, Layout } from 'antd';
import { useCallback, useLayoutEffect, useState } from 'react';

import { AcademicMusicPage } from '@/pages/academic-music';
import { TimelinePage } from '@/pages/timeline';
import { useTheme } from '@/shared/lib/theme';
import { TooltipLayer } from '@/shared/ui';
import { AppHeader, type ArchiveTab } from '@/widgets/app-header';

import { applyThemeCssVars, getAntdTheme } from './antdTheme';
import ErrorBoundary from './ErrorBoundary';

const readInitialTab = (): ArchiveTab => {
  const params = new URLSearchParams(window.location.search);
  return params.get('tab') === 'academic' ? 'academic' : 'jazz';
};

const App = () => {
  const theme = useTheme();
  const [activeTab, setActiveTab] = useState<ArchiveTab>(() => readInitialTab());

  useLayoutEffect(() => {
    applyThemeCssVars(theme);
  }, [theme]);

  const handleTabChange = useCallback((nextTab: ArchiveTab) => {
    setActiveTab(nextTab);
    const nextSearch = nextTab === 'academic' ? '?tab=academic' : '';
    const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, []);

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <ErrorBoundary>
        <Layout style={{ minHeight: '100vh' }}>
          <AppHeader activeTab={activeTab} onTabChange={handleTabChange} />
          {activeTab === 'jazz' ? <TimelinePage /> : <AcademicMusicPage />}
        </Layout>
        <TooltipLayer />
      </ErrorBoundary>
    </ConfigProvider>
  );
};

export default App;
