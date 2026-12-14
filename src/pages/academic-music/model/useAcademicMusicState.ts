import { useEffect, useMemo, useState } from 'react';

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

const readAcademicQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('academic-view');
  const group = params.get('academic-group');
  const country = params.get('academic-country');
  const movement = params.get('academic-movement');
  return {
    viewMode: view === 'timeline' || view === 'composers' ? view : 'graph',
    grouping:
      group === 'movement' || group === 'movement-country' || group === 'country-movement'
        ? group
        : 'country',
    search: params.get('academic-q') ?? '',
    country: academicComposers.find((composer) => composer.country === country)?.country ?? null,
    movement:
      getMovementsForCountry(academicComposers, null).find((item) => item.id === movement)?.id ??
      null,
  } as const;
};

export const useAcademicMusicState = () => {
  const [initial] = useState(readAcademicQuery);
  const [viewMode, setViewMode] = useState<AcademicViewMode>(initial.viewMode);
  const [grouping, setGrouping] = useState<AcademicGrouping>(initial.grouping);
  const [search, setSearch] = useState(initial.search);
  const [selectedCountry, setSelectedCountry] = useState<AcademicCountry | null>(initial.country);
  const [selectedMovementId, setSelectedMovementId] = useState<AcademicMovementId | null>(
    initial.movement
  );
  const [selectedComposer, setSelectedComposer] = useState<AcademicComposer | null>(null);
  const [highlightedWorkId, setHighlightedWorkId] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('tab') === 'jazz') {
      return;
    }
    const filters = {
      'academic-view': viewMode === 'graph' ? '' : viewMode,
      'academic-group': grouping === 'country' ? '' : grouping,
      'academic-q': search.trim(),
      'academic-country': selectedCountry ?? '',
      'academic-movement': selectedMovementId ?? '',
    };
    for (const [key, value] of Object.entries(filters)) {
      if (value.length > 0) {
        url.searchParams.set(key, value);
      } else {
        url.searchParams.delete(key);
      }
    }
    if (url.href !== window.location.href) {
      window.history.replaceState(window.history.state, '', url);
    }
  }, [viewMode, grouping, search, selectedCountry, selectedMovementId]);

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
      }).map((composer) => ({
        ...composer,
        works:
          selectedMovementId === null
            ? composer.works
            : composer.works.filter((work) => workBelongsToMovement(work, selectedMovementId)),
      })),
    [search, selectedCountry, selectedMovementId]
  );

  const filteredWorksCount = useMemo(
    () => filteredComposers.reduce((total, composer) => total + composer.works.length, 0),
    [filteredComposers]
  );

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
        selectedMovementId
      ),
    [filteredComposers, filteredMovements, grouping, selectedMovementId]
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
    setSelectedComposer(academicComposers.find((item) => item.id === composer.id) ?? composer);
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
