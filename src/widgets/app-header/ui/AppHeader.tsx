import { Flex, Layout } from 'antd';

import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { AppButton, Text } from '@/shared/ui';
import { IconDarkTheme, IconLightTheme } from '@/shared/ui/icons';

import styles from './AppHeader.module.css';

export type ArchiveTab = 'jazz' | 'academic';

type AppHeaderProps = {
  activeTab: ArchiveTab;
  onTabChange: (tab: ArchiveTab) => void;
};

const TAB_ITEMS: { id: ArchiveTab; label: string; period: string }[] = [
  { id: 'jazz', label: 'Jazz Timeline', period: '1955–1981' },
  { id: 'academic', label: 'Academic Timeline', period: '1860–2000s' },
];

const AppHeader = ({ activeTab, onTabChange }: AppHeaderProps) => {
  const theme = useTheme();
  const nextThemeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  const heading = activeTab === 'jazz' ? 'Japanese Jazz Timeline' : 'Academic Music Timeline';

  return (
    <Layout.Header className={styles.masthead}>
      <Flex
        align="center"
        justify="space-between"
        gap={16}
        wrap="wrap"
        className={styles.mastheadInner}
      >
        <Flex align="center" gap={20} wrap="wrap">
          <Text variant="title" level={1} className={styles.title}>
            {heading}
          </Text>

          <div className={styles.tabList} role="tablist" aria-label="Music timeline sections">
            {TAB_ITEMS.map((item) => {
              const isSelected = activeTab === item.id;
              return (
                <AppButton
                  key={item.id}
                  variant="tab"
                  role="tab"
                  aria-selected={isSelected}
                  className={isSelected ? `${styles.tabBtn} ${styles.tabActive}` : styles.tabBtn}
                  onClick={() => onTabChange(item.id)}
                >
                  <span>{item.label}</span>
                  <span className={styles.tabPeriod}>{item.period}</span>
                </AppButton>
              );
            })}
          </div>
        </Flex>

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

export default AppHeader;
