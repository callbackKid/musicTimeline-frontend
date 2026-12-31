import {
  academicComposers,
  academicMovements,
  getWorkTimelineDateLabel,
} from '@/entities/academic-movements';
import { americanJazzMusicians, getAmericanJazzStyleById } from '@/entities/american-jazz-styles';
import { GENRE_META, japaneseJazzArtists } from '@/entities/music';

export type AdditionArchive = 'academic' | 'american-jazz' | 'japanese-jazz';
export type AdditionKind = 'artist' | 'work';

type AdditionSeed =
  | {
      id: string;
      addedDate: string;
      archive: 'academic';
      kind: AdditionKind;
      composerId: string;
      workId: string;
    }
  | {
      id: string;
      addedDate: string;
      archive: 'american-jazz';
      kind: AdditionKind;
      musicianId: string;
      recordingId: string;
    }
  | {
      id: string;
      addedDate: string;
      archive: 'japanese-jazz';
      kind: AdditionKind;
      artistId: string;
      albumId: string;
    };

export type ResolvedAddition = {
  id: string;
  addedDate: string;
  archive: AdditionArchive;
  archiveLabel: string;
  kind: AdditionKind;
  artistName: string;
  workTitle: string;
  yearLabel: string;
  categoryLabel: string;
  detailLine: string;
  note: string;
  youtubeUrl: string | undefined;
  spotifyUrl: string | undefined;
};

const RECENT_ADDITION_SEEDS: readonly AdditionSeed[] = [
  {
    id: 'add-weinberg-quartet-5',
    addedDate: '2026-12-31',
    archive: 'academic',
    kind: 'work',
    composerId: 'mieczyslaw-weinberg',
    workId: 'weinberg-string-quartet-5',
  },
  {
    id: 'add-chargeishvili-symphony',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'artist',
    composerId: 'nektarios-chargeishvili',
    workId: 'chargeishvili-symphony',
  },
  {
    id: 'add-ligeti-piano-concerto',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'work',
    composerId: 'gyorgy-ligeti',
    workId: 'ligeti-piano-concerto',
  },
  {
    id: 'add-feldman-palais-de-mari',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'work',
    composerId: 'morton-feldman',
    workId: 'feldman-palais-de-mari',
  },
  {
    id: 'add-crumb-makrokosmos-1',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'work',
    composerId: 'george-crumb',
    workId: 'crumb-makrokosmos-1',
  },
  {
    id: 'add-pousseur-rimes',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'work',
    composerId: 'henri-pousseur',
    workId: 'pousseur-rimes',
  },
  {
    id: 'add-wyschnegradsky-24-preludes',
    addedDate: '2026-12-30',
    archive: 'academic',
    kind: 'work',
    composerId: 'ivan-wyschnegradsky',
    workId: 'wyschnegradsky-24-preludes',
  },
  {
    id: 'add-imada-now',
    addedDate: '2026-12-30',
    archive: 'japanese-jazz',
    kind: 'work',
    artistId: 'masaru-imada',
    albumId: 'masaru-imada-now',
  },
  {
    id: 'add-krauze-unistic',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'artist',
    composerId: 'zygmunt-krauze',
    workId: 'krauze-five-unistic-pieces',
  },
  {
    id: 'add-esztenyi-concertino',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'artist',
    composerId: 'szabolcs-esztenyi',
    workId: 'esztenyi-concertino-two-pianos',
  },
  {
    id: 'add-szymanski-studies',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'artist',
    composerId: 'pawel-szymanski',
    workId: 'szymanski-two-studies',
  },
  {
    id: 'add-sikorski-homophony',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'artist',
    composerId: 'tomasz-sikorski',
    workId: 'sikorski-homophony',
  },
  {
    id: 'add-gerhard-symphony-4',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'artist',
    composerId: 'roberto-gerhard',
    workId: 'gerhard-symphony-4-new-york',
  },
  {
    id: 'add-weinberg-sonata-5',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'work',
    composerId: 'mieczyslaw-weinberg',
    workId: 'weinberg-piano-sonata-5',
  },
  {
    id: 'add-pousseur-rose-des-voix',
    addedDate: '2026-12-27',
    archive: 'academic',
    kind: 'work',
    composerId: 'henri-pousseur',
    workId: 'pousseur-la-rose-des-voix',
  },
  {
    id: 'add-schoeck-quartet-2',
    addedDate: '2026-12-26',
    archive: 'academic',
    kind: 'artist',
    composerId: 'othmar-schoeck',
    workId: 'schoeck-string-quartet-2',
  },
  {
    id: 'add-barraque-sonata',
    addedDate: '2026-12-26',
    archive: 'academic',
    kind: 'work',
    composerId: 'jean-barraque',
    workId: 'barraque-piano-sonata',
  },
  {
    id: 'add-krenek-symphony-3',
    addedDate: '2026-12-26',
    archive: 'academic',
    kind: 'work',
    composerId: 'ernst-krenek',
    workId: 'krenek-symphony-3',
  },
  {
    id: 'add-ustvolskaya-symphony-1',
    addedDate: '2026-12-26',
    archive: 'academic',
    kind: 'work',
    composerId: 'galina-ustvolskaya',
    workId: 'ustvolskaya-symphony-1',
  },
  {
    id: 'add-isao-suzuki-nows-the-time',
    addedDate: '2026-12-26',
    archive: 'japanese-jazz',
    kind: 'work',
    artistId: 'isao-suzuki',
    albumId: 'isao-suzuki-nows-the-time',
  },
  {
    id: 'add-caplet-conte-fantastique',
    addedDate: '2026-12-25',
    archive: 'academic',
    kind: 'artist',
    composerId: 'andre-caplet',
    workId: 'caplet-conte-fantastique',
  },
  {
    id: 'add-haas-11000-saiten',
    addedDate: '2026-12-25',
    archive: 'academic',
    kind: 'work',
    composerId: 'georg-friedrich-haas',
    workId: 'haas-11000-saiten',
  },
  {
    id: 'add-penderecki-cello-concerto-1',
    addedDate: '2026-12-25',
    archive: 'academic',
    kind: 'work',
    composerId: 'krzysztof-penderecki',
    workId: 'penderecki-cello-concerto-1',
  },
  {
    id: 'add-russolo-risveglio',
    addedDate: '2026-12-25',
    archive: 'academic',
    kind: 'work',
    composerId: 'luigi-russolo',
    workId: 'russolo-risveglio-di-una-citta-awakening-of-a-city',
  },
  {
    id: 'add-braxton-for-alto',
    addedDate: '2026-12-25',
    archive: 'american-jazz',
    kind: 'work',
    musicianId: 'anthony-braxton',
    recordingId: 'braxton-for-alto',
  },
  {
    id: 'add-imada-yokohama-concert',
    addedDate: '2026-12-25',
    archive: 'japanese-jazz',
    kind: 'work',
    artistId: 'masaru-imada',
    albumId: 'masaru-imada-yokohama-concert',
  },
];

const academicById = new Map(academicComposers.map((composer) => [composer.id, composer]));
const academicMovementById = new Map(academicMovements.map((movement) => [movement.id, movement]));
const americanById = new Map(americanJazzMusicians.map((musician) => [musician.id, musician]));
const japaneseById = new Map(japaneseJazzArtists.map((artist) => [artist.id, artist]));

const resolveSeed = (seed: AdditionSeed): ResolvedAddition | null => {
  switch (seed.archive) {
    case 'academic': {
      const composer = academicById.get(seed.composerId);
      const work = composer?.works.find((item) => item.id === seed.workId);
      if (composer === undefined || work === undefined) {
        return null;
      }
      const movementName = academicMovementById.get(work.movementId)?.name ?? work.movementId;
      return {
        id: seed.id,
        addedDate: seed.addedDate,
        archive: 'academic',
        archiveLabel: 'Academic Music',
        kind: seed.kind,
        artistName: composer.name,
        workTitle: work.title,
        yearLabel: getWorkTimelineDateLabel(work),
        categoryLabel: movementName,
        detailLine: `${composer.nationality} · ${work.leadInstrument}`,
        note: work.note ?? composer.summary,
        youtubeUrl: work.youtubeUrl,
        spotifyUrl: work.spotifyUrl,
      };
    }
    case 'american-jazz': {
      const musician = americanById.get(seed.musicianId);
      const recording = musician?.recordings.find((item) => item.id === seed.recordingId);
      if (musician === undefined || recording === undefined) {
        return null;
      }
      const style = getAmericanJazzStyleById(recording.styleId);
      return {
        id: seed.id,
        addedDate: seed.addedDate,
        archive: 'american-jazz',
        archiveLabel: 'American Jazz',
        kind: seed.kind,
        artistName: musician.name,
        workTitle: recording.title,
        yearLabel: String(recording.year),
        categoryLabel: style.name,
        detailLine: `${recording.label} · ${musician.instruments.join(', ')}`,
        note: musician.summary,
        youtubeUrl: recording.youtubeUrl,
        spotifyUrl: recording.spotifyUrl,
      };
    }
    case 'japanese-jazz': {
      const artist = japaneseById.get(seed.artistId);
      const album = artist?.albums.find((item) => item.id === seed.albumId);
      if (artist === undefined || album === undefined) {
        return null;
      }
      const primaryGenre = album.genres[0];
      const genreLabel =
        primaryGenre !== undefined ? GENRE_META[primaryGenre].label : artist.schoolOrMovement;
      return {
        id: seed.id,
        addedDate: seed.addedDate,
        archive: 'japanese-jazz',
        archiveLabel: 'Japanese Jazz',
        kind: seed.kind,
        artistName: album.creditedAs ?? artist.artistName,
        workTitle: album.title,
        yearLabel: String(album.year),
        categoryLabel: genreLabel,
        detailLine: `${album.label} · ${artist.schoolOrMovement}`,
        note: album.note ?? `${artist.artistName} (${artist.majorLabel})`,
        youtubeUrl: album.youtubeUrl,
        spotifyUrl: album.spotifyUrl,
      };
    }
  }
};

export const RECENT_ADDITIONS: readonly ResolvedAddition[] = RECENT_ADDITION_SEEDS.map(
  resolveSeed
).filter((item): item is ResolvedAddition => item !== null);

export const filterRecentAdditions = (
  items: readonly ResolvedAddition[],
  options: {
    archive: AdditionArchive | 'all';
    kind: AdditionKind | 'all';
    search: string;
  }
): ResolvedAddition[] => {
  const query = options.search.trim().toLowerCase();
  return items.filter((item) => {
    if (options.archive !== 'all' && item.archive !== options.archive) {
      return false;
    }
    if (options.kind !== 'all' && item.kind !== options.kind) {
      return false;
    }
    if (query.length > 0) {
      const haystack = [
        item.artistName,
        item.workTitle,
        item.categoryLabel,
        item.detailLine,
        item.yearLabel,
        item.note,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
};
