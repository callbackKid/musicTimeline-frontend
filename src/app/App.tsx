import { ConfigProvider } from 'antd';
import { useLayoutEffect } from 'react';

import { TimelinePage } from '@/pages/timeline';
import { useTheme } from '@/shared/lib/theme';
import TooltipLayer from '@/shared/ui/TooltipLayer';

import { applyThemeCssVars, getAntdTheme } from './antdTheme';
import ErrorBoundary from './ErrorBoundary';

const App = () => {
  const theme = useTheme();

  useLayoutEffect(() => {
    applyThemeCssVars(theme);
  }, [theme]);

  return (
    <ConfigProvider theme={getAntdTheme(theme)}>
      <ErrorBoundary>
        <TimelinePage />
        <TooltipLayer />
      </ErrorBoundary>
    </ConfigProvider>
  );
};

export default App;
