import { Button, Flex, Layout, Segmented, Typography } from 'antd';

import type { GroupByCriterion, LayoutOrientation } from '@/features/timeline-filters';
import { toggleTheme, useTheme } from '@/shared/lib/theme';

import styles from './TimelinePage.module.css';

interface HeaderProps {
  groupBy: GroupByCriterion;
  orientation: LayoutOrientation;
  onOrientationChange: (orientation: LayoutOrientation) => void;
}

const Header = ({ groupBy, orientation, onOrientationChange }: HeaderProps) => {
  const theme = useTheme();
  const nextThemeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <Layout.Header className={styles.masthead}>
      <Flex
        align="flex-end"
        justify="space-between"
        gap={24}
        wrap="wrap"
        className={styles.mastheadInner}
      >
        <Typography.Title level={1} className={styles.title}>
          Japanese Jazz Timeline
        </Typography.Title>
        <Flex align="center" gap={12} wrap="wrap" className={styles.mastheadMeta}>
          {groupBy === 'chronological' && (
            <Segmented<LayoutOrientation>
              aria-label="Timeline layout orientation"
              value={orientation}
              onChange={onOrientationChange}
              options={[
                {
                  value: 'horizontal',
                  label: (
                    <Typography.Text data-tooltip="Horizontal year-by-year track">
                      Horizontal
                    </Typography.Text>
                  ),
                },
                {
                  value: 'vertical',
                  label: (
                    <Typography.Text data-tooltip="Vertical editorial list">
                      Vertical
                    </Typography.Text>
                  ),
                },
              ]}
            />
          )}
          <Button
            className={styles.themeBtn}
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            data-tooltip={nextThemeLabel}
            icon={
              theme === 'dark' ? (
                <svg
                  className={styles.themeIcon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.6" />
                  <path
                    d="M10 2.5V4.2M10 15.8V17.5M2.5 10H4.2M15.8 10H17.5M4.7 4.7L5.9 5.9M14.1 14.1L15.3 15.3M15.3 4.7L14.1 5.9M5.9 14.1L4.7 15.3"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              ) : (
                <svg
                  className={styles.themeIcon}
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              )
            }
          />
        </Flex>
      </Flex>
    </Layout.Header>
  );
};

export default Header;
