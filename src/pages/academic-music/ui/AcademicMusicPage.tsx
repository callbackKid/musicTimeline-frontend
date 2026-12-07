import { Card, Flex, Input, Layout, Segmented, Select } from 'antd';
import { type CSSProperties, useMemo, useRef, useState } from 'react';

import {
  ACADEMIC_ERA_LABELS,
  ACADEMIC_TIMELINE_MARKS,
  ACADEMIC_TRADITION_LABELS,
  type AcademicComposer,
  academicComposers,
  type AcademicEra,
  academicMovements,
  type AcademicTradition,
  ALL_ACADEMIC_ERAS,
  ALL_ACADEMIC_TRADITIONS,
  filterAcademicComposers,
  formatLifespan,
  getComposerWorkSpan,
  getMovementById,
  getWorksForMovement,
} from '@/entities/academic-movements';
import { useTimelineZoom } from '@/shared/lib/useTimelineZoom';
import { AppButton, DirectLinkControls, Text, TimelineZoomControls } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import AcademicDetailDrawer from './AcademicDetailDrawer';

import styles from './AcademicMusicPage.module.css';

type AcademicViewMode = 'timeline' | 'composers' | 'movements';
type TraditionFilter = AcademicTradition | 'all';

const MODERN_START_YEAR = 1890;
const MODERN_END_YEAR = 2020;
const PRE_MODERN_START_YEAR = 1800;
const PRE_MODERN_LEFT_PCT = 2;
const MODERN_LEFT_PCT = 10;
const MODERN_WIDTH_PCT = 88;

const PIN_COLLISION_YEARS = 11;
const TWO_LANE_TOPS = [28, 72] as const;
const THREE_LANE_TOPS = [20, 50, 80] as const;
const FOUR_LANE_TOPS = [16, 39, 62, 85] as const;
const STICKY_LABEL_WIDTH = 280;
const BASE_TRACK_WIDTH = 1040;
const HALF_DECADE_ZOOM_THRESHOLD = 1.75;
const HALF_DECADE_MARKS = [
  1895, 1905, 1915, 1925, 1935, 1945, 1955, 1965, 1975, 1985, 1995, 2005, 2015,
] as const;

const CARD_BODY_STYLE: CSSProperties = {
  padding: 0,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  height: '100%',
};

// Compresses 1800–1890 into the left 8% so 20th/21st-century works have full spacing.
const getAcademicYearPercent = (year: number): number => {
  if (year <= PRE_MODERN_START_YEAR) {
    return PRE_MODERN_LEFT_PCT;
  }
  if (year < MODERN_START_YEAR) {
    const ratio = (year - PRE_MODERN_START_YEAR) / (MODERN_START_YEAR - PRE_MODERN_START_YEAR);
    return PRE_MODERN_LEFT_PCT + ratio * (MODERN_LEFT_PCT - PRE_MODERN_LEFT_PCT);
  }
  const clamped = Math.min(year, MODERN_END_YEAR);
  const ratio = (clamped - MODERN_START_YEAR) / (MODERN_END_YEAR - MODERN_START_YEAR);
  return MODERN_LEFT_PCT + ratio * MODERN_WIDTH_PCT;
};

const shortenWorkLabel = (title: string): string => {
  const compact = title
    .replace(/^String Quartet No\. (\d+).*/i, 'Quartet No. $1')
    .replace(/^Piano Concerto No\. (\d+).*/i, 'Piano Conc. $1')
    .replace(/^Violin Concerto No\. (\d+).*/i, 'Violin Conc. $1')
    .replace(/^Cello Concerto No\. (\d+).*/i, 'Cello Conc. $1')
    .replace(/^Piano Sonata No\. (\d+).*/i, 'Piano Son. $1')
    .replace(/^Symphony No\. (\d+).*/i, 'Sym. No. $1');

  if (compact.length <= 20) {
    return compact;
  }
  return `${compact.slice(0, 19).trimEnd()}…`;
};

// Assigns vertical lane percentages so works composed in adjacent years never overlap.
const computeWorkPinLayout = (
  years: number[],
  zoom: number
): { tops: number[]; rowSize: 'normal' | 'tall' | 'extraTall' } => {
  const effectiveCollisionYears = PIN_COLLISION_YEARS / zoom;
  const laneLastYear: number[] = [];
  const assignedLanes: number[] = [];

  for (const year of years) {
    let chosenLane = laneLastYear.findIndex(
      (lastYear) => year - lastYear >= effectiveCollisionYears
    );
    if (chosenLane === -1) {
      chosenLane = laneLastYear.length;
      laneLastYear.push(year);
    } else {
      laneLastYear[chosenLane] = year;
    }
    assignedLanes.push(chosenLane);
  }

  const laneCount = laneLastYear.length;
  if (laneCount <= 1) {
    return { tops: assignedLanes.map(() => 50), rowSize: 'normal' };
  }
  if (laneCount === 2) {
    return {
      tops: assignedLanes.map((lane) => TWO_LANE_TOPS[lane % TWO_LANE_TOPS.length] ?? 50),
      rowSize: 'normal',
    };
  }
  if (laneCount === 3) {
    return {
      tops: assignedLanes.map((lane) => THREE_LANE_TOPS[lane % THREE_LANE_TOPS.length] ?? 50),
      rowSize: 'tall',
    };
  }
  return {
    tops: assignedLanes.map((lane) => FOUR_LANE_TOPS[lane % FOUR_LANE_TOPS.length] ?? 50),
    rowSize: 'extraTall',
  };
};

const TOTAL_WORKS_COUNT = academicComposers.reduce(
  (sum, composer) => sum + composer.works.length,
  0
);

const AcademicMusicPage = () => {
  const [viewMode, setViewMode] = useState<AcademicViewMode>('timeline');
  const [search, setSearch] = useState('');
  const [selectedTradition, setSelectedTradition] = useState<TraditionFilter>('all');
  const [selectedEras, setSelectedEras] = useState<AcademicEra[]>([]);
  const [selectedMovementId, setSelectedMovementId] = useState<string | null>(null);
  const [selectedComposer, setSelectedComposer] = useState<AcademicComposer | null>(null);
  const [highlightedWorkId, setHighlightedWorkId] = useState<string | null>(null);
  const timelineScrollerRef = useRef<HTMLDivElement>(null);
  const { zoom, minZoom, maxZoom, step, setZoom, zoomIn, zoomOut, resetZoom } = useTimelineZoom({
    scrollerRef: timelineScrollerRef,
    minZoom: 1,
    maxZoom: 4,
    step: 0.25,
    stickyLeftWidth: STICKY_LABEL_WIDTH,
  });

  const timelineMarks = useMemo(
    () =>
      zoom >= HALF_DECADE_ZOOM_THRESHOLD
        ? [...ACADEMIC_TIMELINE_MARKS, ...HALF_DECADE_MARKS].sort((a, b) => a - b)
        : [...ACADEMIC_TIMELINE_MARKS],
    [zoom]
  );
  const zoomedBoardWidth = STICKY_LABEL_WIDTH + Math.round(BASE_TRACK_WIDTH * zoom);

  const eraCounts = useMemo(() => {
    const counts = new Map<AcademicEra, number>();
    for (const composer of academicComposers) {
      for (const era of composer.eras) {
        counts.set(era, (counts.get(era) ?? 0) + 1);
      }
    }
    return counts;
  }, []);

  const filteredComposers = useMemo(
    () =>
      filterAcademicComposers(academicComposers, {
        search,
        selectedTradition,
        selectedEras,
        selectedMovementId,
      }),
    [search, selectedTradition, selectedEras, selectedMovementId]
  );

  const filteredWorksCount = useMemo(
    () => filteredComposers.reduce((sum, composer) => sum + composer.works.length, 0),
    [filteredComposers]
  );

  const groupedTimelineSections = useMemo(() => {
    const russian = filteredComposers.filter((composer) => composer.tradition === 'russian-soviet');
    const international = filteredComposers.filter(
      (composer) => composer.tradition === 'international'
    );
    const sections: { id: AcademicTradition; label: string; composers: AcademicComposer[] }[] = [];
    if (russian.length > 0) {
      sections.push({
        id: 'russian-soviet',
        label: ACADEMIC_TRADITION_LABELS['russian-soviet'],
        composers: russian,
      });
    }
    if (international.length > 0) {
      sections.push({
        id: 'international',
        label: ACADEMIC_TRADITION_LABELS.international,
        composers: international,
      });
    }
    return sections;
  }, [filteredComposers]);

  const filteredMovements = useMemo(() => {
    const activeMovementIds = new Set(
      filteredComposers.flatMap((composer) => composer.movementIds)
    );
    return academicMovements.filter((movement) => activeMovementIds.has(movement.id));
  }, [filteredComposers]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedTradition !== 'all' ||
    selectedEras.length > 0 ||
    selectedMovementId !== null;

  const toggleEra = (era: AcademicEra) => {
    setSelectedEras((previous) =>
      previous.includes(era) ? previous.filter((item) => item !== era) : [...previous, era]
    );
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedTradition('all');
    setSelectedEras([]);
    setSelectedMovementId(null);
  };

  const handleOpenComposer = (composer: AcademicComposer, workId: string | null = null) => {
    setSelectedComposer(composer);
    setHighlightedWorkId(workId);
  };

  const handleFilterByMovement = (movementId: string) => {
    setSelectedMovementId(movementId);
    setSelectedComposer(null);
    setHighlightedWorkId(null);
  };

  const renderComposerRow = (composer: AcademicComposer) => {
    const primaryMovement = getMovementById(composer.primaryMovementId);
    const span = getComposerWorkSpan(composer);
    const leftPct = getAcademicYearPercent(span.startYear);
    const rightPct = getAcademicYearPercent(span.endYear);
    const widthPct = Math.max(1.5, rightPct - leftPct);
    const { tops, rowSize } = computeWorkPinLayout(
      composer.works.map((work) => work.year),
      zoom
    );

    let rowClass = styles.timelineRow;
    if (rowSize === 'tall') {
      rowClass = `${styles.timelineRow} ${styles.timelineRowTall}`;
    } else if (rowSize === 'extraTall') {
      rowClass = `${styles.timelineRow} ${styles.timelineRowExtraTall}`;
    }

    return (
      <div key={composer.id} className={rowClass}>
        <AppButton
          variant="unstyled"
          className={styles.rowLabelCell}
          onClick={() => handleOpenComposer(composer)}
          data-tooltip={`Inspect ${composer.name} (${composer.works.length} works)`}
        >
          <span
            className={styles.rowAccentBar}
            style={{ backgroundColor: primaryMovement.accentColor }}
            aria-hidden="true"
          />
          <Flex vertical justify="center" gap={2} className={styles.rowLabelBody}>
            <Flex align="baseline" justify="space-between" gap={8}>
              <Text variant="title" className={styles.rowTitle}>
                {composer.name}
              </Text>
              <Text variant="mono" className={styles.rowWorkBadge}>
                {composer.works.length}
              </Text>
            </Flex>
            <Text variant="muted" className={styles.rowMeta}>
              {formatLifespan(composer.born, composer.died)} · {primaryMovement.name}
            </Text>
          </Flex>
        </AppButton>

        <div className={styles.rowTrackCell}>
          {timelineMarks.map((mark) => (
            <span
              key={mark}
              className={styles.gridLine}
              style={{ left: `${getAcademicYearPercent(mark)}%` }}
              aria-hidden="true"
            />
          ))}

          {composer.works.length > 1 && (
            <span
              className={styles.spanConnector}
              style={{
                left: `${leftPct}%`,
                width: `${widthPct}%`,
                backgroundColor: primaryMovement.accentSoftBg,
                borderColor: primaryMovement.accentBorder,
              }}
              aria-hidden="true"
            />
          )}

          {composer.works.map((work, workIndex) => {
            const workMovement = getMovementById(work.movementId);
            const workLeftPct = getAcademicYearPercent(work.year);
            const pinTopPct = tops[workIndex] ?? 50;
            return (
              <AppButton
                key={work.id}
                variant="unstyled"
                className={styles.workPin}
                style={{
                  left: `${workLeftPct}%`,
                  top: `${pinTopPct}%`,
                  borderColor: workMovement.accentColor,
                }}
                onClick={() => handleOpenComposer(composer, work.id)}
                aria-label={`${composer.name} — ${work.title} (${work.year})`}
                data-tooltip={`${work.year} · ${work.title} — Click to open & listen`}
              >
                <span
                  className={styles.workPinDot}
                  style={{ backgroundColor: workMovement.accentColor }}
                  aria-hidden="true"
                />
                <Text variant="mono" className={styles.workPinYear}>
                  {work.year}
                </Text>
                <Text variant="inherit" className={styles.workPinText}>
                  {shortenWorkLabel(work.title)}
                </Text>
              </AppButton>
            );
          })}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (filteredComposers.length === 0) {
      return (
        <Flex vertical align="center" className={styles.emptyState} role="status">
          <Text variant="kicker" paragraph className={styles.emptyKicker}>
            NO MATCHING COMPOSERS
          </Text>
          <Text variant="title" level={2} className={styles.emptyTitle}>
            No composers match this combination of criteria
          </Text>
          <Text variant="secondary" paragraph className={styles.emptyCopy}>
            Try clearing the search query or removing a tradition, era, or movement filter.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      );
    }

    if (viewMode === 'composers') {
      return (
        <div className={styles.cardsGrid}>
          {filteredComposers.map((composer) => {
            const primaryMovement = getMovementById(composer.primaryMovementId);
            return (
              <Card
                key={composer.id}
                className={styles.composerCard}
                style={{ '--composer-accent': primaryMovement.accentColor } as CSSProperties}
                styles={{ body: CARD_BODY_STYLE }}
              >
                <AppButton
                  variant="unstyled"
                  className={styles.cardTrigger}
                  onClick={() => handleOpenComposer(composer)}
                  aria-label={`Inspect ${composer.name}`}
                >
                  <Flex align="center" justify="space-between" gap={8} className={styles.cardTop}>
                    <Text variant="mono" className={styles.cardLifespan}>
                      {formatLifespan(composer.born, composer.died)} · {composer.nationality}
                    </Text>
                    <Text variant="mono" className={styles.traditionTag}>
                      {ACADEMIC_TRADITION_LABELS[composer.tradition]}
                    </Text>
                  </Flex>
                  <Text variant="title" level={2} className={styles.cardTitle}>
                    {composer.name}
                  </Text>
                  <Text variant="secondary" paragraph className={styles.cardSummary}>
                    {composer.summary}
                  </Text>
                </AppButton>

                <Flex vertical gap={6} className={styles.cardWorkList}>
                  {composer.works.map((work) => (
                    <Flex
                      key={work.id}
                      align="center"
                      justify="space-between"
                      gap={8}
                      className={styles.cardWorkRow}
                    >
                      <AppButton
                        variant="unstyled"
                        className={styles.cardWorkTrigger}
                        onClick={() => handleOpenComposer(composer, work.id)}
                      >
                        <Text variant="mono" className={styles.cardWorkYear}>
                          {work.year}
                        </Text>
                        <Text variant="inherit" className={styles.cardWorkTitle}>
                          {work.title}
                        </Text>
                      </AppButton>
                      <DirectLinkControls
                        itemKey={`academic:${work.id}`}
                        itemLabel={`${composer.name} — ${work.title}`}
                        catalogYoutubeUrl={work.youtubeUrl}
                        catalogSpotifyUrl={work.spotifyUrl}
                        compact
                      />
                    </Flex>
                  ))}
                </Flex>
              </Card>
            );
          })}
        </div>
      );
    }

    if (viewMode === 'movements') {
      return (
        <div className={styles.cardsGrid}>
          {filteredMovements.map((movement) => {
            const movementWorks = getWorksForMovement(filteredComposers, movement.id);
            return (
              <Card
                key={movement.id}
                className={styles.composerCard}
                style={{ '--composer-accent': movement.accentColor } as CSSProperties}
                styles={{ body: CARD_BODY_STYLE }}
              >
                <Flex vertical gap={6} className={styles.movementHeader}>
                  <Text variant="mono" className={styles.cardLifespan}>
                    {movement.period}
                  </Text>
                  <Text variant="title" level={2} className={styles.cardTitle}>
                    {movement.name}
                  </Text>
                  <Text variant="secondary" paragraph className={styles.cardSummary}>
                    {movement.characteristics}
                  </Text>
                </Flex>

                <Flex wrap="wrap" gap={6} className={styles.movementWorks}>
                  {movementWorks.map(({ composer, work }) => (
                    <AppButton
                      key={work.id}
                      variant="pill"
                      className={styles.workChip}
                      data-tooltip={`${work.year} · ${composer.name} — ${work.title}`}
                      onClick={() => handleOpenComposer(composer, work.id)}
                    >
                      <Text variant="mono" className={styles.workChipYear}>
                        {work.year}
                      </Text>
                      <Text variant="inherit" className={styles.workChipComposer}>
                        {composer.name}
                      </Text>
                      <Text variant="inherit" className={styles.workChipTitle}>
                        {work.title}
                      </Text>
                    </AppButton>
                  ))}
                </Flex>
              </Card>
            );
          })}
        </div>
      );
    }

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
            Pinch or Ctrl + scroll over the timeline to stretch years wider · Click any piece to
            listen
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
            style={{ width: `${zoomedBoardWidth}px` }}
          >
            <div className={styles.rulerRow}>
              <Flex align="center" justify="space-between" gap={8} className={styles.rulerCorner}>
                <Text variant="inherit">COMPOSER</Text>
                <Text variant="inherit" className={styles.rulerCount}>
                  {filteredComposers.length} authors · {filteredWorksCount} works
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

            {groupedTimelineSections.map((section) => (
              <Flex vertical key={section.id} className={styles.sectionBlock}>
                <div className={styles.sectionDivider}>
                  <Flex
                    align="center"
                    justify="space-between"
                    className={styles.sectionDividerLabel}
                  >
                    <Text variant="inherit">{section.label}</Text>
                    <Text variant="inherit" className={styles.sectionDividerCount}>
                      {section.composers.length}
                    </Text>
                  </Flex>
                  <div className={styles.sectionDividerTrack} aria-hidden="true" />
                </div>
                {section.composers.map(renderComposerRow)}
              </Flex>
            ))}
          </Flex>
        </div>
      </div>
    );
  };

  return (
    <Layout className={styles.page}>
      <section className={styles.criteriaPanel} aria-label="Academic timeline criteria and filters">
        <Flex vertical gap={12} className={styles.criteriaInner}>
          <Flex align="flex-end" justify="space-between" gap={16} wrap="wrap">
            <Flex vertical gap={5} className={styles.controlGroup}>
              <Text variant="label">View mode</Text>
              <Segmented<AcademicViewMode>
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { label: 'Timeline', value: 'timeline' },
                  { label: 'Composers', value: 'composers' },
                  { label: 'Movements', value: 'movements' },
                ]}
              />
            </Flex>

            <Flex vertical gap={5} className={styles.controlGroup}>
              <Text variant="label">Tradition</Text>
              <Segmented<TraditionFilter>
                value={selectedTradition}
                onChange={setSelectedTradition}
                options={[
                  { label: 'All', value: 'all' },
                  ...ALL_ACADEMIC_TRADITIONS.map((tradition) => ({
                    label: ACADEMIC_TRADITION_LABELS[tradition],
                    value: tradition,
                  })),
                ]}
              />
            </Flex>

            <Flex vertical gap={5} className={`${styles.controlGroup} ${styles.searchGroup}`}>
              <label htmlFor="academic-search" className={styles.controlLabel}>
                Search composers & works
              </label>
              <Input
                id="academic-search"
                allowClear
                prefix={<IconSearch className={styles.searchIcon} />}
                placeholder="Shostakovich, quartet, spectral, 1977…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </Flex>

            <Flex vertical gap={5} className={`${styles.controlGroup} ${styles.movementGroup}`}>
              <Text variant="label">Movement</Text>
              <Select
                allowClear
                showSearch
                placeholder="All movements"
                value={selectedMovementId}
                onChange={(value) => setSelectedMovementId(value ?? null)}
                options={academicMovements.map((movement) => ({
                  label: movement.name,
                  value: movement.id,
                }))}
                className={styles.movementSelect}
              />
            </Flex>
          </Flex>

          <Flex
            align="center"
            justify="space-between"
            gap={12}
            wrap="wrap"
            className={styles.eraRow}
          >
            <Flex
              align="center"
              gap={6}
              wrap="wrap"
              className={styles.eraPills}
              role="group"
              aria-label="Filter by era"
            >
              <Text variant="label" className={styles.eraCaption}>
                Eras
              </Text>
              {ALL_ACADEMIC_ERAS.map((era) => {
                const isActive = selectedEras.includes(era);
                const count = eraCounts.get(era) ?? 0;
                return (
                  <AppButton
                    key={era}
                    variant="pill"
                    aria-pressed={isActive}
                    className={
                      isActive ? `${styles.eraPill} ${styles.eraPillActive}` : styles.eraPill
                    }
                    onClick={() => toggleEra(era)}
                  >
                    <Text variant="inherit">{ACADEMIC_ERA_LABELS[era]}</Text>
                    <Text variant="inherit" className={styles.pillCount}>
                      {count}
                    </Text>
                  </AppButton>
                );
              })}
            </Flex>

            <Flex align="center" gap={12}>
              <Text variant="mono" className={styles.catalogSummary}>
                {filteredComposers.length}/{academicComposers.length} composers ·{' '}
                {filteredWorksCount}/{TOTAL_WORKS_COUNT} works
              </Text>
              {hasActiveFilters && (
                <AppButton variant="link" className={styles.clearBtn} onClick={handleResetFilters}>
                  Clear filters
                </AppButton>
              )}
            </Flex>
          </Flex>
        </Flex>
      </section>

      <Layout.Content className={styles.stage}>{renderContent()}</Layout.Content>

      <AcademicDetailDrawer
        composer={selectedComposer}
        highlightedWorkId={highlightedWorkId}
        allComposers={academicComposers}
        onClose={() => {
          setSelectedComposer(null);
          setHighlightedWorkId(null);
        }}
        onSelectComposer={(composer) => handleOpenComposer(composer)}
        onFilterByMovement={handleFilterByMovement}
      />
    </Layout>
  );
};

export default AcademicMusicPage;
