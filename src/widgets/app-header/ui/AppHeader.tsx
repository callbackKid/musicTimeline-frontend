import { Flex, Layout } from 'antd';
import type { KeyboardEvent } from 'react';

import { toggleTheme, useTheme } from '@/shared/lib/theme';
import { AppButton, Text } from '@/shared/ui';
import { IconDarkTheme, IconLightTheme } from '@/shared/ui/icons';

import styles from './AppHeader.module.css';

export type ArchiveTab = 'jazz' | 'academic';

export const getArchiveTabId = (tab: ArchiveTab): string => `archive-tab-${tab}`;

export const getArchivePanelId = (tab: ArchiveTab): string => `archive-panel-${tab}`;

type AppHeaderProps = {
  activeTab: ArchiveTab;
  onTabChange: (tab: ArchiveTab) => void;
};

const TAB_ITEMS: { id: ArchiveTab; label: string; period: string }[] = [
  { id: 'jazz', label: 'Jazz Timeline', period: '1955–1981' },
  { id: 'academic', label: 'Academic Timeline', period: '1800–2018' },
];

const AppHeader = ({ activeTab, onTabChange }: AppHeaderProps) => {
  const theme = useTheme();
  const nextThemeLabel = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  const heading = activeTab === 'jazz' ? 'Jazz Timeline' : 'Academic Music Timeline';

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    let nextTab: ArchiveTab;
    switch (event.key) {
      case 'ArrowLeft':
      case 'ArrowRight':
        nextTab = activeTab === 'jazz' ? 'academic' : 'jazz';
        break;
      case 'Home':
        nextTab = 'jazz';
        break;
      case 'End':
        nextTab = 'academic';
        break;
      default:
        return;
    }

    event.preventDefault();
    onTabChange(nextTab);
    document.getElementById(getArchiveTabId(nextTab))?.focus();
  };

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

          <Flex
            align="center"
            gap={4}
            className={styles.tabList}
            role="tablist"
            aria-label="Music timeline sections"
            onKeyDown={handleTabKeyDown}
          >
            {TAB_ITEMS.map((item) => {
              const isSelected = activeTab === item.id;
              return (
                <AppButton
                  key={item.id}
                  id={getArchiveTabId(item.id)}
                  variant="tab"
                  role="tab"
                  tabIndex={isSelected ? 0 : -1}
                  aria-controls={getArchivePanelId(item.id)}
                  aria-selected={isSelected}
                  className={isSelected ? `${styles.tabBtn} ${styles.tabActive}` : styles.tabBtn}
                  onClick={() => onTabChange(item.id)}
                >
                  <Text variant="inherit">{item.label}</Text>
                  <Text variant="mono" className={styles.tabPeriod}>
                    {item.period}
                  </Text>
                </AppButton>
              );
            })}
          </Flex>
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
