import { Flex } from 'antd';
import { type KeyboardEvent, type ReactNode, useEffect } from 'react';

import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import styles from './AppSidebar.module.css';

export type ArchiveTab = 'jazz' | 'academic';

export const getArchiveTabId = (tab: ArchiveTab): string => `archive-tab-${tab}`;

export const getArchivePanelId = (tab: ArchiveTab): string => `archive-panel-${tab}`;

type AppSidebarProps = {
  sidebarId: string;
  activeTab: ArchiveTab;
  onTabChange: (tab: ArchiveTab) => void;
  isExpanded: boolean;
  onClose: () => void;
  children: ReactNode;
};

const TAB_ITEMS: { id: ArchiveTab; label: string; period: string }[] = [
  { id: 'jazz', label: 'Jazz', period: '1955–1981' },
  { id: 'academic', label: 'Academic', period: '1890–2023' },
];

const MOBILE_MEDIA_QUERY = '(max-width: 760px)';

const AppSidebar = ({
  sidebarId,
  activeTab,
  onTabChange,
  isExpanded,
  onClose,
  children,
}: AppSidebarProps) => {
  useEffect(() => {
    if (!isExpanded) {
      return;
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && window.matchMedia(MOBILE_MEDIA_QUERY).matches) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExpanded, onClose]);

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
    <>
      {isExpanded && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}
      <aside
        id={sidebarId}
        className={styles.sidebar}
        data-expanded={isExpanded}
        aria-label="Archive navigation and filters"
        aria-hidden={!isExpanded}
        inert={!isExpanded}
      >
        <div className={styles.sidebarInner}>
          <nav className={styles.navigation} aria-label="Archive sections">
            <Flex
              gap={4}
              className={styles.tabList}
              role="tablist"
              aria-label="Music timeline sections"
              aria-orientation="horizontal"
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
                    className={joinClasses(styles.tabBtn, isSelected && styles.tabActive)}
                    onClick={() => onTabChange(item.id)}
                  >
                    <Text variant="inherit" className={styles.tabLabel}>
                      {item.label}
                    </Text>
                    <Text variant="mono" className={styles.tabPeriod}>
                      {item.period}
                    </Text>
                  </AppButton>
                );
              })}
            </Flex>
          </nav>

          <div className={styles.filters}>{children}</div>
        </div>
      </aside>
    </>
  );
};

export default AppSidebar;
