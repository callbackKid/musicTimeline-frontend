import { ACADEMIC_FIRST_YEAR, ACADEMIC_LAST_YEAR } from '@/shared/lib/academicPeriod';

const YEARS_PER_DECADE = 10;
const TIMELINE_END_YEAR = Math.ceil(ACADEMIC_LAST_YEAR / YEARS_PER_DECADE) * YEARS_PER_DECADE;
const TIMELINE_YEARS = TIMELINE_END_YEAR - ACADEMIC_FIRST_YEAR;
const PIXELS_PER_YEAR = 7;
const MIN_MARK_WIDTH = 46; // Four digits and space for the next tick.
const MARK_INTERVALS = [5, 10, 20] as const;
const LEFT_EDGE_ALIGN_PCT = 8;
const RIGHT_EDGE_ALIGN_PCT = 92;

const PIN_BASE_WIDTH_PX = 52;
const PIN_CHAR_WIDTH_PX = 5.8;
const PIN_HORIZONTAL_GAP_PX = 7;
const PIN_LANE_HEIGHT_PX = 23;
const ROW_MIN_HEIGHT_PX = 48;
const ROW_VERTICAL_PADDING_PX = 16;

export const STICKY_LABEL_WIDTH = 220;
export const BASE_TRACK_WIDTH = TIMELINE_YEARS * PIXELS_PER_YEAR;

export type PinAnchor = 'left' | 'center' | 'right';

export const getTimelineMarks = (trackWidth: number): number[] => {
  const pixelsPerYear = trackWidth / TIMELINE_YEARS;
  const step =
    MARK_INTERVALS.find((years) => years * pixelsPerYear >= MIN_MARK_WIDTH) ?? MARK_INTERVALS[2];
  const marks: number[] = [];
  for (let year = ACADEMIC_FIRST_YEAR; year < TIMELINE_END_YEAR; year += step) {
    if ((TIMELINE_END_YEAR - year) * pixelsPerYear >= MIN_MARK_WIDTH) {
      marks.push(year);
    }
  }
  return marks;
};

export const getAcademicYearPercent = (year: number): number => {
  const clamped = Math.min(Math.max(year, ACADEMIC_FIRST_YEAR), TIMELINE_END_YEAR);
  return ((clamped - ACADEMIC_FIRST_YEAR) / TIMELINE_YEARS) * 100;
};

export const getPinAnchor = (leftPct: number): PinAnchor => {
  if (leftPct < LEFT_EDGE_ALIGN_PCT) {
    return 'left';
  }
  if (leftPct > RIGHT_EDGE_ALIGN_PCT) {
    return 'right';
  }
  return 'center';
};

export const shortenWorkLabel = (title: string): string => {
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

// Packs work pins into horizontal lanes using estimated pixel bounds so pins never overlap or clip.
export const computeWorkPinLayout = (
  works: { year: number; label: string }[],
  trackWidthPx: number
): { topPositionsPx: number[]; rowHeightPx: number } => {
  const placed = works
    .map((work, index) => {
      const leftPct = getAcademicYearPercent(work.year);
      const anchorX = (leftPct / 100) * trackWidthPx;
      const estimatedWidth = PIN_BASE_WIDTH_PX + work.label.length * PIN_CHAR_WIDTH_PX;
      const anchor = getPinAnchor(leftPct);
      let left = anchorX - estimatedWidth / 2;
      if (anchor === 'left') {
        left = anchorX;
      } else if (anchor === 'right') {
        left = anchorX - estimatedWidth;
      }
      return {
        index,
        left,
        right: left + estimatedWidth,
      };
    })
    .sort((a, b) => a.left - b.left);

  const laneRightEdges: number[] = [];
  const laneByIndex = new Array<number>(works.length).fill(0);

  for (const item of placed) {
    let chosenLane = laneRightEdges.findIndex(
      (rightEdge) => item.left >= rightEdge + PIN_HORIZONTAL_GAP_PX
    );
    if (chosenLane === -1) {
      chosenLane = laneRightEdges.length;
      laneRightEdges.push(item.right);
    } else {
      laneRightEdges[chosenLane] = item.right;
    }
    laneByIndex[item.index] = chosenLane;
  }

  const laneCount = Math.max(1, laneRightEdges.length);
  const rowHeightPx = Math.max(
    ROW_MIN_HEIGHT_PX,
    ROW_VERTICAL_PADDING_PX + laneCount * PIN_LANE_HEIGHT_PX
  );
  const totalLanesHeight = laneCount * PIN_LANE_HEIGHT_PX;
  const firstLaneCenter = (rowHeightPx - totalLanesHeight) / 2 + PIN_LANE_HEIGHT_PX / 2;
  const topPositionsPx = laneByIndex.map((lane) =>
    Math.round(firstLaneCenter + lane * PIN_LANE_HEIGHT_PX)
  );

  return { topPositionsPx, rowHeightPx };
};
