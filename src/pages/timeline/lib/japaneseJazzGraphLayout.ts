import {
  ALL_GENRES,
  type Artist,
  type Genre,
  GENRE_META,
  MAX_YEAR,
  MIN_YEAR,
  type TimelineAlbumEntry,
} from '@/entities/music';
import {
  buildBranchLink,
  buildBranchLinkClip,
  getBranchLinkPort,
} from '@/shared/lib/branchEdgeRouting';

export const JAPAN_GRAPH_LABEL_WIDTH = 176;
export const JAPAN_GRAPH_BASE_TRACK_WIDTH = 1280;

const TRACK_PADDING_LEFT = 56;
const TRACK_PADDING_RIGHT = 120;
const LANE_TOP_PADDING = 46;
const LANE_BOTTOM_PADDING = 44;
const CENTER_AXIS_HEIGHT = 38;
const CENTER_AXIS_AFTER_LANE_INDEX = 1;
const MIN_GENRE_GAP_PX = 148;
const GENRE_ROW_HEIGHT = 56;
const ARTIST_ROW_HEIGHT = 44;
const ALBUM_ROW_HEIGHT = 34;
const EXPANSION_TOP_GAP = 30;
const EXPANSION_BOTTOM_GAP = 14;
const GENRE_NODE_RADIUS = 13;
const AXIS_STEP_CANDIDATES = [1, 2, 5, 10] as const;
const MIN_AXIS_TICK_GAP_PX = 44;

type JapanBranchLaneId = 'bop' | 'cool-modal' | 'avant' | 'groove';
export type JapanEdgeKind = 'lineage' | 'reaction' | 'overlap';

type JapanBranchLane = {
  id: JapanBranchLaneId;
  label: string;
  accentColor: string;
  accentSoftBg: string;
  accentBorder: string;
};

const JAPAN_BRANCH_LANES: readonly JapanBranchLane[] = [
  {
    id: 'bop',
    label: 'Bop & Big Band',
    accentColor: 'var(--genre-bebop)',
    accentSoftBg: 'var(--genre-bebop-bg)',
    accentBorder: 'var(--genre-bebop-border)',
  },
  {
    id: 'cool-modal',
    label: 'Cool & Modal',
    accentColor: 'var(--genre-cool)',
    accentSoftBg: 'var(--genre-cool-bg)',
    accentBorder: 'var(--genre-cool-border)',
  },
  {
    id: 'avant',
    label: 'Free & Spiritual',
    accentColor: 'var(--genre-free)',
    accentSoftBg: 'var(--genre-free-bg)',
    accentBorder: 'var(--genre-free-border)',
  },
  {
    id: 'groove',
    label: 'Funk & Fusion',
    accentColor: 'var(--genre-fusion)',
    accentSoftBg: 'var(--genre-fusion-bg)',
    accentBorder: 'var(--genre-fusion-border)',
  },
] as const;

const GENRE_LANE: Record<Genre, JapanBranchLaneId> = {
  bebop: 'bop',
  'big band': 'bop',
  'hard bop': 'bop',
  'post-bop': 'bop',
  cool: 'cool-modal',
  modal: 'cool-modal',
  'free jazz': 'avant',
  'spiritual jazz': 'avant',
  'jazz-funk': 'groove',
  fusion: 'groove',
  'bossa nova': 'cool-modal',
  'soul jazz': 'groove',
  'avant-garde jazz': 'avant',
  'jazz-rock': 'groove',
  'contemporary jazz': 'bop',
  funk: 'groove',
  'city pop': 'groove',
  'jazz hop': 'groove',
};

const GENRE_START_YEAR: Record<Genre, number> = {
  bebop: 1955,
  'big band': 1956,
  cool: 1957,
  'hard bop': 1958,
  'post-bop': 1964,
  modal: 1965,
  'free jazz': 1966,
  'spiritual jazz': 1969,
  'jazz-funk': 1970,
  fusion: 1973,
  'bossa nova': 1962,
  'soul jazz': 1967,
  'avant-garde jazz': 1968,
  'jazz-rock': 1969,
  'contemporary jazz': 1975,
  funk: 1970,
  'city pop': 1977,
  'jazz hop': 1995,
};

const JAPAN_GENRE_EDGES: ReadonlyArray<{
  from: Genre;
  to: Genre;
  kind: JapanEdgeKind;
}> = [
  { from: 'bebop', to: 'big band', kind: 'overlap' },
  { from: 'bebop', to: 'cool', kind: 'reaction' },
  { from: 'bebop', to: 'hard bop', kind: 'lineage' },
  { from: 'hard bop', to: 'post-bop', kind: 'lineage' },
  { from: 'hard bop', to: 'modal', kind: 'lineage' },
  { from: 'cool', to: 'modal', kind: 'overlap' },
  { from: 'post-bop', to: 'free jazz', kind: 'reaction' },
  { from: 'modal', to: 'spiritual jazz', kind: 'lineage' },
  { from: 'free jazz', to: 'spiritual jazz', kind: 'overlap' },
  { from: 'hard bop', to: 'jazz-funk', kind: 'lineage' },
  { from: 'jazz-funk', to: 'fusion', kind: 'lineage' },
  { from: 'modal', to: 'fusion', kind: 'overlap' },
  { from: 'cool', to: 'bossa nova', kind: 'overlap' },
  { from: 'hard bop', to: 'soul jazz', kind: 'lineage' },
  { from: 'free jazz', to: 'avant-garde jazz', kind: 'lineage' },
  { from: 'post-bop', to: 'jazz-rock', kind: 'lineage' },
  { from: 'post-bop', to: 'contemporary jazz', kind: 'overlap' },
  { from: 'soul jazz', to: 'funk', kind: 'lineage' },
  { from: 'fusion', to: 'city pop', kind: 'overlap' },
  { from: 'jazz-funk', to: 'jazz hop', kind: 'lineage' },
];

export type JapanAxisMark = {
  year: number;
  isMajor: boolean;
};

export type JapanBranchAlbumNode = {
  key: string;
  entry: TimelineAlbumEntry;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
};

export type JapanBranchArtistNode = {
  key: string;
  artist: Artist;
  genre: Genre;
  entries: TimelineAlbumEntry[];
  isExpanded: boolean;
  x: number;
  y: number;
  parentX: number;
  parentY: number;
  accentColor: string;
  albumNodes: JapanBranchAlbumNode[];
};

export type JapanBranchGenreNode = {
  genre: Genre;
  label: string;
  startYear: number;
  artists: Array<{ artist: Artist; entries: TimelineAlbumEntry[] }>;
  isExpanded: boolean;
  isMatched: boolean;
  x: number;
  y: number;
  accentColor: string;
  artistNodes: JapanBranchArtistNode[];
};

export type JapanBranchLaneLayout = {
  lane: JapanBranchLane;
  top: number;
  height: number;
  nodeY: number;
};

export type JapanBranchEdgeLayout = {
  key: string;
  from: Genre;
  to: Genre;
  kind: JapanEdgeKind;
  path: string;
  arrowPath: string;
  clipPath: string;
  accentColor: string;
};

export type JapaneseJazzGraphLayout = {
  lanes: JapanBranchLaneLayout[];
  centerAxisTop: number;
  centerAxisHeight: number;
  totalHeight: number;
  trackWidthPx: number;
  genreNodes: JapanBranchGenreNode[];
  edges: JapanBranchEdgeLayout[];
};

const getUsableWidth = (trackWidthPx: number): number =>
  Math.max(200, trackWidthPx - TRACK_PADDING_LEFT - TRACK_PADDING_RIGHT);

export const getJapanGraphYearX = (year: number, trackWidthPx: number): number => {
  const usableWidth = getUsableWidth(trackWidthPx);
  const clamped = Math.min(Math.max(year, MIN_YEAR), MAX_YEAR);
  const ratio = (clamped - MIN_YEAR) / (MAX_YEAR - MIN_YEAR);
  return Math.round(TRACK_PADDING_LEFT + ratio * usableWidth);
};

export const getJapanGraphAxisMarks = (trackWidthPx: number): JapanAxisMark[] => {
  const usableWidth = getUsableWidth(trackWidthPx);
  const pixelsPerYear = usableWidth / (MAX_YEAR - MIN_YEAR);
  const step =
    AXIS_STEP_CANDIDATES.find((candidate) => candidate * pixelsPerYear >= MIN_AXIS_TICK_GAP_PX) ??
    10;

  const left = getJapanGraphYearX(MIN_YEAR, trackWidthPx);
  const right = getJapanGraphYearX(MAX_YEAR, trackWidthPx);
  const marks: JapanAxisMark[] = [{ year: MIN_YEAR, isMajor: true }];
  for (let year = Math.ceil(MIN_YEAR / step) * step; year < MAX_YEAR; year += step) {
    const markX = getJapanGraphYearX(year, trackWidthPx);
    if (markX - left >= MIN_AXIS_TICK_GAP_PX && right - markX >= MIN_AXIS_TICK_GAP_PX) {
      marks.push({ year, isMajor: year % 5 === 0 });
    }
  }
  marks.push({ year: MAX_YEAR, isMajor: true });
  return marks;
};

export const buildJapanBranchPath = (x1: number, y1: number, x2: number, y2: number): string => {
  if (Math.abs(y1 - y2) < 1) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const controlOffset = Math.max(30, Math.min(110, Math.abs(x2 - x1) * 0.45));
  return `M ${x1} ${y1} C ${x1 + controlOffset} ${y1}, ${x2 - controlOffset} ${y2}, ${x2} ${y2}`;
};

export const computeJapaneseJazzGraphLayout = (options: {
  filteredEntries: readonly TimelineAlbumEntry[];
  expandedGenres: ReadonlySet<Genre>;
  expandedArtistKeys: ReadonlySet<string>;
  baseTrackWidthPx: number;
  zoom: number;
}): JapaneseJazzGraphLayout => {
  const { filteredEntries, expandedGenres, expandedArtistKeys, baseTrackWidthPx, zoom } = options;

  const artistsByGenre = new Map<
    Genre,
    Map<string, { artist: Artist; entries: TimelineAlbumEntry[] }>
  >();
  for (const genre of ALL_GENRES) {
    artistsByGenre.set(genre, new Map());
  }
  for (const entry of filteredEntries) {
    for (const genre of entry.album.genres) {
      const genreMap = artistsByGenre.get(genre);
      if (genreMap === undefined) {
        continue;
      }
      const existing = genreMap.get(entry.artist.id);
      if (existing !== undefined) {
        existing.entries.push(entry);
      } else {
        genreMap.set(entry.artist.id, { artist: entry.artist, entries: [entry] });
      }
    }
  }

  const trackWidthPx = Math.round(baseTrackWidthPx * zoom);
  const rowPlacementWidth = baseTrackWidthPx;

  const genresByLane = new Map<JapanBranchLaneId, Genre[]>();
  for (const lane of JAPAN_BRANCH_LANES) {
    genresByLane.set(lane.id, []);
  }
  for (const genre of ALL_GENRES) {
    genresByLane.get(GENRE_LANE[genre])?.push(genre);
  }

  const lanes: JapanBranchLaneLayout[] = [];
  const genreNodes: JapanBranchGenreNode[] = [];
  const genreNodeById = new Map<Genre, JapanBranchGenreNode>();

  let currentTop = 0;
  let centerAxisTop = 0;

  for (let laneIndex = 0; laneIndex < JAPAN_BRANCH_LANES.length; laneIndex++) {
    const lane = JAPAN_BRANCH_LANES[laneIndex];
    if (lane === undefined) {
      continue;
    }

    const laneGenres = (genresByLane.get(lane.id) ?? [])
      .slice()
      .sort((a, b) => GENRE_START_YEAR[a] - GENRE_START_YEAR[b]);

    const laneTop = currentTop;
    const nodeY = laneTop + LANE_TOP_PADDING;
    const lastXByRow: number[] = [];
    const placedGenres: Array<{
      genre: Genre;
      startYear: number;
      x: number;
      y: number;
      artists: Array<{ artist: Artist; entries: TimelineAlbumEntry[] }>;
      isExpanded: boolean;
    }> = [];

    for (const genre of laneGenres) {
      const startYear = GENRE_START_YEAR[genre];
      const nodeX = getJapanGraphYearX(startYear, trackWidthPx);
      const placementX = getJapanGraphYearX(startYear, rowPlacementWidth);
      const availableRow = lastXByRow.findIndex((lastX) => placementX - lastX >= MIN_GENRE_GAP_PX);
      const row = availableRow === -1 ? lastXByRow.length : availableRow;
      lastXByRow[row] = placementX;

      const artists = Array.from(artistsByGenre.get(genre)?.values() ?? [])
        .map((item) => ({
          artist: item.artist,
          entries: item.entries.slice().sort((a, b) => a.album.year - b.album.year),
        }))
        .sort((a, b) => {
          const yearA = a.entries[0]?.album.year ?? MAX_YEAR;
          const yearB = b.entries[0]?.album.year ?? MAX_YEAR;
          return yearA !== yearB
            ? yearA - yearB
            : a.artist.artistName.localeCompare(b.artist.artistName);
        });
      const isExpanded = expandedGenres.has(genre) && artists.length > 0;

      placedGenres.push({
        genre,
        startYear,
        x: nodeX,
        y: nodeY + row * GENRE_ROW_HEIGHT,
        artists,
        isExpanded,
      });
    }

    const lastGenreY = nodeY + Math.max(0, lastXByRow.length - 1) * GENRE_ROW_HEIGHT;
    let expansionBottomY = lastGenreY + LANE_BOTTOM_PADDING;
    let nextExpansionY = lastGenreY + EXPANSION_TOP_GAP;

    for (const item of placedGenres) {
      const meta = GENRE_META[item.genre];
      const artistNodes: JapanBranchArtistNode[] = [];

      if (item.isExpanded) {
        for (const { artist, entries } of item.artists) {
          const artistKey = `${item.genre}:${artist.id}`;
          const earliestYear = entries[0]?.album.year ?? item.startYear;
          const artistX = getJapanGraphYearX(earliestYear, trackWidthPx);
          const artistY = nextExpansionY + Math.round(ARTIST_ROW_HEIGHT / 2);
          nextExpansionY += ARTIST_ROW_HEIGHT;

          const isArtistExpanded = expandedArtistKeys.has(artistKey);
          const albumNodes: JapanBranchAlbumNode[] = [];

          if (isArtistExpanded) {
            for (const entry of entries) {
              const albumX = getJapanGraphYearX(entry.album.year, trackWidthPx);
              const albumY = nextExpansionY + Math.round(ALBUM_ROW_HEIGHT / 2);
              nextExpansionY += ALBUM_ROW_HEIGHT;
              albumNodes.push({
                key: `${artistKey}:${entry.key}`,
                entry,
                x: albumX,
                y: albumY,
                parentX: artistX,
                parentY: artistY,
                accentColor: meta.color,
              });
            }
          }

          artistNodes.push({
            key: artistKey,
            artist,
            genre: item.genre,
            entries,
            isExpanded: isArtistExpanded,
            x: artistX,
            y: artistY,
            parentX: item.x,
            parentY: item.y,
            accentColor: meta.color,
            albumNodes,
          });
        }
        expansionBottomY = Math.max(expansionBottomY, nextExpansionY + EXPANSION_BOTTOM_GAP);
      }

      const genreNode: JapanBranchGenreNode = {
        genre: item.genre,
        label: meta.label,
        startYear: item.startYear,
        artists: item.artists,
        isExpanded: item.isExpanded,
        isMatched: item.artists.length > 0,
        x: item.x,
        y: item.y,
        accentColor: meta.color,
        artistNodes,
      };
      genreNodes.push(genreNode);
      genreNodeById.set(item.genre, genreNode);
    }

    const laneHeight = expansionBottomY - laneTop;
    lanes.push({ lane, top: laneTop, height: laneHeight, nodeY });
    currentTop += laneHeight;

    if (laneIndex === CENTER_AXIS_AFTER_LANE_INDEX) {
      centerAxisTop = currentTop;
      currentTop += CENTER_AXIS_HEIGHT;
    }
  }

  const incomingLinks = new Map<
    JapanBranchGenreNode,
    Array<{ source: JapanBranchGenreNode; kind: JapanEdgeKind }>
  >();
  for (const edge of JAPAN_GENRE_EDGES) {
    const source = genreNodeById.get(edge.from);
    const target = genreNodeById.get(edge.to);
    if (source === undefined || target === undefined || source.startYear >= target.startYear) {
      continue;
    }
    const sources = incomingLinks.get(target) ?? [];
    sources.push({ source, kind: edge.kind });
    incomingLinks.set(target, sources);
  }

  const edges: JapanBranchEdgeLayout[] = [];
  for (const [target, links] of incomingLinks) {
    const occupiedPorts = new Set<number>();
    links.sort((first, second) => second.source.x - first.source.x);
    for (const { source, kind } of links) {
      const angle = getBranchLinkPort(source, target, occupiedPorts, GENRE_NODE_RADIUS);
      occupiedPorts.add(angle);
      const route = buildBranchLink(source, target, angle, genreNodes, {
        nodeRadius: GENRE_NODE_RADIUS,
        hasArrow: kind !== 'overlap',
      });
      edges.push({
        key: `${source.genre}->${target.genre}`,
        from: source.genre,
        to: target.genre,
        kind,
        path: route.path,
        arrowPath: route.arrowPath,
        clipPath: buildBranchLinkClip(source, GENRE_NODE_RADIUS, trackWidthPx, currentTop),
        accentColor: target.accentColor,
      });
    }
  }

  return {
    lanes,
    centerAxisTop,
    centerAxisHeight: CENTER_AXIS_HEIGHT,
    totalHeight: currentTop,
    trackWidthPx,
    genreNodes,
    edges,
  };
};

export const getConnectedJapanGenres = (
  targetGenre: Genre | null,
  edges: readonly JapanBranchEdgeLayout[]
): ReadonlySet<Genre> => {
  const connected = new Set<Genre>();
  if (targetGenre === null) {
    return connected;
  }
  connected.add(targetGenre);
  for (const edge of edges) {
    if (edge.from === targetGenre) {
      connected.add(edge.to);
    }
    if (edge.to === targetGenre) {
      connected.add(edge.from);
    }
  }
  return connected;
};
