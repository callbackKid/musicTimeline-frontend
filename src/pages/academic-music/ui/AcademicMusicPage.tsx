import { Flex, Input, Layout, Segmented, Select } from 'antd';
import { type CSSProperties, useMemo, useState } from 'react';

import {
  ACADEMIC_DECADE_MARKS,
  ACADEMIC_ERA_LABELS,
  ACADEMIC_MAX_YEAR,
  ACADEMIC_MIN_YEAR,
  type AcademicEra,
  type AcademicMovement,
  academicMovements,
  ALL_ACADEMIC_ERAS,
  filterAcademicMovements,
  getAllComposers,
} from '@/entities/academic-movements';
import { AppButton, Text } from '@/shared/ui';
import { IconSearch } from '@/shared/ui/icons';

import AcademicDetailDrawer from './AcademicDetailDrawer';

import styles from './AcademicMusicPage.module.css';

type AcademicViewMode = 'timeline' | 'cards';

const TOTAL_YEAR_SPAN = ACADEMIC_MAX_YEAR - ACADEMIC_MIN_YEAR;
const PIN_COLLISION_YEARS = 15;
const TWO_LANE_TOPS = [28, 72] as const;
const THREE_LANE_TOPS = [20, 50, 80] as const;

const getYearPercent = (year: number): number => {
  const clamped = Math.min(Math.max(year, ACADEMIC_MIN_YEAR), ACADEMIC_MAX_YEAR);
  return ((clamped - ACADEMIC_MIN_YEAR) / TOTAL_YEAR_SPAN) * 100;
};

// Assigns vertical lane percentages so works composed within a few years never overlap.
const computeWorkPinTops = (years: number[]): { tops: number[]; needsTallRow: boolean } => {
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
    return { tops: assignedLanes.map(() => 50), needsTallRow: false };
  }
  if (laneCount === 2) {
    return {
      tops: assignedLanes.map((lane) => TWO_LANE_TOPS[lane % TWO_LANE_TOPS.length] ?? 50),
      needsTallRow: false,
    };
  }
  return {
    tops: assignedLanes.map((lane) => THREE_LANE_TOPS[lane % THREE_LANE_TOPS.length] ?? 50),
    needsTallRow: true,
  };
};

const ALL_COMPOSERS = getAllComposers(academicMovements);

const AcademicMusicPage = () => {
  const [viewMode, setViewMode] = useState<AcademicViewMode>('timeline');
  const [search, setSearch] = useState('');
  const [selectedEras, setSelectedEras] = useState<AcademicEra[]>([]);
  const [selectedComposer, setSelectedComposer] = useState<string | null>(null);
  const [selectedMovement, setSelectedMovement] = useState<AcademicMovement | null>(null);

  const eraCounts = useMemo(() => {
    const counts = new Map<AcademicEra, number>();
    for (const movement of academicMovements) {
      counts.set(movement.era, (counts.get(movement.era) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredMovements = useMemo(
    () =>
      filterAcademicMovements(academicMovements, {
        search,
        selectedEras,
        selectedComposer,
      }),
    [search, selectedEras, selectedComposer]
  );

  const hasActiveFilters =
    search.trim().length > 0 || selectedEras.length > 0 || selectedComposer !== null;

  const toggleEra = (era: AcademicEra) => {
    setSelectedEras((previous) =>
      previous.includes(era) ? previous.filter((item) => item !== era) : [...previous, era]
    );
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedEras([]);
    setSelectedComposer(null);
  };

  const handleFilterByComposer = (composer: string) => {
    setSelectedComposer(composer);
    setSelectedMovement(null);
  };

  const renderContent = () => {
    if (filteredMovements.length === 0) {
      return (
        <Flex vertical align="center" className={styles.emptyState} role="status">
          <Text variant="kicker" paragraph className={styles.emptyKicker}>
            NO MATCHING MOVEMENTS
          </Text>
          <Text variant="title" level={2} className={styles.emptyTitle}>
            No traditions match this combination of criteria
          </Text>
          <Text variant="secondary" paragraph className={styles.emptyCopy}>
            Try clearing the search query or removing an era or composer filter.
          </Text>
          <AppButton variant="primary" onClick={handleResetFilters}>
            Reset all criteria
          </AppButton>
        </Flex>
      );
    }

    if (viewMode === 'cards') {
      return (
        <div className={styles.cardsGrid}>
          {filteredMovements.map((movement) => (
            <article
              key={movement.id}
              className={styles.movementCard}
              style={{ '--movement-accent': movement.accentColor } as CSSProperties}
            >
              <AppButton
                variant="unstyled"
                className={styles.cardTrigger}
                onClick={() => setSelectedMovement(movement)}
                aria-label={`Inspect ${movement.name}`}
              >
                <span className={styles.cardPeriod}>{movement.period}</span>
                <h2 className={styles.cardTitle}>{movement.name}</h2>
                <p className={styles.cardCharacteristics}>{movement.characteristics}</p>
              </AppButton>

              <div className={styles.cardWorks}>
                {movement.works.map((work) => (
                  <AppButton
                    key={`${movement.id}-${work.composer}-${work.title}`}
                    variant="pill"
                    className={styles.workChip}
                    data-tooltip={`${work.composer} — ${work.title} (${work.year})`}
                    onClick={() => setSelectedMovement(movement)}
                  >
                    <span className={styles.workChipYear}>{work.year}</span>
                    <span className={styles.workChipComposer}>{work.composer}</span>
                    <span className={styles.workChipTitle}>{work.title}</span>
                  </AppButton>
                ))}
              </div>
            </article>
          ))}
        </div>
      );
    }

    return (
      <div className={styles.timelineShell}>
        <div className={styles.timelineScroller}>
          <div className={styles.timelineBoard}>
            <div className={styles.rulerRow}>
              <div className={styles.rulerCorner}>
                <span>MOVEMENT / TRADITION</span>
                <span className={styles.rulerCount}>
                  {filteredMovements.length}/{academicMovements.length}
                </span>
              </div>
              <div className={styles.rulerTrack}>
                {ACADEMIC_DECADE_MARKS.map((decade) => (
                  <div
                    key={decade}
                    className={styles.decadeMark}
                    style={{ left: `${getYearPercent(decade)}%` }}
                  >
                    <span>{decade}</span>
                  </div>
                ))}
              </div>
            </div>

            {filteredMovements.map((movement) => {
              const leftPct = getYearPercent(movement.startYear);
              const rightPct = getYearPercent(movement.endYear);
              const widthPct = Math.max(4, rightPct - leftPct);
              const { tops, needsTallRow } = computeWorkPinTops(
                movement.works.map((work) => work.year)
              );

              return (
                <div
                  key={movement.id}
                  className={
                    needsTallRow
                      ? `${styles.timelineRow} ${styles.timelineRowTall}`
                      : styles.timelineRow
                  }
                >
                  <AppButton
                    variant="unstyled"
                    className={styles.rowLabelCell}
                    onClick={() => setSelectedMovement(movement)}
                    data-tooltip={`Open program notes for ${movement.name}`}
                  >
                    <span
                      className={styles.rowAccentBar}
                      style={{ backgroundColor: movement.accentColor }}
                      aria-hidden="true"
                    />
                    <div className={styles.rowLabelBody}>
                      <span className={styles.rowTitle}>{movement.name}</span>
                      <span className={styles.rowPeriod}>{movement.period}</span>
                    </div>
                  </AppButton>

                  <div className={styles.rowTrackCell}>
                    {ACADEMIC_DECADE_MARKS.map((decade) => (
                      <span
                        key={decade}
                        className={styles.gridLine}
                        style={{ left: `${getYearPercent(decade)}%` }}
                        aria-hidden="true"
                      />
                    ))}

                    <button
                      type="button"
                      className={styles.spanBar}
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        backgroundColor: movement.accentSoftBg,
                        borderColor: movement.accentBorder,
                      }}
                      onClick={() => setSelectedMovement(movement)}
                      aria-label={`${movement.name}: ${movement.period}`}
                      data-tooltip={`${movement.name} (${movement.startYear}–${movement.endYear}) — Click for program notes`}
                    >
                      <span
                        className={styles.spanBarEdge}
                        style={{ backgroundColor: movement.accentColor }}
                        aria-hidden="true"
                      />
                    </button>

                    {movement.works.map((work, workIndex) => {
                      const workLeftPct = getYearPercent(work.year);
                      const pinTopPct = tops[workIndex] ?? 50;
                      return (
                        <button
                          key={`${movement.id}-${work.composer}-${work.title}`}
                          type="button"
                          className={styles.workPin}
                          style={{
                            left: `${workLeftPct}%`,
                            top: `${pinTopPct}%`,
                            borderColor: movement.accentColor,
                          }}
                          onClick={() => setSelectedMovement(movement)}
                          aria-label={`${work.composer} — ${work.title} (${work.year})`}
                          data-tooltip={`${work.year} · ${work.composer} — ${work.title}`}
                        >
                          <span
                            className={styles.workPinDot}
                            style={{ backgroundColor: movement.accentColor }}
                            aria-hidden="true"
                          />
                          <span className={styles.workPinText}>
                            {work.composer.split(' ').slice(-1)[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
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
                  { label: 'Movements', value: 'cards' },
                ]}
              />
            </div>

            <div className={`${styles.controlGroup} ${styles.searchGroup}`}>
              <label htmlFor="academic-search" className={styles.controlLabel}>
                Search traditions & works
              </label>
              <Input
                id="academic-search"
                allowClear
                prefix={<IconSearch className={styles.searchIcon} />}
                placeholder="Movement, composer, work, technique…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <div className={`${styles.controlGroup} ${styles.composerGroup}`}>
              <Text variant="label">Composer</Text>
              <Select
                allowClear
                showSearch
                placeholder="All composers"
                value={selectedComposer}
                onChange={(value) => setSelectedComposer(value ?? null)}
                options={ALL_COMPOSERS.map((composer) => ({
                  label: composer,
                  value: composer,
                }))}
                className={styles.composerSelect}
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

            {hasActiveFilters && (
              <AppButton variant="link" className={styles.clearBtn} onClick={handleResetFilters}>
                Clear filters
              </AppButton>
            )}
          </Flex>
        </div>
      </section>

      <Layout.Content className={styles.stage}>{renderContent()}</Layout.Content>

      <AcademicDetailDrawer
        movement={selectedMovement}
        allMovements={academicMovements}
        onClose={() => setSelectedMovement(null)}
        onSelectMovement={setSelectedMovement}
        onFilterByComposer={handleFilterByComposer}
      />
    </Layout>
  );
};

export default AcademicMusicPage;
