import { ConfigProvider } from 'antd';

import { TimelinePage } from '@/pages/timeline';
import { useTheme } from '@/shared/lib/theme';
import TooltipLayer from '@/shared/ui/TooltipLayer';

import { getAntdTheme } from './antdTheme';
import ErrorBoundary from './ErrorBoundary';

const App = () => {
  const theme = useTheme();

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
