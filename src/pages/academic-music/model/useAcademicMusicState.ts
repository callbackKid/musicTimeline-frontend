import { useMemo, useState } from 'react';

import {
  ACADEMIC_TRADITION_LABELS,
  type AcademicComposer,
  academicComposers,
  type AcademicEra,
  academicMovements,
  filterAcademicComposers,
} from '@/entities/academic-movements';

import type {
  AcademicTimelineGrouping,
  AcademicViewMode,
  GroupedComposerSection,
  TraditionFilter,
} from './types';

export const TOTAL_ACADEMIC_WORKS_COUNT = academicComposers.reduce(
  (sum, composer) => sum + composer.works.length,
  0
);

export const useAcademicMusicState = () => {
  const [viewMode, setViewMode] = useState<AcademicViewMode>('timeline');
  const [timelineGrouping, setTimelineGrouping] = useState<AcademicTimelineGrouping>('tradition');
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

  const groupedMovementId =
    viewMode === 'timeline' && timelineGrouping === 'movement' ? selectedMovementId : null;

  const filteredWorksCount = useMemo(() => {
    const works = filteredComposers.flatMap((composer) => composer.works);
    return groupedMovementId === null
      ? works.length
      : works.filter((work) => work.movementId === groupedMovementId).length;
  }, [filteredComposers, groupedMovementId]);

  const filteredMovements = useMemo(() => {
    const activeMovementIds = new Set(
      filteredComposers.flatMap((composer) => composer.movementIds)
    );
    return academicMovements.filter((movement) => activeMovementIds.has(movement.id));
  }, [filteredComposers]);

  const groupedTimelineSections = useMemo<GroupedComposerSection[]>(() => {
    if (timelineGrouping === 'movement') {
      return filteredMovements
        .filter((movement) => groupedMovementId === null || movement.id === groupedMovementId)
        .sort((a, b) => a.startYear - b.startYear)
        .map((movement) => ({
          id: movement.id,
          label: movement.name,
          movement,
          composers: filteredComposers.filter((composer) =>
            composer.movementIds.includes(movement.id)
          ),
        }));
    }

    const russian = filteredComposers.filter((composer) => composer.tradition === 'russian-soviet');
    const international = filteredComposers.filter(
      (composer) => composer.tradition === 'international'
    );
    const sections: GroupedComposerSection[] = [];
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
  }, [filteredComposers, filteredMovements, groupedMovementId, timelineGrouping]);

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

  const handleCloseDrawer = () => {
    setSelectedComposer(null);
    setHighlightedWorkId(null);
  };

  const handleFilterByMovement = (movementId: string) => {
    setSelectedMovementId(movementId);
    setSelectedComposer(null);
    setHighlightedWorkId(null);
  };

  return {
    viewMode,
    setViewMode,
    timelineGrouping,
    setTimelineGrouping,
    search,
    setSearch,
    selectedTradition,
    setSelectedTradition,
    selectedEras,
    selectedMovementId,
    setSelectedMovementId,
    selectedComposer,
    highlightedWorkId,
    eraCounts,
    filteredComposers,
    filteredWorksCount,
    groupedTimelineSections,
    filteredMovements,
    hasActiveFilters,
    toggleEra,
    handleResetFilters,
    handleOpenComposer,
    handleCloseDrawer,
    handleFilterByMovement,
  };
};
