import { Flex } from 'antd';
import { type KeyboardEvent, type ReactNode, useLayoutEffect, useRef } from 'react';

import { ACADEMIC_PERIOD } from '@/shared/lib/academicPeriod';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import styles from './AppSidebar.module.css';

export type ArchiveTab = 'jazz' | 'academic' | 'new';

export const getArchiveTabId = (tab: ArchiveTab): string => `archive-tab-${tab}`;

export const getArchivePanelId = (tab: ArchiveTab): string => `archive-panel-${tab}`;

type AppSidebarProps = {
  sidebarId: string;
  activeTab: ArchiveTab;
  onTabChange: (tab: ArchiveTab) => void;
  isExpanded: boolean;
  isModal: boolean;
  onClose: () => void;
  children: ReactNode;
};

const TAB_ITEMS: { id: ArchiveTab; label: string; period: string }[] = [
  { id: 'academic', label: 'Academic', period: ACADEMIC_PERIOD },
  { id: 'jazz', label: 'Jazz', period: 'Japan · USA · World' },
  { id: 'new', label: 'New', period: 'Latest additions' },
];

const FOCUSABLE_SELECTOR = 'a[href], button, input, select, textarea, [tabindex]';

const AppSidebar = ({
  sidebarId,
  activeTab,
  onTabChange,
  isExpanded,
  isModal,
  onClose,
  children,
}: AppSidebarProps) => {
  const sidebarRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!isModal || sidebar === null) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusFrame = window.requestAnimationFrame(() => {
      sidebar
        .querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
        ?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') {
        return;
      }

      const focusable = Array.from(
        sidebar.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter(
        (node) =>
          node.tabIndex >= 0 &&
          !node.matches(':disabled, [aria-disabled="true"]') &&
          node.getClientRects().length > 0
      );
      const first = focusable[0];
      const last = focusable.at(-1);
      const focused = document.activeElement;
      if (!sidebar.contains(focused) || (event.shiftKey ? focused === first : focused === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isModal, onClose]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = TAB_ITEMS.findIndex((item) => item.id === activeTab);
    let nextTab: ArchiveTab | undefined;
    switch (event.key) {
      case 'ArrowLeft':
        nextTab = TAB_ITEMS[(currentIndex - 1 + TAB_ITEMS.length) % TAB_ITEMS.length]?.id;
        break;
      case 'ArrowRight':
        nextTab = TAB_ITEMS[(currentIndex + 1) % TAB_ITEMS.length]?.id;
        break;
      case 'Home':
        nextTab = TAB_ITEMS[0]?.id;
        break;
      case 'End':
        nextTab = TAB_ITEMS[TAB_ITEMS.length - 1]?.id;
        break;
      default:
        return;
    }

    if (nextTab === undefined) {
      return;
    }
    event.preventDefault();
    onTabChange(nextTab);
    document.getElementById(getArchiveTabId(nextTab))?.focus();
  };

  return (
    <>
      {isModal && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}
      <aside
        id={sidebarId}
        ref={sidebarRef}
        role={isModal ? 'dialog' : undefined}
        aria-modal={isModal || undefined}
        className={styles.sidebar}
        data-expanded={isExpanded}
        aria-label="Archive navigation and filters"
        aria-hidden={!isExpanded}
        inert={!isExpanded}
      >
        <div className={styles.sidebarInner}>
          {isModal && (
            <div className={styles.modalActions}>
              <AppButton size="small" onClick={onClose}>
                Close filters
              </AppButton>
            </div>
          )}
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
