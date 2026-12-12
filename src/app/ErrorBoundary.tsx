import { Flex, Layout } from 'antd';
import { Component, type ErrorInfo, type ReactNode } from 'react';

import { AppButton, Text } from '@/shared/ui';

import styles from './ErrorBoundary.module.css';

type ErrorBoundaryProps = {
  children: ReactNode;
  sectionName?: string;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      const { sectionName } = this.props;
      return (
        <Layout.Content
          className={sectionName === undefined ? styles.fallback : styles.sectionFallback}
          role="alert"
        >
          <Flex vertical align="center" className={styles.card}>
            <Text variant="kicker" paragraph className={styles.kicker}>
              ARCHIVE ERROR
            </Text>
            <Text
              variant="title"
              level={sectionName === undefined ? 1 : 2}
              className={styles.title}
            >
              {sectionName === undefined
                ? 'Something went wrong rendering the timeline'
                : `${sectionName} is unavailable`}
            </Text>
            <Text variant="secondary" paragraph className={styles.copy}>
              An unexpected error interrupted this view. Reload the page to restore the archive.
            </Text>
            <AppButton variant="primary" onClick={this.handleReload}>
              Reload timeline
            </AppButton>
          </Flex>
        </Layout.Content>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
