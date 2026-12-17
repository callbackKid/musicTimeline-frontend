import { Flex } from 'antd';
import { useMemo, useRef } from 'react';

import {
  ACADEMIC_TIMELINE_MARKS,
  type AcademicComposer,
  type AcademicMovement,
  type AcademicMovementId,
  formatLifespan,
  getMovementById,
  getWorkTimelineDateLabel,
  getWorkTimelineYear,
  workBelongsToMovement,
} from '@/entities/academic-movements';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, Text, TimelineZoomControls } from '@/shared/ui';

import { useAcademicMobile } from '../lib/useAcademicMobile';
import {
  BASE_TRACK_WIDTH,
  computeWorkPinLayout,
  getAcademicYearPercent,
  getPinAnchor,
  HALF_DECADE_MARKS,
  HALF_DECADE_ZOOM_THRESHOLD,
  shortenWorkLabel,
  STICKY_LABEL_WIDTH,
} from '../lib/workPinLayout';
import type { GroupedComposerSection } from '../model/types';

import styles from './AcademicTimelineBoard.module.css';

type AcademicTimelineBoardProps = {
  sections: GroupedComposerSection[];
  filteredComposersCount: number;
  filteredWorksCount: number;
  onSelectComposer: (
    composer: AcademicComposer,
    workId?: string | null,
    movementId?: AcademicMovementId
  ) => void;
};

const AcademicTimelineBoard = ({
  sections,
  filteredComposersCount,
  filteredWorksCount,
  onSelectComposer,
}: AcademicTimelineBoardProps) => {
  const isMobile = useAcademicMobile();
  const labelWidth = isMobile ? 124 : STICKY_LABEL_WIDTH;
  const timelineScrollerRef = useRef<HTMLDivElement>(null);
  const { zoom, minZoom, maxZoom, step, setZoom, zoomIn, zoomOut, resetZoom } = useTimelineZoom({
    scrollerRef: timelineScrollerRef,
    minZoom: 0.5,
    maxZoom: 4,
    step: 0.25,
    stickyLeftWidth: labelWidth,
  });

  const timelineMarks = useMemo(
    () =>
      zoom >= HALF_DECADE_ZOOM_THRESHOLD
        ? [...ACADEMIC_TIMELINE_MARKS, ...HALF_DECADE_MARKS].sort((a, b) => a - b)
        : [...ACADEMIC_TIMELINE_MARKS],
    [zoom]
  );

  const trackWidthPx = Math.round(BASE_TRACK_WIDTH * zoom);
  const zoomedBoardWidth = labelWidth + trackWidthPx;

  const renderComposerRow = (composer: AcademicComposer, movement?: AcademicMovement) => {
    const rowMovement = movement ?? getMovementById(composer.primaryMovementId);
    const works =
      movement === undefined
        ? composer.works
        : composer.works.filter((work) => workBelongsToMovement(work, movement.id));
    if (works.length === 0) {
      return null;
    }
    const shortLabels = works.map((work) => shortenWorkLabel(work.title));
    const { topPositionsPx, rowHeightPx } = computeWorkPinLayout(
      works.map((work, index) => ({
        year: getWorkTimelineYear(work),
        label: shortLabels[index] ?? work.title,
      })),
      trackWidthPx
    );

    return (
      <div key={composer.id} className={styles.timelineRow}>
        <AppButton
          variant="unstyled"
          className={styles.rowLabelCell}
          onClick={() => onSelectComposer(composer, null, movement?.id)}
          data-tooltip={`Inspect ${composer.name} (${composer.works.length} works)`}
        >
          <span
            className={styles.rowAccentBar}
            style={{ backgroundColor: rowMovement.accentColor }}
            aria-hidden="true"
          />
          <Flex vertical justify="center" gap={2} className={styles.rowLabelBody}>
            <Flex align="baseline" justify="space-between" gap={8}>
              <Text variant="title" className={styles.rowTitle}>
                {composer.name}
              </Text>
              <Text variant="mono" className={styles.rowWorkBadge}>
                {works.length}
              </Text>
            </Flex>
            <Text variant="muted" className={styles.rowMeta}>
              {formatLifespan(composer.born, composer.died)} ·{' '}
              {movement !== undefined ? composer.nationality : rowMovement.name}
            </Text>
          </Flex>
        </AppButton>

        <div className={styles.rowTrackCell} style={{ minHeight: `${rowHeightPx}px` }}>
          {timelineMarks.map((mark) => (
            <span
              key={mark}
              className={styles.gridLine}
              style={{ left: `${getAcademicYearPercent(mark)}%` }}
              aria-hidden="true"
            />
          ))}

          {works.map((work, workIndex) => {
            const workMovement = getMovementById(work.movementId);
            const workLeftPct = getAcademicYearPercent(getWorkTimelineYear(work));
            const pinAnchor = getPinAnchor(workLeftPct);
            const pinTopPx = topPositionsPx[workIndex] ?? Math.round(rowHeightPx / 2);
            const shortLabel = shortLabels[workIndex] ?? shortenWorkLabel(work.title);
            const pinClasses = [
              styles.workPin,
              pinAnchor === 'left' ? styles.workPinAlignLeft : '',
              pinAnchor === 'right' ? styles.workPinAlignRight : '',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <AppButton
                key={work.id}
                variant="unstyled"
                className={pinClasses}
                style={{
                  left: `${workLeftPct}%`,
                  top: `${pinTopPx}px`,
                  borderColor: workMovement.accentColor,
                }}
                onClick={() => onSelectComposer(composer, work.id, movement?.id)}
                aria-label={`${composer.name} — ${work.title} (${getWorkTimelineDateLabel(work)})`}
                data-tooltip={`${getWorkTimelineDateLabel(work)} · ${work.title} — Click to open & listen`}
              >
                <span
                  className={styles.workPinDot}
                  style={{ backgroundColor: workMovement.accentColor }}
                  aria-hidden="true"
                />
                <Text variant="mono" className={styles.workPinYear}>
                  {getWorkTimelineDateLabel(work)}
                </Text>
                <Text variant="inherit" className={styles.workPinText}>
                  {shortLabel}
                </Text>
              </AppButton>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.timelineShell}>
      <Flex
        align="center"
        justify="space-between"
        gap={12}
        wrap="wrap"
        className={styles.timelineToolbar}
      >
        <Text variant="muted" className={styles.timelineHint}>
          Pinch or Ctrl + scroll over the timeline to stretch years wider · Published dates are
          marked; other dates are from the catalog. Click any piece to listen
        </Text>
        <TimelineZoomControls
          zoom={zoom}
          minZoom={minZoom}
          maxZoom={maxZoom}
          step={step}
          onZoomChange={setZoom}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          onResetZoom={resetZoom}
        />
      </Flex>
      <div className={styles.timelineScroller} ref={timelineScrollerRef}>
        <Flex
          vertical
          className={styles.timelineBoard}
          style={{ width: `max(100%, ${zoomedBoardWidth}px)` }}
        >
          <div className={styles.rulerRow}>
            <Flex align="center" justify="space-between" gap={8} className={styles.rulerCorner}>
              <Text variant="inherit">COMPOSER</Text>
              <Text variant="inherit" className={styles.rulerCount}>
                {filteredComposersCount} authors · {filteredWorksCount} works
              </Text>
            </Flex>
            <div className={styles.rulerTrack}>
              {timelineMarks.map((mark) => (
                <Flex
                  key={mark}
                  align="center"
                  className={styles.decadeMark}
                  style={{ left: `${getAcademicYearPercent(mark)}%` }}
                >
                  <Text variant="inherit">{mark}</Text>
                </Flex>
              ))}
            </div>
          </div>

          {sections.map((section) => (
            <Flex
              vertical
              key={section.id}
              className={styles.sectionBlock}
              role="group"
              aria-label={section.label}
            >
              <div className={styles.sectionDivider}>
                <Flex align="center" justify="space-between" className={styles.sectionDividerLabel}>
                  <Text variant="inherit">{section.label}</Text>
                  <Text variant="inherit" className={styles.sectionDividerCount}>
                    {section.composers.length}
                  </Text>
                </Flex>
                <div className={styles.sectionDividerTrack} aria-hidden="true" />
              </div>
              {section.subgroups !== undefined
                ? section.subgroups.map((subgroup) => (
                    <Flex
                      vertical
                      key={subgroup.id}
                      className={styles.subgroupBlock}
                      role="group"
                      aria-label={`${section.label} — ${subgroup.label}`}
                    >
                      <div className={styles.subgroupDivider}>
                        <Flex
                          align="center"
                          justify="space-between"
                          gap={8}
                          className={styles.subgroupDividerLabel}
                        >
                          <Text variant="inherit">{subgroup.label}</Text>
                          <Text variant="inherit" className={styles.sectionDividerCount}>
                            {subgroup.composers.length}
                          </Text>
                        </Flex>
                        <div className={styles.subgroupDividerTrack} aria-hidden="true" />
                      </div>
                      {subgroup.composers.map((composer) =>
                        renderComposerRow(composer, subgroup.movement ?? section.movement)
                      )}
                    </Flex>
                  ))
                : section.composers.map((composer) =>
                    renderComposerRow(composer, section.movement)
                  )}
            </Flex>
          ))}
        </Flex>
      </div>
    </div>
  );
};

export default AcademicTimelineBoard;
