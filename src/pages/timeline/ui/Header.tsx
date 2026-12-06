import { Button, Flex, Layout, Segmented, Typography } from 'antd';

import type { GroupByCriterion, LayoutOrientation } from '@/features/timeline-filters';
import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { IconDarkTheme, IconLightTheme } from '@/shared/ui/icons';

import styles from './TimelinePage.module.css';

type HeaderProps = {
  groupBy: GroupByCriterion;
  orientation: LayoutOrientation;
  onOrientationChange: (orientation: LayoutOrientation) => void;
};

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
                <IconLightTheme className={styles.themeIcon} />
              ) : (
                <IconDarkTheme className={styles.themeIcon} />
              )
            }
          />
        </Flex>
      </Flex>
    </Layout.Header>
  );
};

export default Header;
