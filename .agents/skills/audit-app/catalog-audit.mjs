import { academicComposers } from '../../../src/entities/academic-movements/model/academicComposers.ts';
import { academicConnections } from '../../../src/entities/academic-movements/model/academicConnections.ts';
import { academicMovements } from '../../../src/entities/academic-movements/model/academicMovements.ts';
import { ACADEMIC_MOVEMENT_IDS } from '../../../src/entities/academic-movements/model/constants.ts';
import {
  ACADEMIC_BRANCH_LANES,
  ACADEMIC_MOVEMENT_EDGES,
  MOVEMENT_BRANCH_LANE,
} from '../../../src/entities/academic-movements/model/movementLineage.ts';
import {
  AMERICAN_JAZZ_BRANCH_LANES,
  AMERICAN_JAZZ_EDGES,
  AMERICAN_JAZZ_STYLE_LANE,
} from '../../../src/entities/american-jazz-styles/model/lineage.ts';
import { americanJazzMusicians } from '../../../src/entities/american-jazz-styles/model/musicians.ts';
import { americanJazzStyles } from '../../../src/entities/american-jazz-styles/model/styles.ts';
import { AMERICAN_JAZZ_STYLE_IDS } from '../../../src/entities/american-jazz-styles/model/types.ts';
import { ALL_YEARS } from '../../../src/entities/music/model/constants.ts';
import { japaneseJazzArtists } from '../../../src/entities/music/model/japaneseJazzArtists.ts';

// Report candidates for review. A historical association may predate any cataloged recording.
const report = (owner, issue) => process.stdout.write(`${owner} — ${issue}\n`);

const unique = (owner, values) => {
  const seen = new Set();
  for (const value of values) {
    if (seen.has(value)) {
      report(owner, `duplicate ${value}`);
    }
    seen.add(value);
  }
  return seen;
};

const ids = (owner, rows) =>
  unique(
    owner,
    rows.map((row) => row.id)
  );

const references = (owner, values, available) => {
  for (const value of unique(owner, values)) {
    if (!available.has(value)) {
      report(owner, `missing reference ${value}`);
    }
  }
};

const reviewGraph = (name, nodes, declaredIds, lanes, assignments, edges) => {
  const nodeIds = ids(name, nodes);
  references(name, declaredIds, nodeIds);
  references(name, nodeIds, new Set(declaredIds));
  const laneIds = ids(`${name} lanes`, lanes);
  const startYears = new Map(nodes.map((node) => [node.id, node.startYear]));
  for (const node of nodes) {
    references(node.id, [assignments[node.id]], laneIds);
    if (node.startYear > node.endYear) {
      report(node.id, 'inverted period');
    }
  }
  for (const { from, to, kind } of edges) {
    const label = `${name} ${kind} ${from} → ${to}`;
    references(label, [from, to], nodeIds);
    if (kind === 'lineage' && startYears.get(from) > startYears.get(to)) {
      report(label, 'lineage goes backwards');
    }
  }
  return nodeIds;
};

const movements = reviewGraph(
  'Academic',
  academicMovements,
  ACADEMIC_MOVEMENT_IDS,
  ACADEMIC_BRANCH_LANES,
  MOVEMENT_BRANCH_LANE,
  ACADEMIC_MOVEMENT_EDGES
);
const composers = ids('Composer', academicComposers);
// Only the very same work object can appear in more than one dossier.
const workOwners = new Map();
for (const composer of academicComposers) {
  for (const work of composer.works) {
    const owners = workOwners.get(work) ?? [];
    owners.push(composer.id);
    workOwners.set(work, owners);
  }
}
ids('Work', [...workOwners.keys()]);
for (const [work, owners] of workOwners) {
  if (work.composerIds === undefined) {
    if (owners.length > 1) {
      report(work.id, 'repeated work without joint credits');
    }
    continue;
  }
  references(work.id, work.composerIds, new Set(owners));
  references(work.id, owners, new Set(work.composerIds));
}
for (const connection of academicConnections) {
  references(connection.title, connection.composerIds, composers);
}
for (const composer of academicComposers) {
  references(composer.id, composer.movementIds, movements);
  references(composer.id, [composer.primaryMovementId], new Set(composer.movementIds));
  const represented = new Set();
  for (const work of composer.works) {
    const memberships = [work.movementId, ...(work.relatedMovementIds ?? [])];
    references(work.id, memberships, movements);
    for (const movement of memberships) {
      represented.add(movement);
    }
  }
  for (const movement of composer.movementIds) {
    if (!represented.has(movement)) {
      report(composer.id, `no work listed for ${movement}`);
    }
  }
}

const styles = reviewGraph(
  'American Jazz',
  americanJazzStyles,
  AMERICAN_JAZZ_STYLE_IDS,
  AMERICAN_JAZZ_BRANCH_LANES,
  AMERICAN_JAZZ_STYLE_LANE,
  AMERICAN_JAZZ_EDGES
);
ids('Musician', americanJazzMusicians);
ids(
  'Recording',
  americanJazzMusicians.flatMap((musician) => musician.recordings)
);
for (const musician of americanJazzMusicians) {
  references(musician.id, musician.styleIds, styles);
  references(musician.id, [musician.primaryStyleId], new Set(musician.styleIds));
  for (const recording of musician.recordings) {
    references(recording.id, [recording.styleId, ...(recording.relatedStyleIds ?? [])], styles);
  }
}

const artists = ids('Artist', japaneseJazzArtists);
const albums = japaneseJazzArtists.flatMap((artist) => artist.albums);
ids('Album', albums);
unique(
  'Legacy key',
  albums.flatMap((album) => album.legacyKey ?? [])
);
for (const artist of japaneseJazzArtists) {
  references(artist.id, artist.relatedArtistIds ?? [], artists);
}
for (const album of albums) {
  if (!ALL_YEARS.includes(album.year)) {
    report(album.id, `year outside the timeline (${album.year})`);
  }
}
references('Japanese Jazz year coverage', ALL_YEARS, new Set(albums.map((album) => album.year)));
