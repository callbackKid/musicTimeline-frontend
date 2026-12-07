import { Flex, Input, Layout, Segmented, Select } from 'antd';
import { type CSSProperties, useMemo, useState } from 'react';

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
  getWorkSpotifyUrl,
  getWorkYoutubeUrl,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch, IconSpotify, IconYoutube } from '@/shared/ui/icons';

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
  years: number[]
): { tops: number[]; rowSize: 'normal' | 'tall' | 'extraTall' } => {
  const laneLastYear: number[] = [];
  const assignedLanes: number[] = [];

  for (const year of years) {
    let chosenLane = laneLastYear.findIndex((lastYear) => year - lastYear >= PIN_COLLISION_YEARS);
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
    const { tops, rowSize } = computeWorkPinLayout(composer.works.map((work) => work.year));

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
          <div className={styles.rowLabelBody}>
            <div className={styles.rowHeaderLine}>
              <span className={styles.rowTitle}>{composer.name}</span>
              <span className={styles.rowWorkBadge}>{composer.works.length}</span>
            </div>
            <span className={styles.rowMeta}>
              {formatLifespan(composer.born, composer.died)} · {primaryMovement.name}
            </span>
          </div>
        </AppButton>

        <div className={styles.rowTrackCell}>
          {ACADEMIC_TIMELINE_MARKS.map((mark) => (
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
              <button
                key={work.id}
                type="button"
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
                <span className={styles.workPinYear}>{work.year}</span>
                <span className={styles.workPinText}>{shortenWorkLabel(work.title)}</span>
              </button>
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
              <article
                key={composer.id}
                className={styles.composerCard}
                style={{ '--composer-accent': primaryMovement.accentColor } as CSSProperties}
              >
                <AppButton
                  variant="unstyled"
                  className={styles.cardTrigger}
                  onClick={() => handleOpenComposer(composer)}
                  aria-label={`Inspect ${composer.name}`}
                >
                  <Flex align="center" justify="space-between" gap={8} className={styles.cardTop}>
                    <span className={styles.cardLifespan}>
                      {formatLifespan(composer.born, composer.died)} · {composer.nationality}
                    </span>
                    <span className={styles.traditionTag}>
                      {ACADEMIC_TRADITION_LABELS[composer.tradition]}
                    </span>
                  </Flex>
                  <h2 className={styles.cardTitle}>{composer.name}</h2>
                  <p className={styles.cardSummary}>{composer.summary}</p>
                </AppButton>

                <ul className={styles.cardWorkList}>
                  {composer.works.map((work) => (
                    <li key={work.id} className={styles.cardWorkRow}>
                      <AppButton
                        variant="unstyled"
                        className={styles.cardWorkTrigger}
                        onClick={() => handleOpenComposer(composer, work.id)}
                      >
                        <span className={styles.cardWorkYear}>{work.year}</span>
                        <span className={styles.cardWorkTitle}>{work.title}</span>
                      </AppButton>
                      <div className={styles.streamLinks}>
                        <a
                          href={getWorkYoutubeUrl(composer.name, work)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.streamLink}
                          aria-label={`Listen to ${work.title} by ${composer.name} on YouTube`}
                          data-tooltip="Listen on YouTube"
                        >
                          <IconYoutube className={styles.streamIcon} />
                        </a>
                        <a
                          href={getWorkSpotifyUrl(composer.name, work)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.streamLink}
                          aria-label={`Search ${work.title} by ${composer.name} on Spotify`}
                          data-tooltip="Open on Spotify"
                        >
                          <IconSpotify className={styles.streamIcon} />
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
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
              <article
                key={movement.id}
                className={styles.composerCard}
                style={{ '--composer-accent': movement.accentColor } as CSSProperties}
              >
                <div className={styles.movementHeader}>
                  <span className={styles.cardLifespan}>{movement.period}</span>
                  <h2 className={styles.cardTitle}>{movement.name}</h2>
                  <p className={styles.cardSummary}>{movement.characteristics}</p>
                </div>

                <div className={styles.movementWorks}>
                  {movementWorks.map(({ composer, work }) => (
                    <AppButton
                      key={work.id}
                      variant="pill"
                      className={styles.workChip}
                      data-tooltip={`${work.year} · ${composer.name} — ${work.title}`}
                      onClick={() => handleOpenComposer(composer, work.id)}
                    >
                      <span className={styles.workChipYear}>{work.year}</span>
                      <span className={styles.workChipComposer}>{composer.name}</span>
                      <span className={styles.workChipTitle}>{work.title}</span>
                    </AppButton>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      );
    }

    return (
      <div className={styles.timelineShell}>
        <div className={styles.timelineScroller}>
          <div className={styles.timelineBoard}>
            <div className={styles.rulerRow}>
              <div className={styles.rulerCorner}>
                <span>COMPOSER</span>
                <span className={styles.rulerCount}>
                  {filteredComposers.length} authors · {filteredWorksCount} works
                </span>
              </div>
              <div className={styles.rulerTrack}>
                {ACADEMIC_TIMELINE_MARKS.map((mark) => (
                  <div
                    key={mark}
                    className={styles.decadeMark}
                    style={{ left: `${getAcademicYearPercent(mark)}%` }}
                  >
                    <span>{mark}</span>
                  </div>
                ))}
              </div>
            </div>

            {groupedTimelineSections.map((section) => (
              <div key={section.id} className={styles.sectionBlock}>
                <div className={styles.sectionDivider}>
                  <div className={styles.sectionDividerLabel}>
                    <span>{section.label}</span>
                    <span className={styles.sectionDividerCount}>{section.composers.length}</span>
                  </div>
                  <div className={styles.sectionDividerTrack} aria-hidden="true" />
                </div>
                {section.composers.map(renderComposerRow)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <Layout className={styles.page}>
      <section className={styles.criteriaPanel} aria-label="Academic timeline criteria and filters">
        <div className={styles.criteriaInner}>
          <Flex align="flex-end" justify="space-between" gap={16} wrap="wrap">
            <div className={styles.controlGroup}>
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
            </div>

            <div className={styles.controlGroup}>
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
            </div>

            <div className={`${styles.controlGroup} ${styles.searchGroup}`}>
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
            </div>

            <div className={`${styles.controlGroup} ${styles.movementGroup}`}>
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
            </div>
          </Flex>

          <Flex
            align="center"
            justify="space-between"
            gap={12}
            wrap="wrap"
            className={styles.eraRow}
          >
            <div className={styles.eraPills} role="group" aria-label="Filter by era">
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
                    <span>{ACADEMIC_ERA_LABELS[era]}</span>
                    <span className={styles.pillCount}>{count}</span>
                  </AppButton>
                );
              })}
            </div>

            <Flex align="center" gap={12}>
              <span className={styles.catalogSummary}>
                {filteredComposers.length}/{academicComposers.length} composers ·{' '}
                {filteredWorksCount}/{TOTAL_WORKS_COUNT} works
              </span>
              {hasActiveFilters && (
                <AppButton variant="link" className={styles.clearBtn} onClick={handleResetFilters}>
                  Clear filters
                </AppButton>
              )}
            </Flex>
          </Flex>
        </div>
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
