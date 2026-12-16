import { Flex } from 'antd';
import { useState } from 'react';

import type { AcademicComposer, AcademicWork } from '@/entities/academic-movements';
import { AppButton } from '@/shared/ui';

import { getAcademicDetailPath } from '../lib/academicDetailPath';

import styles from './AcademicDetailDrawer.module.css';

type AcademicWorkPermalinkProps = {
  composer: AcademicComposer;
  work: AcademicWork;
  onSelectWork: () => void;
};

const AcademicWorkPermalink = ({ composer, work, onSelectWork }: AcademicWorkPermalinkProps) => {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'unavailable'>('idle');
  const url = new URL(
    getAcademicDetailPath({ composer, movementId: work.movementId, work }),
    window.location.origin
  );
  const currentParams = new URLSearchParams(window.location.search);
  for (const key of ['academic-view', 'academic-group']) {
    const value = currentParams.get(key);
    if (value !== null) {
      url.searchParams.set(key, value);
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url.href);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('unavailable');
    }
  };

  return (
    <Flex align="baseline" gap={6} wrap="wrap">
      <a
        href={url.pathname + url.search}
        className={styles.workTitle}
        onClick={(event) => {
          if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            onSelectWork();
          }
        }}
      >
        {work.title}
      </a>
      <AppButton
        size="small"
        onClick={() => void copyLink()}
        aria-label={`Copy link to ${work.title}`}
      >
        Copy link
      </AppButton>
      <span role="status">
        {copyStatus === 'copied' && 'Copied'}
        {copyStatus === 'unavailable' && 'Open the title to copy its address.'}
      </span>
    </Flex>
  );
};

export default AcademicWorkPermalink;
