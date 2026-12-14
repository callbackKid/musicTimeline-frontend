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
  const fraction = length / distance(point, toward);
  return {
    x: point.x + (toward.x - point.x) * fraction,
    y: point.y + (toward.y - point.y) * fraction,
  };
};

const roundRoute = (route: readonly GraphPoint[], base: GraphPoint): string => {
  const points = [...route, base];
  const start = points[0];
  if (start === undefined) {
    return '';
  }
  const corners = points.slice(1, -1).map((point, index) => {
    const previous = points[index] ?? start;
    const next = points[index + 2] ?? base;
    const radius = next === base ? APPROACH_CORNER_RADIUS : CORNER_RADIUS;
    const length = Math.min(radius, distance(point, previous) / 3, distance(point, next) / 3);
    if (length === 0) {
      return `L ${point.x} ${point.y}`;
    }
    const entry = slideToward(point, previous, length);
    const exit = slideToward(point, next, length);
    return `L ${entry.x} ${entry.y} Q ${point.x} ${point.y} ${exit.x} ${exit.y}`;
  });
  return [`M ${start.x} ${start.y}`, ...corners, `L ${base.x} ${base.y}`].join(' ');
};

export const routeMovementShaft = (
  curve: CubicShaft,
  base: GraphPoint,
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
      return roundRoute(route, base);
    }
  }
  return (
    `M ${start.x} ${start.y} C ${first.x} ${first.y} ${second.x} ${second.y} ` +
    `${approach.x} ${approach.y} L ${base.x} ${base.y}`
  );
};
