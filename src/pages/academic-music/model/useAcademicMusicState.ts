import { useMemo, useState } from 'react';

import {
  type AcademicComposer,
  academicComposers,
  type AcademicCountry,
  type AcademicMovementId,
  academicMovements,
  filterAcademicComposers,
  getCountriesForMovement,
  getMovementsForCountry,
  workBelongsToMovement,
} from '@/entities/academic-movements';

import { buildGroupedComposerSections } from '../lib/groupComposers';
import type { AcademicGrouping, AcademicViewMode, GroupedComposerSection } from './types';

export const TOTAL_ACADEMIC_WORKS_COUNT = academicComposers.reduce(
  (sum, composer) => sum + composer.works.length,
  0
);

export const useAcademicMusicState = () => {
  const [viewMode, setViewMode] = useState<AcademicViewMode>('graph');
  const [grouping, setGrouping] = useState<AcademicGrouping>('country');
  const [search, setSearch] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<AcademicCountry | null>(null);
  const [selectedMovementId, setSelectedMovementId] = useState<AcademicMovementId | null>(null);
  const [selectedComposer, setSelectedComposer] = useState<AcademicComposer | null>(null);
  const [highlightedWorkId, setHighlightedWorkId] = useState<string | null>(null);

  const availableCountries = useMemo(
    () => getCountriesForMovement(academicComposers, selectedMovementId),
    [selectedMovementId]
  );

  const availableMovements = useMemo(
    () => getMovementsForCountry(academicComposers, selectedCountry),
    [selectedCountry]
  );

  const filteredComposers = useMemo(
    () =>
      filterAcademicComposers(academicComposers, {
        search,
        selectedCountry,
        selectedMovementId,
      }),
    [search, selectedCountry, selectedMovementId]
  );

  const isGroupedByMovement = grouping !== 'country';
  const groupedMovementId = isGroupedByMovement ? selectedMovementId : null;

  const filteredWorksCount = useMemo(() => {
    const works = filteredComposers.flatMap((composer) => composer.works);
    return groupedMovementId === null
      ? works.length
      : works.filter((work) => workBelongsToMovement(work, groupedMovementId)).length;
  }, [filteredComposers, groupedMovementId]);

  const filteredMovements = useMemo(() => {
    const activeMovementIds = new Set(
      filteredComposers.flatMap((composer) => composer.movementIds)
    );
    return academicMovements.filter((movement) => activeMovementIds.has(movement.id));
  }, [filteredComposers]);

  const groupedSections = useMemo<GroupedComposerSection[]>(
    () =>
      buildGroupedComposerSections(
        filteredComposers,
        filteredMovements,
        grouping,
        groupedMovementId
      ),
    [filteredComposers, filteredMovements, grouping, groupedMovementId]
  );

  const hasActiveFilters =
    search.trim().length > 0 || selectedCountry !== null || selectedMovementId !== null;

  const handleViewModeChange = (nextMode: AcademicViewMode) => {
    setViewMode(nextMode);
    window.scrollTo({ top: 0 });
  };

  const handleCountryChange = (nextCountry: AcademicCountry | null) => {
    setSelectedCountry(nextCountry);
    if (selectedMovementId !== null) {
      const nextMovements = getMovementsForCountry(academicComposers, nextCountry);
      if (!nextMovements.some((movement) => movement.id === selectedMovementId)) {
        setSelectedMovementId(null);
      }
    }
  };

  const handleMovementChange = (nextMovementId: AcademicMovementId | null) => {
    setSelectedMovementId(nextMovementId);
    if (selectedCountry !== null) {
      const nextCountries = getCountriesForMovement(academicComposers, nextMovementId);
      if (!nextCountries.includes(selectedCountry)) {
        setSelectedCountry(null);
      }
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCountry(null);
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

  const handleFilterByMovement = (movementId: AcademicMovementId) => {
    handleMovementChange(movementId);
    setSelectedComposer(null);
    setHighlightedWorkId(null);
  };

  return {
    viewMode,
    setViewMode: handleViewModeChange,
    grouping,
    setGrouping,
    search,
    setSearch,
    availableCountries,
    selectedCountry,
    setSelectedCountry: handleCountryChange,
    availableMovements,
    selectedMovementId,
    setSelectedMovementId: handleMovementChange,
    selectedComposer,
    highlightedWorkId,
    filteredComposers,
    filteredWorksCount,
    groupedSections,
    hasActiveFilters,
    handleResetFilters,
    handleOpenComposer,
    handleCloseDrawer,
    handleFilterByMovement,
  };
};
