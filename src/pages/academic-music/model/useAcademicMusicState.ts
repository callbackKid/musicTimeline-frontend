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
import { isAcademicDetailPath } from '@/shared/lib/archivePaths';

import {
  type AcademicDetail,
  getAcademicDetailPath,
  resolveAcademicDetail,
} from '../lib/academicDetailPath';
import { buildGroupedComposerSections } from '../lib/groupComposers';
import type { AcademicGrouping, AcademicViewMode, GroupedComposerSection } from './types';

const countDistinctWorks = (composers: readonly AcademicComposer[]): number =>
  new Set(composers.flatMap((composer) => composer.works.map((work) => work.id))).size;

export const TOTAL_ACADEMIC_WORKS_COUNT = countDistinctWorks(academicComposers);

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
  const [initialDetail] = useState(() => resolveAcademicDetail(window.location.pathname));
  const [detail, setDetail] = useState(initialDetail);
  const [hasInvalidDetail, setHasInvalidDetail] = useState(
    () => initialDetail === null && isAcademicDetailPath(window.location.pathname)
  );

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
    () => countDistinctWorks(filteredComposers),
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

  const navigateToDetail = (next: AcademicDetail | null) => {
    const url = new URL(window.location.href);
    url.pathname = next === null ? '/' : getAcademicDetailPath(next);
    if (url.href !== window.location.href) {
      window.history.pushState(null, '', url);
    }
    setDetail(next);
    setHasInvalidDetail(false);
  };

  const handleOpenComposer = (
    composer: AcademicComposer,
    workId: string | null = null,
    contextMovementId?: AcademicMovementId
  ) => {
    const fullComposer = academicComposers.find(({ id }) => id === composer.id) ?? composer;
    const work = fullComposer.works.find(({ id }) => id === workId) ?? null;
    const context = contextMovementId ?? selectedMovementId;
    const isInContext =
      context !== null &&
      (work === null
        ? fullComposer.movementIds.includes(context)
        : workBelongsToMovement(work, context));
    const movementId = isInContext ? context : (work?.movementId ?? fullComposer.primaryMovementId);
    navigateToDetail({ composer: fullComposer, movementId, work });
  };

  const handleCloseDrawer = () => {
    navigateToDetail(null);
  };

  const handleFilterByMovement = (movementId: AcademicMovementId) => {
    handleMovementChange(movementId);
    navigateToDetail(null);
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
    selectedComposer: detail?.composer ?? null,
    highlightedWorkId: detail?.work?.id ?? null,
    initialDetail,
    hasInvalidDetail: hasInvalidDetail && detail === null,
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
