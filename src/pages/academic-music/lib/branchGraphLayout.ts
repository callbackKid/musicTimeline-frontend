import {
  ACADEMIC_BRANCH_LANES,
  ACADEMIC_MOVEMENT_EDGES,
  type AcademicBranchLane,
  type AcademicBranchLaneId,
  type AcademicComposer,
  academicComposers,
  type AcademicMovement,
  type AcademicMovementEdgeKind,
  type AcademicMovementId,
  type AcademicWork,
  getWorkTimelineYear,
  MOVEMENT_BRANCH_LANE,
  workBelongsToMovement,
} from '@/entities/academic-movements';

import { type GraphPoint, routeMovementShaft } from './movementLinkRouting';

export const GRAPH_LABEL_WIDTH = 176;
export const GRAPH_BASE_TRACK_WIDTH = 1280;
const CATALOG_YEAR_PADDING = 10;
const EMPTY_CATALOG_YEAR = 1900;
const CATALOG_WORKS = academicComposers.flatMap(({ works }) => works);
const catalogYears = CATALOG_WORKS.map(getWorkTimelineYear);
const GRAPH_START_YEAR =
  (catalogYears.length === 0 ? EMPTY_CATALOG_YEAR : Math.min(...catalogYears)) -
  CATALOG_YEAR_PADDING;
const COLLAPSED_END_YEAR = 1980;
const EXTENDED_END_YEAR = 2030;
const EXPANDED_TRACK_SCALE = 1.5;
const END_YEAR_INCREMENT = 5;
const MOVEMENT_EDGE_YEARS: Partial<Record<AcademicMovementId, number>> = {
  'late-romanticism': GRAPH_START_YEAR,
};
const AXIS_STEP_CANDIDATES = [1, 2, 5, 10, 20, 50] as const;
const MIN_AXIS_TICK_GAP_PX = 44; // Minimum spacing so 4-digit year labels never collide.

export type GraphAxisMark = {
  year: number;
  isMajor: boolean;
};

const TRACK_PADDING_LEFT = 56;
const TRACK_PADDING_RIGHT = 120;
const LANE_TOP_PADDING = 46;
const LANE_BOTTOM_PADDING = 44;
const CENTER_AXIS_HEIGHT = 38;
const CENTER_AXIS_AFTER_LANE_INDEX = 3;
const MIN_MOVEMENT_GAP_PX = 156; // Includes the caption and horizontal spacing.
const MOVEMENT_ROW_HEIGHT = 56; // Leaves clearance below the circle for its caption.
const COMPOSER_ROW_HEIGHT = 44;
const WORK_ROW_HEIGHT = 34;
const EXPANSION_TOP_GAP = 32;
const EXPANSION_BOTTOM_GAP = 14;
const MOVEMENT_NODE_RADIUS = 13;
const LINK_ARROW_LENGTH = 9;
const LINK_ARROW_HALF_WIDTH = 3.5;
const LINK_APPROACH_LENGTH = 20; // Includes the straight shaft leading into the arrowhead.
const LINK_PORT_ANGLES = [0, -25, 25, -50, 50, -75, 75].map((degrees) => (degrees * Math.PI) / 180);
const MIN_LINK_CONTROL_GAP = 2;
const NODE_INTERIOR_INSET = 3;
const TREE_BRANCH_WIDTH = 40;
const TREE_BRANCH_DROP = 18;
const TREE_CARD_BOTTOM_CLEARANCE = 14;
const TREE_MAX_SPINE_DRIFT = 18;
const TREE_BRANCH_CONTROL_X = 18;

export type BranchWorkNode = {
  key: string;
  work: AcademicWork;
  composer: AcademicComposer;
  movementId: AcademicMovementId;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
};

export type BranchComposerNode = {
  key: string;
  composer: AcademicComposer;
  movementId: AcademicMovementId;
  works: AcademicWork[];
  isExpanded: boolean;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
  workNodes: BranchWorkNode[];
};

export type BranchMovementNode = {
  movement: AcademicMovement;
  laneId: AcademicBranchLaneId;
  composers: AcademicComposer[];
  isExpanded: boolean;
  isMatched: boolean;
  isStartYearOffset: boolean;
  x: number;
  y: number;
  accentColor: string;
  composerNodes: BranchComposerNode[];
};

export type BranchLaneLayout = {
  lane: AcademicBranchLane;
  top: number;
  height: number;
  nodeY: number;
};

export type BranchEdgeLayout = {
  key: string;
  from: AcademicMovementId;
  to: AcademicMovementId;
  kind: AcademicMovementEdgeKind;
  label: string;
  path: string;
  arrowPath: string;
  clipPath: string;
  accentColor: string;
};

export type BranchGraphLayout = {
  lanes: BranchLaneLayout[];
  centerAxisTop: number;
  centerAxisHeight: number;
  totalHeight: number;
  endYear: number;
  trackWidthPx: number;
  movementNodes: BranchMovementNode[];
  edges: BranchEdgeLayout[];
};

const getGraphUsableWidth = (trackWidthPx: number): number =>
  Math.max(200, trackWidthPx - TRACK_PADDING_LEFT - TRACK_PADDING_RIGHT);

const clampGraphYear = (year: number, endYear: number): number =>
  Math.min(Math.max(year, GRAPH_START_YEAR), endYear);

const getMovementPlotYear = (movement: AcademicMovement, endYear: number): number =>
  clampGraphYear(MOVEMENT_EDGE_YEARS[movement.id] ?? movement.startYear, endYear);

export const getGraphYearX = (year: number, trackWidthPx: number, endYear: number): number => {
  const usableWidth = getGraphUsableWidth(trackWidthPx);
  const clamped = clampGraphYear(year, endYear);
  const ratio = (clamped - GRAPH_START_YEAR) / (endYear - GRAPH_START_YEAR);
  return Math.round(TRACK_PADDING_LEFT + ratio * usableWidth);
};

export const getGraphAxisMarks = (trackWidthPx: number, endYear: number): GraphAxisMark[] => {
  const usableWidth = getGraphUsableWidth(trackWidthPx);
  const pixelsPerYear = usableWidth / (endYear - GRAPH_START_YEAR);
  const step =
    AXIS_STEP_CANDIDATES.find((candidate) => candidate * pixelsPerYear >= MIN_AXIS_TICK_GAP_PX) ??
    50;

  const left = getGraphYearX(GRAPH_START_YEAR, trackWidthPx, endYear);
  const right = getGraphYearX(endYear, trackWidthPx, endYear);
  const marks: GraphAxisMark[] = [{ year: GRAPH_START_YEAR, isMajor: true }];
  // Keep round calendar ticks while leaving room for the exact endpoints.
  for (let year = Math.ceil(GRAPH_START_YEAR / step) * step; year < endYear; year += step) {
    const markX = getGraphYearX(year, trackWidthPx, endYear);
    if (markX - left >= MIN_AXIS_TICK_GAP_PX && right - markX >= MIN_AXIS_TICK_GAP_PX) {
      marks.push({ year, isMajor: year % 10 === 0 });
    }
  }
  marks.push({ year: endYear, isMajor: true });
  return marks;
};

const getLinkPort = (
  source: GraphPoint,
  target: GraphPoint,
  occupiedPorts: ReadonlySet<number>
): number => {
  const gap = target.x - source.x;
  const rise = source.y - target.y;
  const preferredAngle = Math.atan2(rise, gap) / 2;
  const horizontalRoom = gap + MOVEMENT_NODE_RADIUS - NODE_INTERIOR_INSET;
  const approachRadius = MOVEMENT_NODE_RADIUS + LINK_APPROACH_LENGTH;
  const availablePorts = LINK_PORT_ANGLES.filter((angle) => !occupiedPorts.has(angle)).sort(
    (first, second) => Math.abs(first - preferredAngle) - Math.abs(second - preferredAngle)
  );
  return (
    availablePorts.find(
      (angle) =>
        Math.cos(angle) * approachRadius + MIN_LINK_CONTROL_GAP <= horizontalRoom &&
        (rise === 0 || Math.abs(angle) <= Math.PI / 4 || Math.sign(angle) === Math.sign(rise))
    ) ??
    availablePorts[0] ??
    preferredAngle
  );
};

const buildMovementLink = (
  source: BranchMovementNode,
  target: BranchMovementNode,
  angle: number,
  movementNodes: readonly BranchMovementNode[]
) => {
  const directionX = Math.cos(angle);
  const directionY = -Math.sin(angle);
  const tipX = target.x - directionX * MOVEMENT_NODE_RADIUS;
  const tipY = target.y - directionY * MOVEMENT_NODE_RADIUS;
  const approachX = tipX - directionX * LINK_APPROACH_LENGTH;
  const approachY = tipY - directionY * LINK_APPROACH_LENGTH;
  // Close dates can use the inside-left of the source circle without moving its year anchor.
  const startX = Math.max(
    source.x - MOVEMENT_NODE_RADIUS + NODE_INTERIOR_INSET,
    Math.min(source.x, approachX - MIN_LINK_CONTROL_GAP)
  );
  const horizontalGap = Math.max(0, approachX - startX);
  const startControlX = startX + Math.min(90, horizontalGap * 0.45);
  const endControlLength = Math.min(26, horizontalGap / (2 * directionX));
  const endControlX = approachX - directionX * endControlLength;
  const endControlY = approachY - directionY * endControlLength;
  const baseX = tipX - directionX * LINK_ARROW_LENGTH;
  const baseY = tipY - directionY * LINK_ARROW_LENGTH;
  const sideX = directionY * LINK_ARROW_HALF_WIDTH;
  const sideY = directionX * LINK_ARROW_HALF_WIDTH;
  return {
    path: routeMovementShaft(
      [
        { x: startX, y: source.y },
        { x: startControlX, y: source.y },
        { x: endControlX, y: endControlY },
        { x: approachX, y: approachY },
      ],
      { x: baseX, y: baseY },
      movementNodes.filter((node) => node !== source && node !== target)
    ),
    arrowPath:
      `M ${tipX} ${tipY} L ${baseX - sideX} ${baseY + sideY} ` +
      `L ${baseX + sideX} ${baseY - sideY} Z`,
  };
};

// The shaft starts under its own circle. Hide that part even when the circle is dimmed.
const buildMovementLinkClip = (source: GraphPoint, width: number, height: number): string => {
  const radius = MOVEMENT_NODE_RADIUS;
  return (
    `M 0 0 H ${width} V ${height} H 0 Z ` +
    `M ${source.x - radius} ${source.y} a ${radius} ${radius} 0 1 0 ${radius * 2} 0 ` +
    `a ${radius} ${radius} 0 1 0 ${-radius * 2} 0 Z`
  );
};

const getSpineTangent = (
  previous: GraphPoint | undefined,
  current: GraphPoint,
  next: GraphPoint | undefined
): number => {
  const before = previous === undefined ? 0 : (current.x - previous.x) / (current.y - previous.y);
  const after = next === undefined ? 0 : (next.x - current.x) / (next.y - current.y);
  if (previous === undefined) {
    return after;
  }
  if (next === undefined) {
    return before;
  }
  // A shared tangent keeps the joins smooth without overshooting the adjacent dates.
  return before * after > 0 ? (2 * before * after) / (before + after) : 0;
};

export const buildTreeBranchPath = (
  origin: GraphPoint,
  children: readonly GraphPoint[]
): string => {
  const last = children.at(-1);
  if (last === undefined) {
    return '';
  }

  const joints = children.map((child) => ({
    x: child.x - TREE_BRANCH_WIDTH,
    y: child.y - TREE_BRANCH_DROP,
  }));
  const points = [origin];
  for (const [index, joint] of joints.entries()) {
    points.push(joint);
    const nextJoint = joints[index + 1];
    if (nextJoint === undefined) {
      break;
    }
    // Reserve space beside this card before turning toward the next author's date.
    const rise = TREE_BRANCH_DROP + TREE_CARD_BOTTOM_CLEARANCE;
    const nextSlope = (nextJoint.x - joint.x) / (nextJoint.y - joint.y);
    const drift = Math.min(TREE_MAX_SPINE_DRIFT, Math.max(-TREE_MAX_SPINE_DRIFT, nextSlope * rise));
    points.push({ x: joint.x + drift, y: joint.y + rise });
  }
  const tangents = points.map((point, index) =>
    getSpineTangent(points[index - 1], point, points[index + 1])
  );
  const curve = points.slice(1).map((end, index) => {
    const start = points[index] ?? origin;
    const rise = (end.y - start.y) / 3;
    const startControlX = start.x + (tangents[index] ?? 0) * rise;
    const endControlX = end.x - (tangents[index + 1] ?? 0) * rise;
    return `C ${startControlX} ${start.y + rise} ${endControlX} ${end.y - rise} ${end.x} ${end.y}`;
  });

  const finalJoint = joints.at(-1) ?? origin;
  const finalRise = TREE_BRANCH_DROP / 3;
  const finalControlX = finalJoint.x + (tangents.at(-1) ?? 0) * finalRise;
  // The main line becomes the last branch; there is no loose end below it.
  curve.push(
    `C ${finalControlX} ${finalJoint.y + finalRise} ` +
      `${last.x - TREE_BRANCH_CONTROL_X} ${last.y} ${last.x} ${last.y}`
  );
  const offshoots = children.slice(0, -1).map((child, index) => {
    const joint = joints[index] ?? origin;
    return (
      `M ${joint.x} ${joint.y} C ${joint.x + TREE_BRANCH_CONTROL_X} ${joint.y + 4} ` +
      `${child.x - TREE_BRANCH_CONTROL_X} ${child.y} ${child.x} ${child.y}`
    );
  });
  return [`M ${origin.x} ${origin.y}`, ...curve, ...offshoots].join(' ');
};

const getComposerWorksForMovement = (
  composer: AcademicComposer,
  movementId: AcademicMovementId
): AcademicWork[] => {
  return composer.works
    .filter((work) => workBelongsToMovement(work, movementId))
    .sort((a, b) => {
      const yearDifference = getWorkTimelineYear(a) - getWorkTimelineYear(b);
      return yearDifference !== 0 ? yearDifference : a.id.localeCompare(b.id);
    });
};

const getEarliestCatalogYear = (
  composer: AcademicComposer,
  movementId: AcademicMovementId
): number | undefined => {
  let earliestYear: number | undefined;
  for (const work of composer.works) {
    if (
      workBelongsToMovement(work, movementId) &&
      (earliestYear === undefined || work.year < earliestYear)
    ) {
      earliestYear = work.year;
    }
  }
  return earliestYear;
};

export const computeBranchGraphLayout = (options: {
  movements: readonly AcademicMovement[];
  filteredComposers: readonly AcademicComposer[];
  expandedMovementIds: ReadonlySet<AcademicMovementId>;
  expandedComposerKeys: ReadonlySet<string>;
  baseTrackWidthPx: number;
  horizontalZoom?: number;
  verticalZoom?: number;
}): BranchGraphLayout => {
  const {
    movements,
    filteredComposers,
    expandedMovementIds,
    expandedComposerKeys,
    baseTrackWidthPx,
    horizontalZoom = 1,
    verticalZoom = 1,
  } = options;

  const movementRowHeight = MOVEMENT_ROW_HEIGHT * verticalZoom;
  const composerRowHeight = COMPOSER_ROW_HEIGHT * verticalZoom;
  const workRowHeight = WORK_ROW_HEIGHT * verticalZoom;
  const composersByMovement = new Map<AcademicMovementId, AcademicComposer[]>();
  for (const composer of filteredComposers) {
    for (const movementId of composer.movementIds) {
      const list = composersByMovement.get(movementId);
      if (list !== undefined) {
        list.push(composer);
      } else {
        composersByMovement.set(movementId, [composer]);
      }
    }
  }

  let hasVisibleExpansion = false;
  let latestYear = Math.max(COLLAPSED_END_YEAR, GRAPH_START_YEAR + END_YEAR_INCREMENT);
  for (const movement of movements) {
    latestYear = Math.max(latestYear, movement.startYear);
    if (!expandedMovementIds.has(movement.id)) {
      continue;
    }
    for (const composer of composersByMovement.get(movement.id) ?? []) {
      hasVisibleExpansion = true;
      latestYear = Math.max(
        latestYear,
        getEarliestCatalogYear(composer, movement.id) ?? composer.born
      );
      if (expandedComposerKeys.has(`${movement.id}:${composer.id}`)) {
        for (const work of getComposerWorksForMovement(composer, movement.id)) {
          latestYear = Math.max(latestYear, getWorkTimelineYear(work));
        }
      }
    }
  }

  const endYear =
    latestYear <= COLLAPSED_END_YEAR
      ? COLLAPSED_END_YEAR
      : Math.max(
          EXTENDED_END_YEAR,
          Math.ceil(latestYear / END_YEAR_INCREMENT) * END_YEAR_INCREMENT
        );
  const expansionScale = hasVisibleExpansion ? EXPANDED_TRACK_SCALE : 1;
  const baselineSpan = Math.max(END_YEAR_INCREMENT, COLLAPSED_END_YEAR - GRAPH_START_YEAR);
  // Append space on the right without moving dates already on the axis.
  const getTrackWidth = (zoom: number) =>
    TRACK_PADDING_LEFT +
    Math.round(
      getGraphUsableWidth(Math.round(baseTrackWidthPx * zoom * expansionScale)) *
        ((endYear - GRAPH_START_YEAR) / baselineSpan)
    ) +
    TRACK_PADDING_RIGHT;
  const trackWidthPx = getTrackWidth(horizontalZoom);
  const rowPlacementWidth = getTrackWidth(1);

  const movementsByLane = new Map<AcademicBranchLaneId, AcademicMovement[]>();
  for (const lane of ACADEMIC_BRANCH_LANES) {
    movementsByLane.set(lane.id, []);
  }
  for (const movement of movements) {
    const isOutsideRange = movement.endYear < GRAPH_START_YEAR || movement.startYear > endYear;
    if (isOutsideRange && !CATALOG_WORKS.some((work) => workBelongsToMovement(work, movement.id))) {
      continue;
    }
    const laneId = MOVEMENT_BRANCH_LANE[movement.id];
    const bucket = movementsByLane.get(laneId);
    if (bucket !== undefined) {
      bucket.push(movement);
    }
  }

  const lanes: BranchLaneLayout[] = [];
  const movementNodes: BranchMovementNode[] = [];
  const movementNodeById = new Map<AcademicMovementId, BranchMovementNode>();

  let currentTop = 0;
  let centerAxisTop = 0;

  for (let laneIndex = 0; laneIndex < ACADEMIC_BRANCH_LANES.length; laneIndex++) {
    const lane = ACADEMIC_BRANCH_LANES[laneIndex];
    if (lane === undefined) {
      continue;
    }

    const laneMovements = (movementsByLane.get(lane.id) ?? [])
      .slice()
      .sort((a, b) => getMovementPlotYear(a, endYear) - getMovementPlotYear(b, endYear));

    const laneTop = currentTop;
    const nodeY = laneTop + LANE_TOP_PADDING * verticalZoom;
    const lastXByRow: number[] = [];
    const placedMovements: Array<{
      movement: AcademicMovement;
      x: number;
      y: number;
      composers: AcademicComposer[];
      isExpanded: boolean;
    }> = [];

    for (const movement of laneMovements) {
      const year = getMovementPlotYear(movement, endYear);
      const nodeX = getGraphYearX(year, trackWidthPx, endYear);
      // Horizontal zoom must not move nodes to different rows.
      const placementX = getGraphYearX(year, rowPlacementWidth, endYear);
      const availableRow = lastXByRow.findIndex(
        (lastX) => placementX - lastX >= MIN_MOVEMENT_GAP_PX
      );
      const row = availableRow === -1 ? lastXByRow.length : availableRow;
      lastXByRow[row] = placementX;

      const movementComposers = (composersByMovement.get(movement.id) ?? [])
        .slice()
        .sort((a, b) => {
          const firstYearA = getEarliestCatalogYear(a, movement.id);
          const firstYearB = getEarliestCatalogYear(b, movement.id);
          if (firstYearA !== firstYearB) {
            if (firstYearA === undefined) {
              return 1;
            }
            if (firstYearB === undefined) {
              return -1;
            }
            return firstYearA - firstYearB;
          }
          const nameDifference = a.name.localeCompare(b.name);
          return nameDifference !== 0 ? nameDifference : a.id.localeCompare(b.id);
        });
      const isExpanded = expandedMovementIds.has(movement.id) && movementComposers.length > 0;

      placedMovements.push({
        movement,
        x: nodeX,
        y: nodeY + row * movementRowHeight,
        composers: movementComposers,
        isExpanded,
      });
    }

    const lastMovementY = nodeY + Math.max(0, lastXByRow.length - 1) * movementRowHeight;
    let expansionBottomY = lastMovementY + LANE_BOTTOM_PADDING * verticalZoom;
    let nextExpansionY = lastMovementY + EXPANSION_TOP_GAP * verticalZoom;

    for (const item of placedMovements) {
      const composerNodes: BranchComposerNode[] = [];

      if (item.isExpanded) {
        for (const composer of item.composers) {
          const composerKey = `${item.movement.id}:${composer.id}`;
          const works = getComposerWorksForMovement(composer, item.movement.id);
          const earliestWorkYear =
            getEarliestCatalogYear(composer, item.movement.id) ?? composer.born;
          const composerX = getGraphYearX(earliestWorkYear, trackWidthPx, endYear);
          const composerY = nextExpansionY + Math.round(composerRowHeight / 2);
          nextExpansionY += composerRowHeight;

          const isComposerExpanded = expandedComposerKeys.has(composerKey);
          const workNodes: BranchWorkNode[] = [];

          if (isComposerExpanded) {
            for (const work of works) {
              const workX = getGraphYearX(getWorkTimelineYear(work), trackWidthPx, endYear);
              const workY = nextExpansionY + Math.round(workRowHeight / 2);
              nextExpansionY += workRowHeight;

              workNodes.push({
                key: `${composerKey}:${work.id}`,
                work,
                composer,
                movementId: item.movement.id,
                x: workX,
                y: workY,
                parentX: composerX,
                parentY: composerY,
                accentColor: item.movement.accentColor,
              });
            }
          }

          composerNodes.push({
            key: composerKey,
            composer,
            movementId: item.movement.id,
            works,
            isExpanded: isComposerExpanded,
            x: composerX,
            y: composerY,
            parentX: item.x,
            parentY: item.y,
            accentColor: item.movement.accentColor,
            workNodes,
          });
        }

        expansionBottomY = Math.max(
          expansionBottomY,
          nextExpansionY + EXPANSION_BOTTOM_GAP * verticalZoom
        );
      }

      const movementNode: BranchMovementNode = {
        movement: item.movement,
        laneId: lane.id,
        composers: item.composers,
        isExpanded: item.isExpanded,
        isMatched: item.composers.length > 0,
        isStartYearOffset: getMovementPlotYear(item.movement, endYear) !== item.movement.startYear,
        x: item.x,
        y: item.y,
        accentColor: lane.accentColor,
        composerNodes,
      };
      movementNodes.push(movementNode);
      movementNodeById.set(item.movement.id, movementNode);
    }

    const laneHeight = expansionBottomY - laneTop;
    lanes.push({
      lane,
      top: laneTop,
      height: laneHeight,
      nodeY,
    });
    currentTop += laneHeight;

    if (laneIndex === CENTER_AXIS_AFTER_LANE_INDEX) {
      centerAxisTop = currentTop;
      currentTop += CENTER_AXIS_HEIGHT;
    }
  }

  const incomingLinks = new Map<
    BranchMovementNode,
    Array<{ source: BranchMovementNode; kind: AcademicMovementEdgeKind; label: string }>
  >();
  for (const edge of ACADEMIC_MOVEMENT_EDGES) {
    const source = movementNodeById.get(edge.from);
    const target = movementNodeById.get(edge.to);
    if (
      source === undefined ||
      target === undefined ||
      source.movement.startYear >= target.movement.startYear
    ) {
      continue;
    }
    const sources = incomingLinks.get(target) ?? [];
    sources.push({ source, kind: edge.kind, label: edge.label });
    incomingLinks.set(target, sources);
  }

  const edges: BranchEdgeLayout[] = [];
  for (const [target, links] of incomingLinks) {
    const occupiedPorts = new Set<number>();
    // Short links have the least room to turn and get first pick of the incoming ports.
    links.sort((first, second) => second.source.x - first.source.x);
    for (const { source, kind, label } of links) {
      const angle = getLinkPort(source, target, occupiedPorts);
      occupiedPorts.add(angle);
      const route = buildMovementLink(source, target, angle, movementNodes);
      edges.push({
        key: `${source.movement.id}->${target.movement.id}`,
        from: source.movement.id,
        to: target.movement.id,
        kind,
        label,
        path: route.path,
        arrowPath: route.arrowPath,
        clipPath: buildMovementLinkClip(source, trackWidthPx, currentTop),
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
    movementNodes,
    edges,
  };
};

export const getConnectedMovementIds = (
  targetId: AcademicMovementId | null,
  edges: readonly BranchEdgeLayout[]
): ReadonlySet<AcademicMovementId> => {
  const connected = new Set<AcademicMovementId>();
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
