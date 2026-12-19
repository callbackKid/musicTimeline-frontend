import { americanJazzStyles } from '../model/styles';
import type {
  AmericanJazzMusician,
  AmericanJazzRecording,
  AmericanJazzStyle,
  AmericanJazzStyleId,
} from '../model/types';

const stylesById = new Map<AmericanJazzStyleId, AmericanJazzStyle>(
  americanJazzStyles.map((style) => [style.id, style])
);

const fallbackStyle: AmericanJazzStyle = {
  id: 'blues',
  name: 'Blues',
  period: 'Late 1890s–1930s',
  startYear: 1895,
  endYear: 1935,
  description: '',
  accentColor: 'var(--genre-modal)',
  accentSoftBg: 'var(--genre-modal-bg)',
  accentBorder: 'var(--genre-modal-border)',
};

export const getAmericanJazzStyleById = (styleId: AmericanJazzStyleId): AmericanJazzStyle =>
  stylesById.get(styleId) ?? fallbackStyle;

export const recordingBelongsToStyle = (
  recording: AmericanJazzRecording,
  styleId: AmericanJazzStyleId
): boolean =>
  recording.styleId === styleId || recording.relatedStyleIds?.includes(styleId) === true;

export const filterAmericanJazzMusicians = (
  musicians: readonly AmericanJazzMusician[],
  options: {
    search: string;
    selectedStyleIds: readonly AmericanJazzStyleId[];
  }
): AmericanJazzMusician[] => {
  const query = options.search.trim().toLowerCase();
  const hasStyleFilter = options.selectedStyleIds.length > 0;

  return musicians.filter((musician) => {
    if (
      hasStyleFilter &&
      !options.selectedStyleIds.some((styleId) => musician.styleIds.includes(styleId))
    ) {
      return false;
    }

    if (query.length > 0) {
      const matchesProfile =
        musician.name.toLowerCase().includes(query) ||
        musician.summary.toLowerCase().includes(query) ||
        musician.instruments.some((instrument) => instrument.toLowerCase().includes(query));
      const matchesRecording = musician.recordings.some(
        (recording) =>
          (!hasStyleFilter ||
            options.selectedStyleIds.some((styleId) =>
              recordingBelongsToStyle(recording, styleId)
            )) &&
          (recording.title.toLowerCase().includes(query) ||
            recording.label.toLowerCase().includes(query) ||
            recording.note?.toLowerCase().includes(query) === true ||
            String(recording.year).includes(query))
      );
      if (!matchesProfile && !matchesRecording) {
        return false;
      }
    }

    return true;
  });
};
