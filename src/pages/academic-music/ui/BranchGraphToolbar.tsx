import { Flex } from 'antd';

import type { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import type { useBranchVerticalZoom } from '../lib/useBranchVerticalZoom';

import styles from './AcademicBranchGraph.module.css';

type BranchGraphToolbarProps = {
  horizontalZoom: ReturnType<typeof useTimelineZoom>;
  verticalZoom: ReturnType<typeof useBranchVerticalZoom>;
  expandedCount: number;
  onCollapseAll: () => void;
};

const BranchGraphToolbar = ({
  horizontalZoom,
  verticalZoom,
  expandedCount,
  onCollapseAll,
}: BranchGraphToolbarProps) => (
  <Flex align="center" justify="space-between" gap={12} wrap="wrap" className={styles.graphToolbar}>
    <Text variant="muted" className={styles.graphHint}>
      Pinch to zoom years · Shift + pinch to zoom both axes · Published dates are marked; other
      dates are from the catalog · Composers are ordered by their earliest listed work in each
      movement · Open a movement to widen the graph · Click a composer to branch works · Click a
      work to listen
    </Text>
    <Flex align="center" gap={10} wrap="wrap">
      {expandedCount > 0 && (
        <AppButton size="small" onClick={onCollapseAll}>
          Collapse all ({expandedCount})
        </AppButton>
      )}
      <TimelineZoomControls
        zoom={horizontalZoom.zoom}
        minZoom={horizontalZoom.minZoom}
        maxZoom={horizontalZoom.maxZoom}
        step={horizontalZoom.step}
        onZoomChange={horizontalZoom.setZoom}
        onZoomIn={horizontalZoom.zoomIn}
        onZoomOut={horizontalZoom.zoomOut}
        onResetZoom={horizontalZoom.resetZoom}
      />
      <TimelineZoomControls
        axis="vertical"
        zoom={verticalZoom.zoom}
        minZoom={verticalZoom.minZoom}
        maxZoom={verticalZoom.maxZoom}
        step={verticalZoom.step}
        onZoomChange={verticalZoom.setZoom}
        onZoomIn={verticalZoom.zoomIn}
        onZoomOut={verticalZoom.zoomOut}
        onResetZoom={verticalZoom.resetZoom}
      />
    </Flex>
  </Flex>
);

export default BranchGraphToolbar;
