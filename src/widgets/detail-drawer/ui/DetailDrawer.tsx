import { Button, Descriptions, Drawer, Flex, Typography } from 'antd';
import { type CSSProperties } from 'react';

import {
  type Artist,
  type Genre,
  GENRE_META,
  getRelatedArtistSet,
  type Instrument,
  INSTRUMENT_LABELS,
  type SelectionState,
  type TimelineAlbumEntry,
} from '@/entities/music';

import styles from './DetailDrawer.module.css';

type DetailDrawerProps = {
  selection: SelectionState | null;
  artistsById: Map<string, Artist>;
  allEntries: TimelineAlbumEntry[];
  onClose: () => void;
  onSelect: (selection: SelectionState) => void;
  onFilterByArtist: (artistId: string) => void;
  onFilterByGenre: (genre: Genre) => void;
  onFilterByInstrument: (instrument: Instrument) => void;
  onFilterByLabel: (label: string) => void;
  onFilterByMovement: (movement: string) => void;
};

const FACT_LABEL_WIDTH = 112;
const FACT_LABEL_FONT_SIZE = 11.5;

const DetailDrawer = ({
  selection,
  artistsById,
  allEntries,
  onClose,
  onSelect,
  onFilterByArtist,
  onFilterByGenre,
  onFilterByInstrument,
  onFilterByLabel,
  onFilterByMovement,
}: DetailDrawerProps) => {
  const artist = selection !== null ? (artistsById.get(selection.artistId) ?? null) : null;

  const artistEntries =
    artist !== null
      ? allEntries
          .filter((entry) => entry.artist.id === artist.id)
          .sort((a, b) => a.album.year - b.album.year)
      : [];

  const selectedEntry =
    artistEntries.find((entry) => entry.key === selection?.albumKey) ?? artistEntries[0] ?? null;

  const primaryGenre = selectedEntry?.album.genres[0] ?? artist?.genres[0] ?? 'modal';
  const accent = GENRE_META[primaryGenre];

  const relatedIds = getRelatedArtistSet(artistsById, artist?.id ?? null);
  const relatedArtists = Array.from(relatedIds)
    .map((id) => artistsById.get(id))
    .filter((item): item is Artist => Boolean(item));

  let lifespan = '';
  if (artist !== null) {
    lifespan = artist.died !== null ? `${artist.born} – ${artist.died}` : `Born ${artist.born}`;
  }
  const obiStyle = { '--obi-accent': accent.color } as CSSProperties;

  return (
    <Drawer
      open={artist !== null}
      onClose={onClose}
      placement="right"
      closable={false}
      aria-label={artist !== null ? `${artist.artistName} liner notes` : 'Liner notes'}
      styles={{
        wrapper: { width: 'min(460px, 100vw)' },
        header: { display: 'none' },
        body: { padding: 0 },
      }}
    >
      {artist !== null && (
        <>
          <Flex align="center" justify="space-between" className={styles.topBar}>
            <Typography.Text className={styles.kicker}>LINER NOTES</Typography.Text>
            <Button
              size="small"
              onClick={onClose}
              aria-label="Close details"
              data-tooltip="Close (Esc)"
            >
              Close ✕
            </Button>
          </Flex>
          {selectedEntry !== null && (
            <Flex className={styles.obiHero} style={obiStyle}>
              <Flex
                vertical
                align="center"
                justify="space-between"
                gap={12}
                className={styles.obiStrip}
              >
                <Typography.Text className={styles.obiYear}>
                  {selectedEntry.album.year}
                </Typography.Text>
                <Typography.Text className={styles.obiGenre}>{accent.label}</Typography.Text>
              </Flex>
              <Flex vertical gap={6} className={styles.obiMain}>
                <Typography.Paragraph className={styles.obiLabel}>
                  vert {selectedEntry.album.label}
                </Typography.Paragraph>
                <Typography.Title level={2} className={styles.obiTitle}>
                  {selectedEntry.album.title}
                </Typography.Title>
                <Typography.Paragraph className={styles.obiCredit}>
                  {selectedEntry.album.creditedAs ?? artist.artistName}
                </Typography.Paragraph>
                <Flex wrap="wrap" gap={6} className={styles.obiGenres}>
                  {selectedEntry.album.genres.map((genre) => (
                    <button
                      key={genre}
                      type="button"
                      className={styles.obiGenreBtn}
                      onClick={() => onFilterByGenre(genre)}
                      data-tooltip={`Filter timeline by ${GENRE_META[genre].label}`}
                    >
                      {GENRE_META[genre].label}
                    </button>
                  ))}
                </Flex>
              </Flex>
            </Flex>
          )}

          <Flex vertical gap={24} className={styles.body}>
            <Flex vertical gap={12}>
              <Flex align="flex-start" justify="space-between" gap={12} wrap="wrap">
                <Flex vertical>
                  <Typography.Title level={3} className={styles.artistName}>
                    {artist.artistName}
                  </Typography.Title>
                  <Typography.Paragraph className={styles.lifespan}>
                    {artist.nationality} · {lifespan}
                  </Typography.Paragraph>
                </Flex>
                <Button
                  type="primary"
                  ghost
                  size="small"
                  shape="round"
                  onClick={() => onFilterByArtist(artist.id)}
                >
                  Show only this artist
                </Button>
              </Flex>

              <Descriptions
                column={1}
                size="small"
                colon={false}
                className={styles.facts}
                styles={{
                  label: {
                    width: FACT_LABEL_WIDTH,
                    fontSize: FACT_LABEL_FONT_SIZE,
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                  },
                }}
                items={[
                  {
                    key: 'movement',
                    label: 'Scene / Movement',
                    children: (
                      <button
                        type="button"
                        className={styles.inlineLink}
                        onClick={() => onFilterByMovement(artist.schoolOrMovement)}
                        data-tooltip="Filter timeline by this scene or movement"
                      >
                        {artist.schoolOrMovement}
                      </button>
                    ),
                  },
                  {
                    key: 'instruments',
                    label: 'Instruments',
                    children: (
                      <Flex wrap="wrap" gap={5}>
                        {artist.instruments.map((instrument) => (
                          <button
                            key={instrument}
                            type="button"
                            className={styles.chip}
                            onClick={() => onFilterByInstrument(instrument)}
                            data-tooltip={`Filter timeline by ${INSTRUMENT_LABELS[instrument]}`}
                          >
                            {INSTRUMENT_LABELS[instrument]}
                          </button>
                        ))}
                      </Flex>
                    ),
                  },
                  {
                    key: 'majorLabel',
                    label: 'Major Label',
                    children: (
                      <button
                        type="button"
                        className={styles.chip}
                        onClick={() => onFilterByLabel(artist.majorLabel)}
                        data-tooltip={`Filter timeline by ${artist.majorLabel}`}
                      >
                        {artist.majorLabel}
                      </button>
                    ),
                  },
                  {
                    key: 'styles',
                    label: 'Styles',
                    children: (
                      <Flex wrap="wrap" gap={5}>
                        {artist.genres.map((genre) => {
                          const meta = GENRE_META[genre];
                          return (
                            <button
                              key={genre}
                              type="button"
                              className={styles.genreChip}
                              style={{
                                color: meta.color,
                                backgroundColor: meta.softBg,
                                borderColor: meta.border,
                              }}
                              data-tooltip={`Filter timeline by ${meta.label}`}
                              onClick={() => onFilterByGenre(genre)}
                            >
                              {meta.label}
                            </button>
                          );
                        })}
                      </Flex>
                    ),
                  },
                ]}
              />
            </Flex>

            <Flex vertical gap={12}>
              <Typography.Title level={4} className={styles.sectionTitle}>
                Discography in Archive ({artistEntries.length})
              </Typography.Title>
              <Flex vertical gap={6}>
                {artistEntries.map((entry) => {
                  const isActive = selectedEntry?.key === entry.key;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      className={
                        isActive
                          ? `${styles.discographyItem} ${styles.discographyItemActive}`
                          : styles.discographyItem
                      }
                      onClick={() => onSelect({ artistId: artist.id, albumKey: entry.key })}
                    >
                      <Typography.Text className={styles.discoYear}>
                        {entry.album.year}
                      </Typography.Text>
                      <Flex vertical gap={1}>
                        <Typography.Text className={styles.discoTitle}>
                          {entry.album.title}
                        </Typography.Text>
                        <Typography.Text className={styles.discoMeta}>
                          {entry.album.label}
                          {entry.album.creditedAs !== undefined && entry.album.creditedAs.length > 0
                            ? ` · ${entry.album.creditedAs}`
                            : ''}
                        </Typography.Text>
                      </Flex>
                    </button>
                  );
                })}
              </Flex>
            </Flex>

            {relatedArtists.length > 0 && (
              <Flex vertical gap={12}>
                <Typography.Title level={4} className={styles.sectionTitle}>
                  Connected Musicians ({relatedArtists.length})
                </Typography.Title>
                <div className={styles.relatedGrid}>
                  {relatedArtists.map((related) => (
                    <button
                      key={related.id}
                      type="button"
                      className={styles.relatedCard}
                      onClick={() =>
                        onSelect({
                          artistId: related.id,
                          albumKey: allEntries.find((entry) => entry.artist.id === related.id)?.key,
                        })
                      }
                    >
                      <Typography.Text className={styles.relatedName}>
                        {related.artistName}
                      </Typography.Text>
                      <Typography.Text className={styles.relatedMeta}>
                        {related.instruments
                          .map((instrument) => INSTRUMENT_LABELS[instrument])
                          .join(', ')}{' '}
                        · {related.albums.length} {related.albums.length === 1 ? 'album' : 'albums'}
                      </Typography.Text>
                    </button>
                  ))}
                </div>
              </Flex>
            )}
          </Flex>
        </>
      )}
    </Drawer>
  );
};

export default DetailDrawer;
