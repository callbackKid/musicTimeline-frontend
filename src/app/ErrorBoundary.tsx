import { Button } from 'antd';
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
        <main className={styles.fallback} role="alert">
          <div className={styles.card}>
            <p className={styles.kicker}>ARCHIVE ERROR</p>
            <h1 className={styles.title}>Something went wrong rendering the timeline</h1>
            <p className={styles.copy}>
              An unexpected error interrupted this view. Reload the page to restore the archive.
            </p>
            <Button type="primary" onClick={this.handleReload}>
              Reload timeline
            </Button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
