import 'react';

declare module 'react' {
  // Allow CSS custom properties (`--token`) directly on inline style objects without casts.
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}
