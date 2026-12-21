import {
  AMERICAN_JAZZ_BRANCH_LANES,
  AMERICAN_JAZZ_EDGES,
  AMERICAN_JAZZ_STYLE_LANE,
  type AmericanJazzBranchLane,
  type AmericanJazzBranchLaneId,
  type AmericanJazzEdgeKind,
  type AmericanJazzMusician,
  type AmericanJazzRecording,
  type AmericanJazzStyle,
  type AmericanJazzStyleId,
  recordingBelongsToStyle,
} from '@/entities/american-jazz-styles';
import {
  buildBranchLink,
  buildBranchLinkClip,
  getBranchLinkPort,
} from '@/shared/lib/branchEdgeRouting';

export const JAZZ_GRAPH_LABEL_WIDTH = 176;
export const JAZZ_GRAPH_MOBILE_LABEL_WIDTH = 116;
export const JAZZ_GRAPH_BASE_TRACK_WIDTH = 1280;

const GRAPH_START_YEAR = 1890;
const COLLAPSED_END_YEAR = 1990;
const EXTENDED_END_YEAR = 2026;
const TRACK_PADDING_LEFT = 56;
const TRACK_PADDING_RIGHT = 120;
const LANE_TOP_PADDING = 46;
const LANE_BOTTOM_PADDING = 44;
const CENTER_AXIS_HEIGHT = 38;
const CENTER_AXIS_AFTER_LANE_INDEX = 3;
const MIN_STYLE_GAP_PX = 148; // Includes circle caption and horizontal clearance.
const STYLE_ROW_HEIGHT = 56;
const MUSICIAN_ROW_HEIGHT = 44;
const RECORDING_ROW_HEIGHT = 34;
const EXPANSION_TOP_GAP = 30;
const EXPANSION_BOTTOM_GAP = 14;
const STYLE_NODE_RADIUS = 13;
const AXIS_STEP_CANDIDATES = [1, 2, 5, 10, 20, 50] as const;
const MIN_AXIS_TICK_GAP_PX = 44;

export type JazzAxisMark = {
  year: number;
  isMajor: boolean;
};

export type JazzBranchRecordingNode = {
  key: string;
  recording: AmericanJazzRecording;
  musician: AmericanJazzMusician;
  styleId: AmericanJazzStyleId;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
};

export type JazzBranchMusicianNode = {
  key: string;
  musician: AmericanJazzMusician;
  styleId: AmericanJazzStyleId;
  recordings: AmericanJazzRecording[];
  isExpanded: boolean;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
  recordingNodes: JazzBranchRecordingNode[];
};

export type JazzBranchStyleNode = {
  style: AmericanJazzStyle;
  laneId: AmericanJazzBranchLaneId;
  musicians: AmericanJazzMusician[];
  isExpanded: boolean;
  isMatched: boolean;
  x: number;
  y: number;
  accentColor: string;
  musicianNodes: JazzBranchMusicianNode[];
};

export type JazzBranchLaneLayout = {
  lane: AmericanJazzBranchLane;
  top: number;
  height: number;
  nodeY: number;
};

export type JazzBranchEdgeLayout = {
  key: string;
  from: AmericanJazzStyleId;
  to: AmericanJazzStyleId;
  kind: AmericanJazzEdgeKind;
  label: string;
  path: string;
  arrowPath: string;
  clipPath: string;
  accentColor: string;
};

export type AmericanJazzGraphLayout = {
  lanes: JazzBranchLaneLayout[];
  centerAxisTop: number;
  centerAxisHeight: number;
  totalHeight: number;
  endYear: number;
  trackWidthPx: number;
  styleNodes: JazzBranchStyleNode[];
  edges: JazzBranchEdgeLayout[];
};

const getUsableWidth = (trackWidthPx: number): number =>
  Math.max(200, trackWidthPx - TRACK_PADDING_LEFT - TRACK_PADDING_RIGHT);

export const getJazzGraphYearX = (year: number, trackWidthPx: number, endYear: number): number => {
  const usableWidth = getUsableWidth(trackWidthPx);
  const clamped = Math.min(Math.max(year, GRAPH_START_YEAR), endYear);
  const ratio = (clamped - GRAPH_START_YEAR) / (endYear - GRAPH_START_YEAR);
  return Math.round(TRACK_PADDING_LEFT + ratio * usableWidth);
};

export const getJazzGraphAxisMarks = (trackWidthPx: number, endYear: number): JazzAxisMark[] => {
  const usableWidth = getUsableWidth(trackWidthPx);
  const pixelsPerYear = usableWidth / (endYear - GRAPH_START_YEAR);
  const step =
    AXIS_STEP_CANDIDATES.find((candidate) => candidate * pixelsPerYear >= MIN_AXIS_TICK_GAP_PX) ??
    50;

  const left = getJazzGraphYearX(GRAPH_START_YEAR, trackWidthPx, endYear);
  const right = getJazzGraphYearX(endYear, trackWidthPx, endYear);
  const marks: JazzAxisMark[] = [{ year: GRAPH_START_YEAR, isMajor: true }];
  for (let year = Math.ceil(GRAPH_START_YEAR / step) * step; year < endYear; year += step) {
    const markX = getJazzGraphYearX(year, trackWidthPx, endYear);
    if (markX - left >= MIN_AXIS_TICK_GAP_PX && right - markX >= MIN_AXIS_TICK_GAP_PX) {
      marks.push({ year, isMajor: year % 10 === 0 });
    }
  }
  marks.push({ year: endYear, isMajor: true });
  return marks;
};

export const buildJazzBranchPath = (x1: number, y1: number, x2: number, y2: number): string => {
  if (Math.abs(y1 - y2) < 1) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const controlOffset = Math.max(30, Math.min(110, Math.abs(x2 - x1) * 0.45));
  return `M ${x1} ${y1} C ${x1 + controlOffset} ${y1}, ${x2 - controlOffset} ${y2}, ${x2} ${y2}`;
};

const getRecordingsForStyle = (
  musician: AmericanJazzMusician,
  styleId: AmericanJazzStyleId
): AmericanJazzRecording[] =>
  musician.recordings
    .filter((recording) => recordingBelongsToStyle(recording, styleId))
    .sort((a, b) => a.year - b.year);

export const computeAmericanJazzGraphLayout = (options: {
  styles: readonly AmericanJazzStyle[];
  filteredMusicians: readonly AmericanJazzMusician[];
  expandedStyleIds: ReadonlySet<AmericanJazzStyleId>;
  expandedMusicianKeys: ReadonlySet<string>;
  baseTrackWidthPx: number;
  zoom: number;
}): AmericanJazzGraphLayout => {
  const {
    styles,
    filteredMusicians,
    expandedStyleIds,
    expandedMusicianKeys,
    baseTrackWidthPx,
    zoom,
  } = options;

  const musiciansByStyle = new Map<AmericanJazzStyleId, AmericanJazzMusician[]>();
  for (const musician of filteredMusicians) {
    for (const styleId of musician.styleIds) {
      const bucket = musiciansByStyle.get(styleId);
      if (bucket !== undefined) {
        bucket.push(musician);
      } else {
        musiciansByStyle.set(styleId, [musician]);
      }
    }
  }

  let hasExpansion = false;
  for (const style of styles) {
    if (expandedStyleIds.has(style.id) && (musiciansByStyle.get(style.id)?.length ?? 0) > 0) {
      hasExpansion = true;
      break;
    }
  }

  const endYear = hasExpansion ? EXTENDED_END_YEAR : COLLAPSED_END_YEAR;
  const trackWidthPx = Math.round(baseTrackWidthPx * zoom);
  const rowPlacementWidth = baseTrackWidthPx;

  const stylesByLane = new Map<AmericanJazzBranchLaneId, AmericanJazzStyle[]>();
  for (const lane of AMERICAN_JAZZ_BRANCH_LANES) {
    stylesByLane.set(lane.id, []);
  }
  for (const style of styles) {
    const laneId = AMERICAN_JAZZ_STYLE_LANE[style.id];
    stylesByLane.get(laneId)?.push(style);
  }

  const activeLanes = AMERICAN_JAZZ_BRANCH_LANES.filter(
    (lane) => (stylesByLane.get(lane.id)?.length ?? 0) > 0
  );
  const axisAfterLaneIndex =
    activeLanes.length === AMERICAN_JAZZ_BRANCH_LANES.length
      ? CENTER_AXIS_AFTER_LANE_INDEX
      : Math.max(0, Math.floor((activeLanes.length - 1) / 2));

  const lanes: JazzBranchLaneLayout[] = [];
  const styleNodes: JazzBranchStyleNode[] = [];
  const styleNodeById = new Map<AmericanJazzStyleId, JazzBranchStyleNode>();

  let currentTop = 0;
  let centerAxisTop = 0;

  for (let laneIndex = 0; laneIndex < activeLanes.length; laneIndex++) {
    const lane = activeLanes[laneIndex];
    if (lane === undefined) {
      continue;
    }

    const laneStyles = (stylesByLane.get(lane.id) ?? [])
      .slice()
      .sort((a, b) => a.startYear - b.startYear);

    const laneTop = currentTop;
    const nodeY = laneTop + LANE_TOP_PADDING;
    const lastXByRow: number[] = [];
    const placedStyles: Array<{
      style: AmericanJazzStyle;
      x: number;
      y: number;
      musicians: AmericanJazzMusician[];
      isExpanded: boolean;
    }> = [];

    for (const style of laneStyles) {
      const nodeX = getJazzGraphYearX(style.startYear, trackWidthPx, endYear);
      const placementX = getJazzGraphYearX(style.startYear, rowPlacementWidth, endYear);
      const availableRow = lastXByRow.findIndex((lastX) => placementX - lastX >= MIN_STYLE_GAP_PX);
      const row = availableRow === -1 ? lastXByRow.length : availableRow;
      lastXByRow[row] = placementX;

      const styleMusicians = (musiciansByStyle.get(style.id) ?? []).slice().sort((a, b) => {
        const yearA = getRecordingsForStyle(a, style.id)[0]?.year ?? a.born ?? style.startYear;
        const yearB = getRecordingsForStyle(b, style.id)[0]?.year ?? b.born ?? style.startYear;
        return yearA !== yearB ? yearA - yearB : a.name.localeCompare(b.name);
      });
      const isExpanded = expandedStyleIds.has(style.id) && styleMusicians.length > 0;

      placedStyles.push({
        style,
        x: nodeX,
        y: nodeY + row * STYLE_ROW_HEIGHT,
        musicians: styleMusicians,
        isExpanded,
      });
    }

    const lastStyleY = nodeY + Math.max(0, lastXByRow.length - 1) * STYLE_ROW_HEIGHT;
    let expansionBottomY = lastStyleY + LANE_BOTTOM_PADDING;
    let nextExpansionY = lastStyleY + EXPANSION_TOP_GAP;

    for (const item of placedStyles) {
      const musicianNodes: JazzBranchMusicianNode[] = [];

      if (item.isExpanded) {
        for (const musician of item.musicians) {
          const musicianKey = `${item.style.id}:${musician.id}`;
          const recordings = getRecordingsForStyle(musician, item.style.id);
          const earliestYear = recordings[0]?.year ?? musician.born ?? item.style.startYear;
          const musicianX = getJazzGraphYearX(earliestYear, trackWidthPx, endYear);
          const musicianY = nextExpansionY + Math.round(MUSICIAN_ROW_HEIGHT / 2);
          nextExpansionY += MUSICIAN_ROW_HEIGHT;

          const isMusicianExpanded = expandedMusicianKeys.has(musicianKey);
          const recordingNodes: JazzBranchRecordingNode[] = [];

          if (isMusicianExpanded) {
            for (const recording of recordings) {
              const recX = getJazzGraphYearX(recording.year, trackWidthPx, endYear);
              const recY = nextExpansionY + Math.round(RECORDING_ROW_HEIGHT / 2);
              nextExpansionY += RECORDING_ROW_HEIGHT;
              recordingNodes.push({
                key: `${musicianKey}:${recording.id}`,
                recording,
                musician,
                styleId: item.style.id,
                x: recX,
                y: recY,
                parentX: musicianX,
                parentY: musicianY,
                accentColor: lane.accentColor,
              });
            }
          }

          musicianNodes.push({
            key: musicianKey,
            musician,
            styleId: item.style.id,
            recordings,
            isExpanded: isMusicianExpanded,
            x: musicianX,
            y: musicianY,
            parentX: item.x,
            parentY: item.y,
            accentColor: lane.accentColor,
            recordingNodes,
          });
        }
        expansionBottomY = Math.max(expansionBottomY, nextExpansionY + EXPANSION_BOTTOM_GAP);
      }

      const styleNode: JazzBranchStyleNode = {
        style: item.style,
        laneId: lane.id,
        musicians: item.musicians,
        isExpanded: item.isExpanded,
        isMatched: item.musicians.length > 0,
        x: item.x,
        y: item.y,
        accentColor: lane.accentColor,
        musicianNodes,
      };
      styleNodes.push(styleNode);
      styleNodeById.set(item.style.id, styleNode);
    }

    const laneHeight = expansionBottomY - laneTop;
    lanes.push({ lane, top: laneTop, height: laneHeight, nodeY });
    currentTop += laneHeight;

    if (laneIndex === axisAfterLaneIndex) {
      centerAxisTop = currentTop;
      currentTop += CENTER_AXIS_HEIGHT;
    }
  }

  const incomingLinks = new Map<
    JazzBranchStyleNode,
    Array<{ source: JazzBranchStyleNode; kind: AmericanJazzEdgeKind; label: string }>
  >();
  for (const edge of AMERICAN_JAZZ_EDGES) {
    const source = styleNodeById.get(edge.from);
    const target = styleNodeById.get(edge.to);
    if (
      source === undefined ||
      target === undefined ||
      source.style.startYear >= target.style.startYear
    ) {
      continue;
    }
    const sources = incomingLinks.get(target) ?? [];
    sources.push({ source, kind: edge.kind, label: edge.label });
    incomingLinks.set(target, sources);
  }

  const edges: JazzBranchEdgeLayout[] = [];
  for (const [target, links] of incomingLinks) {
    const occupiedPorts = new Set<number>();
    // Short links have the least room to turn and get first pick of the incoming ports.
    links.sort((first, second) => second.source.x - first.source.x);
    for (const { source, kind, label } of links) {
      const angle = getBranchLinkPort(source, target, occupiedPorts, STYLE_NODE_RADIUS);
      occupiedPorts.add(angle);
      const route = buildBranchLink(source, target, angle, styleNodes, {
        nodeRadius: STYLE_NODE_RADIUS,
        hasArrow: kind !== 'overlap',
      });
      edges.push({
        key: `${source.style.id}->${target.style.id}`,
        from: source.style.id,
        to: target.style.id,
        kind,
        label,
        path: route.path,
        arrowPath: route.arrowPath,
        clipPath: buildBranchLinkClip(source, STYLE_NODE_RADIUS, trackWidthPx, currentTop),
        accentColor: target.accentColor,
      });
    }
  }

  return {
    lanes,
    centerAxisTop,
    centerAxisHeight: CENTER_AXIS_HEIGHT,
    totalHeight: currentTop,
    endYear,
    trackWidthPx,
    styleNodes,
    edges,
  };
};

export const getConnectedJazzStyleIds = (
  targetId: AmericanJazzStyleId | null,
  edges: readonly JazzBranchEdgeLayout[]
): ReadonlySet<AmericanJazzStyleId> => {
  const connected = new Set<AmericanJazzStyleId>();
  if (targetId === null) {
    return connected;
  }
  connected.add(targetId);
  for (const edge of edges) {
    if (edge.from === targetId) {
      connected.add(edge.to);
    }
    if (edge.to === targetId) {
      connected.add(edge.from);
    }
  }
  return connected;
};
