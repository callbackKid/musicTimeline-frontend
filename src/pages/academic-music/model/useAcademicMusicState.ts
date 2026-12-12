import { useMemo, useState } from 'react';

import {
  ACADEMIC_TRADITION_LABELS,
  type AcademicComposer,
  academicComposers,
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
  const [selectedMovementId, setSelectedMovementId] = useState<string | null>(null);
  const [selectedComposer, setSelectedComposer] = useState<AcademicComposer | null>(null);
  const [highlightedWorkId, setHighlightedWorkId] = useState<string | null>(null);

  const filteredComposers = useMemo(
    () =>
      filterAcademicComposers(academicComposers, {
        search,
        selectedTradition,
        selectedMovementId,
      }),
    [search, selectedTradition, selectedMovementId]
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
    search.trim().length > 0 || selectedTradition !== 'all' || selectedMovementId !== null;

  const handleViewModeChange = (nextMode: AcademicViewMode) => {
    setViewMode(nextMode);
    window.scrollTo({ top: 0 });
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedTradition('all');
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
    setViewMode: handleViewModeChange,
    timelineGrouping,
    setTimelineGrouping,
    search,
    setSearch,
    selectedTradition,
    setSelectedTradition,
    selectedMovementId,
    setSelectedMovementId,
    selectedComposer,
    highlightedWorkId,
    filteredComposers,
    filteredWorksCount,
    groupedTimelineSections,
    hasActiveFilters,
    handleResetFilters,
    handleOpenComposer,
    handleCloseDrawer,
    handleFilterByMovement,
  };
};
