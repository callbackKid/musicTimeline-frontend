import { Typography } from 'antd';
import type { ReactNode } from 'react';

import styles from './Text.module.css';

type TextVariant =
  'label' | 'kicker' | 'title' | 'body' | 'secondary' | 'muted' | 'mono' | 'inherit';

type TextProps = {
  variant?: TextVariant;
  level?: 1 | 2 | 3 | 4 | 5;
  paragraph?: boolean;
  className?: string | undefined;
  role?: 'status';
  'aria-hidden'?: boolean;
  'data-tooltip'?: string;
  children: ReactNode;
};

const Text = ({
  variant = 'body',
  level,
  paragraph = false,
  className,
  role,
  'aria-hidden': ariaHidden,
  'data-tooltip': dataTooltip,
  children,
}: TextProps) => {
  const combinedClassName = [styles.text, styles[variant], className]
    .filter((name): name is string => name !== undefined && name.length > 0)
    .join(' ');

  if (level !== undefined) {
    return (
      <Typography.Title
        level={level}
        className={combinedClassName}
        aria-hidden={ariaHidden}
        data-tooltip={dataTooltip}
      >
        {children}
      </Typography.Title>
    );
  }

  if (paragraph) {
    return (
      <Typography.Paragraph
        className={combinedClassName}
        aria-hidden={ariaHidden}
        data-tooltip={dataTooltip}
      >
        {children}
      </Typography.Paragraph>
    );
  }

  return (
    <Typography.Text
      className={combinedClassName}
      role={role}
      aria-hidden={ariaHidden}
      data-tooltip={dataTooltip}
    >
      {children}
    </Typography.Text>
  );
};

export default Text;
