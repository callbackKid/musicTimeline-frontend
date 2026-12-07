const TIMELINE_START_YEAR = 1890;
const TIMELINE_END_YEAR = 2026;
const LEFT_EDGE_ALIGN_PCT = 8;
const RIGHT_EDGE_ALIGN_PCT = 92;

const PIN_BASE_WIDTH_PX = 62;
const PIN_CHAR_WIDTH_PX = 6.6;
const PIN_HORIZONTAL_GAP_PX = 10;
const PIN_LANE_HEIGHT_PX = 30;
const ROW_MIN_HEIGHT_PX = 70;
const ROW_VERTICAL_PADDING_PX = 28;

export const STICKY_LABEL_WIDTH = 280;
export const BASE_TRACK_WIDTH = 1040;
export const HALF_DECADE_ZOOM_THRESHOLD = 1.75;
export const HALF_DECADE_MARKS = [
  1895, 1905, 1915, 1925, 1935, 1945, 1955, 1965, 1975, 1985, 1995, 2005, 2015,
] as const;

export type PinAnchor = 'left' | 'center' | 'right';

// Maps 1890–2026 linearly across the full track width with room for the final decade label.
export const getAcademicYearPercent = (year: number): number => {
  const clamped = Math.min(Math.max(year, TIMELINE_START_YEAR), TIMELINE_END_YEAR);
  return ((clamped - TIMELINE_START_YEAR) / (TIMELINE_END_YEAR - TIMELINE_START_YEAR)) * 100;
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
