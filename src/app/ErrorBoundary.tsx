import { Button, Flex, Layout, Typography } from 'antd';
import { Component, type ErrorInfo, type ReactNode } from 'react';

import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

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
            <Typography.Paragraph className={styles.kicker}>ARCHIVE ERROR</Typography.Paragraph>
            <Typography.Title level={1} className={styles.title}>
              Something went wrong rendering the timeline
            </Typography.Title>
            <Typography.Paragraph className={styles.copy}>
              An unexpected error interrupted this view. Reload the page to restore the archive.
            </Typography.Paragraph>
            <Button type="primary" onClick={this.handleReload}>
              Reload timeline
            </Button>
          </Flex>
        </Layout.Content>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
