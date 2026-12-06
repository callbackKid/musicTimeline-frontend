import { Flex, Layout } from 'antd';

import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { AppButton, Text } from '@/shared/ui';
import { IconDarkTheme, IconLightTheme } from '@/shared/ui/icons';

import styles from './TimelinePage.module.css';

const Header = () => {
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
        <Text variant="title" level={1} className={styles.title}>
          Japanese Jazz Timeline
        </Text>

        <AppButton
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
    </Layout.Header>
  );
};

export default Header;
