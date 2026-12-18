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
  const [selectedStyleId, setSelectedStyleId] = useState<AmericanJazzStyleId | null>(null);
  const [selectedMusician, setSelectedMusician] = useState<AmericanJazzMusician | null>(null);
  const [highlightedRecordingId, setHighlightedRecordingId] = useState<string | null>(null);

  const filteredMusicians = useMemo(
    () => filterAmericanJazzMusicians(americanJazzMusicians, { search, selectedStyleId }),
    [search, selectedStyleId]
  );

  const filteredRecordingsCount = useMemo(
    () =>
      filteredMusicians.reduce((sum, musician) => {
        const count =
          selectedStyleId === null
            ? musician.recordings.length
            : musician.recordings.filter((rec) => recordingBelongsToStyle(rec, selectedStyleId))
                .length;
        return sum + count;
      }, 0),
    [filteredMusicians, selectedStyleId]
  );

  const visibleStyles = useMemo(
    () =>
      selectedStyleId === null
        ? americanJazzStyles
        : americanJazzStyles.filter((style) => style.id === selectedStyleId),
    [selectedStyleId]
  );

  const hasActiveFilters = search.trim().length > 0 || selectedStyleId !== null;

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setSelectedStyleId(null);
  }, []);

  const handleSelectMusician = useCallback(
    (musician: AmericanJazzMusician, recordingId: string | null = null) => {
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
    setSelectedStyleId(styleId);
    setSelectedMusician(null);
    setHighlightedRecordingId(null);
  }, []);

  return {
    allStyles: americanJazzStyles,
    visibleStyles,
    search,
    setSearch,
    selectedStyleId,
    setSelectedStyleId,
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
