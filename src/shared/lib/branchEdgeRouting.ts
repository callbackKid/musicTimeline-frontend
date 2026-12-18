export type GraphPoint = { x: number; y: number };

type CubicShaft = [GraphPoint, GraphPoint, GraphPoint, GraphPoint];
type Obstacle = { left: number; right: number; top: number; bottom: number };

const NODE_CLEARANCE = 23;
const WAYPOINT_MARGIN = 8;
const ROUTE_SEARCH_MARGIN = 60;
const CURVE_SAMPLE_INTERVAL = 8;
const CORNER_RADIUS = 10;
const APPROACH_CORNER_RADIUS = 2;
const TURN_COST = 6;

const LINK_ARROW_LENGTH = 9;
const LINK_ARROW_HALF_WIDTH = 3.5;
const LINK_APPROACH_LENGTH = 20;
const LINK_PORT_ANGLES = [0, -25, 25, -50, 50, -75, 75, -88, 88].map(
  (degrees) => (degrees * Math.PI) / 180
);
const MIN_LINK_CONTROL_GAP = 2;
const NODE_INTERIOR_INSET = 3;

const distance = (start: GraphPoint, end: GraphPoint): number =>
  Math.hypot(end.x - start.x, end.y - start.y);

const intervalWithin = (
  start: number,
  end: number,
  min: number,
  max: number
): [number, number] | undefined => {
  const delta = end - start;
  if (delta === 0) {
    return start > min && start < max ? [0, 1] : undefined;
  }
  const first = (min - start) / delta;
  const second = (max - start) / delta;
  return [Math.min(first, second), Math.max(first, second)];
};

const segmentIsClear = (
  start: GraphPoint,
  end: GraphPoint,
  obstacles: readonly Obstacle[]
): boolean =>
  obstacles.every(({ left, right, top, bottom }) => {
    const horizontal = intervalWithin(start.x, end.x, left, right);
    const vertical = intervalWithin(start.y, end.y, top, bottom);
    return (
      horizontal === undefined ||
      vertical === undefined ||
      Math.max(0, horizontal[0], vertical[0]) >= Math.min(1, horizontal[1], vertical[1])
    );
  });

const cubicIsClear = (
  [start, first, second, end]: CubicShaft,
  obstacles: readonly Obstacle[]
): boolean => {
  const length = distance(start, first) + distance(first, second) + distance(second, end);
  const sampleCount = Math.max(1, Math.ceil(length / CURVE_SAMPLE_INTERVAL));
  let previous = start;
  for (let sample = 1; sample <= sampleCount; sample++) {
    const fraction = sample / sampleCount;
    const remainder = 1 - fraction;
    const coordinate = (initial: number, controlA: number, controlB: number, last: number) =>
      remainder ** 3 * initial +
      3 * remainder ** 2 * fraction * controlA +
      3 * remainder * fraction ** 2 * controlB +
      fraction ** 3 * last;
    const current = {
      x: coordinate(start.x, first.x, second.x, end.x),
      y: coordinate(start.y, first.y, second.y, end.y),
    };
    if (!segmentIsClear(previous, current, obstacles)) {
      return false;
    }
    previous = current;
  }
  return true;
};

const findDetour = (
  start: GraphPoint,
  end: GraphPoint,
  obstacles: readonly Obstacle[]
): GraphPoint[] => {
  const margin = ROUTE_SEARCH_MARGIN;
  const corner = WAYPOINT_MARGIN;
  const waypoints = obstacles
    .filter(
      ({ left, right, top, bottom }) =>
        right >= Math.min(start.x, end.x) - margin &&
        left <= Math.max(start.x, end.x) + margin &&
        bottom >= Math.min(start.y, end.y) - margin &&
        top <= Math.max(start.y, end.y) + margin
    )
    .flatMap(({ left, right, top, bottom }) => [
      { x: left - corner, y: top - corner },
      { x: right + corner, y: top - corner },
      { x: left - corner, y: bottom + corner },
      { x: right + corner, y: bottom + corner },
    ]);
  const remaining = new Set([start, end, ...waypoints]);
  const costs = new Map([[start, 0]]);
  const previous = new Map<GraphPoint, GraphPoint>();
  // Detour only when needed; lay out visibility points wherever a straight line can turn.
  while (remaining.size > 0) {
    let best: GraphPoint | undefined;
    let cost = Infinity;
    for (const point of remaining) {
      const candidate = costs.get(point) ?? Infinity;
      if (candidate < cost) {
        best = point;
        cost = candidate;
      }
    }
    if (best === undefined) {
      break;
    }
    if (best === end) {
      const route = [end];
      let point = previous.get(end);
      while (point !== undefined) {
        route.unshift(point);
        point = previous.get(point);
      }
      return route;
    }
    remaining.delete(best);
    for (const next of remaining) {
      const reverseDistance = Math.max(0, best.x - next.x);
      const nextCost = cost + distance(best, next) + reverseDistance + TURN_COST;
      if (nextCost < (costs.get(next) ?? Infinity) && segmentIsClear(best, next, obstacles)) {
        costs.set(next, nextCost);
        previous.set(next, best);
      }
    }
  }
  return [];
};

const slideToward = (point: GraphPoint, toward: GraphPoint, length: number): GraphPoint => {
  const segmentLength = distance(point, toward);
  if (segmentLength === 0) {
    return point;
  }
  const fraction = length / segmentLength;
  return {
    x: point.x + (toward.x - point.x) * fraction,
    y: point.y + (toward.y - point.y) * fraction,
  };
};

const roundRoute = (route: readonly GraphPoint[], shaftEnd: GraphPoint): string => {
  const points = [...route, shaftEnd];
  const start = points[0];
  if (start === undefined) {
    return '';
  }
  const corners = points.slice(1, -1).map((point, index) => {
    const previous = points[index] ?? start;
    const next = points[index + 2] ?? shaftEnd;
    const radius = next === shaftEnd ? APPROACH_CORNER_RADIUS : CORNER_RADIUS;
    const length = Math.min(radius, distance(point, previous) / 3, distance(point, next) / 3);
    if (length === 0) {
      return `L ${point.x} ${point.y}`;
    }
    const entry = slideToward(point, previous, length);
    const exit = slideToward(point, next, length);
    return `L ${entry.x} ${entry.y} Q ${point.x} ${point.y} ${exit.x} ${exit.y}`;
  });
  return [`M ${start.x} ${start.y}`, ...corners, `L ${shaftEnd.x} ${shaftEnd.y}`].join(' ');
};

const routeBranchShaft = (
  curve: CubicShaft,
  shaftEnd: GraphPoint,
  unrelatedNodes: readonly GraphPoint[]
): string => {
  const [start, first, second, approach] = curve;
  const obstacles = unrelatedNodes.map((node) => {
    // The fixed endpoints may be inside the padding, but should not be inside the obstacle.
    const clearance = Math.max(
      0,
      Math.min(
        NODE_CLEARANCE,
        Math.max(Math.abs(node.x - start.x), Math.abs(node.y - start.y)) - 1,
        Math.max(Math.abs(node.x - approach.x), Math.abs(node.y - approach.y)) - 1
      )
    );
    return {
      left: node.x - clearance,
      right: node.x + clearance,
      top: node.y - clearance,
      bottom: node.y + clearance,
    };
  });
  if (!cubicIsClear(curve, obstacles)) {
    const route = findDetour(start, approach, obstacles);
    if (route.length > 0) {
      return roundRoute(route, shaftEnd);
    }
  }
  return (
    `M ${start.x} ${start.y} C ${first.x} ${first.y} ${second.x} ${second.y} ` +
    `${approach.x} ${approach.y} L ${shaftEnd.x} ${shaftEnd.y}`
  );
};

export const getBranchLinkPort = (
  source: GraphPoint,
  target: GraphPoint,
  occupiedPorts: ReadonlySet<number>,
  nodeRadius: number
): number => {
  const gap = target.x - source.x;
  const rise = source.y - target.y;
  const preferredAngle = Math.atan2(rise, gap) / 2;
  const horizontalRoom = gap + nodeRadius - NODE_INTERIOR_INSET;
  const approachRadius = nodeRadius + LINK_APPROACH_LENGTH;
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

export const buildBranchLink = (
  source: GraphPoint,
  target: GraphPoint,
  angle: number,
  allNodes: readonly GraphPoint[],
  options: { nodeRadius: number; hasArrow: boolean }
): { path: string; arrowPath: string } => {
  const { nodeRadius, hasArrow } = options;
  const directionX = Math.cos(angle);
  const directionY = -Math.sin(angle);
  const tipX = target.x - directionX * nodeRadius;
  const tipY = target.y - directionY * nodeRadius;
  const approachX = tipX - directionX * LINK_APPROACH_LENGTH;
  const approachY = tipY - directionY * LINK_APPROACH_LENGTH;
  // Close dates can use the inside-left of the source circle without moving its year anchor.
  const startX = Math.max(
    source.x - nodeRadius + NODE_INTERIOR_INSET,
    Math.min(source.x, approachX - MIN_LINK_CONTROL_GAP)
  );
  const horizontalGap = Math.max(0, approachX - startX);
  const startControlX = startX + Math.min(90, horizontalGap * 0.45);
  const endControlLength =
    directionX > 0.01
      ? Math.min(26, horizontalGap / (2 * directionX))
      : Math.min(26, horizontalGap);
  const endControlX = approachX - directionX * endControlLength;
  const endControlY = approachY - directionY * endControlLength;
  const baseX = tipX - directionX * LINK_ARROW_LENGTH;
  const baseY = tipY - directionY * LINK_ARROW_LENGTH;
  const sideX = directionY * LINK_ARROW_HALF_WIDTH;
  const sideY = directionX * LINK_ARROW_HALF_WIDTH;
  const shaftEnd = hasArrow ? { x: baseX, y: baseY } : { x: tipX, y: tipY };
  return {
    path: routeBranchShaft(
      [
        { x: startX, y: source.y },
        { x: startControlX, y: source.y },
        { x: endControlX, y: endControlY },
        { x: approachX, y: approachY },
      ],
      shaftEnd,
      allNodes.filter((node) => node !== source && node !== target)
    ),
    arrowPath: hasArrow
      ? `M ${tipX} ${tipY} L ${baseX - sideX} ${baseY + sideY} ` +
        `L ${baseX + sideX} ${baseY - sideY} Z`
      : '',
  };
};

// The shaft starts under its own circle. Hide that part even when the circle is dimmed.
export const buildBranchLinkClip = (
  source: GraphPoint,
  nodeRadius: number,
  width: number,
  height: number
): string =>
  `M 0 0 H ${width} V ${height} H 0 Z ` +
  `M ${source.x - nodeRadius} ${source.y} a ${nodeRadius} ${nodeRadius} 0 1 0 ${nodeRadius * 2} 0 ` +
  `a ${nodeRadius} ${nodeRadius} 0 1 0 ${-nodeRadius * 2} 0 Z`;
