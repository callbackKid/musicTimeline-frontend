import { Flex, Layout } from 'antd';
import { Component, type ErrorInfo, type ReactNode } from 'react';

import { AppButton, Text } from '@/shared/ui';

import styles from './ErrorBoundary.module.css';

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  hasError: boolean;
};

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info.componentStack);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <Layout.Content className={styles.fallback} role="alert">
          <Flex vertical align="center" className={styles.card}>
            <Text variant="kicker" paragraph className={styles.kicker}>
              ARCHIVE ERROR
            </Text>
            <Text variant="title" level={1} className={styles.title}>
              Something went wrong rendering the timeline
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
