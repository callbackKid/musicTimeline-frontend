import { useCallback, useMemo, useState } from 'react';

import {
  type AmericanJazzMusician,
  americanJazzMusicians,
  type AmericanJazzStyleId,
  americanJazzStyles,
  filterAmericanJazzMusicians,
  recordingBelongsToStyle,
} from '@/entities/american-jazz-styles';

export const useAmericanJazzState = () => {
  const [search, setSearch] = useState('');
  const [selectedStyleIds, setSelectedStyleIds] = useState<AmericanJazzStyleId[]>([]);
  // Keep the drawer mounted after first use so it can restore focus on close.
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [selectedMusician, setSelectedMusician] = useState<AmericanJazzMusician | null>(null);
  const [highlightedRecordingId, setHighlightedRecordingId] = useState<string | null>(null);

  const filteredMusicians = useMemo(
    () => filterAmericanJazzMusicians(americanJazzMusicians, { search, selectedStyleIds }),
    [search, selectedStyleIds]
  );

  const filteredRecordingsCount = useMemo(
    () =>
      filteredMusicians.reduce((sum, musician) => {
        const count =
          selectedStyleIds.length === 0
            ? musician.recordings.length
            : musician.recordings.filter((rec) =>
                selectedStyleIds.some((styleId) => recordingBelongsToStyle(rec, styleId))
              ).length;
        return sum + count;
      }, 0),
    [filteredMusicians, selectedStyleIds]
  );

  const visibleStyles = useMemo(
    () =>
      selectedStyleIds.length === 0
        ? americanJazzStyles
        : americanJazzStyles.filter((style) => selectedStyleIds.includes(style.id)),
    [selectedStyleIds]
  );

  const hasActiveFilters = search.trim().length > 0 || selectedStyleIds.length > 0;

  const handleToggleStyle = useCallback((styleId: AmericanJazzStyleId) => {
    setSelectedStyleIds((previous) =>
      previous.includes(styleId) ? previous.filter((id) => id !== styleId) : [...previous, styleId]
    );
  }, []);

  const handleClearStyles = useCallback(() => {
    setSelectedStyleIds([]);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setSelectedStyleIds([]);
  }, []);

  const handleSelectMusician = useCallback(
    (musician: AmericanJazzMusician, recordingId: string | null = null) => {
      setHasOpenedDrawer(true);
      setSelectedMusician(musician);
      setHighlightedRecordingId(recordingId);
    },
    []
  );

  const handleCloseDrawer = useCallback(() => {
    setSelectedMusician(null);
    setHighlightedRecordingId(null);
  }, []);

  const handleFilterByStyle = useCallback((styleId: AmericanJazzStyleId) => {
    setSelectedStyleIds([styleId]);
    setSelectedMusician(null);
    setHighlightedRecordingId(null);
  }, []);

  return {
    allStyles: americanJazzStyles,
    visibleStyles,
    search,
    setSearch,
    selectedStyleIds,
    handleToggleStyle,
    handleClearStyles,
    hasOpenedDrawer,
    selectedMusician,
    highlightedRecordingId,
    filteredMusicians,
    filteredRecordingsCount,
    hasActiveFilters,
    handleResetFilters,
    handleSelectMusician,
    handleCloseDrawer,
    handleFilterByStyle,
  };
};
