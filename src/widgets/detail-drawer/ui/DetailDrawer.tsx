import { Descriptions, Drawer, Flex } from 'antd';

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
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import DirectLinkControls from '@/shared/ui/DirectLinkControls';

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
  if (artist !== null && artist.born !== null) {
    const startLabel = artist.isEnsemble === true ? 'Formed' : 'Born';
    lifespan =
      artist.died !== null ? `${artist.born} – ${artist.died}` : `${startLabel} ${artist.born}`;
  }
  const obiStyle = { '--obi-accent': accent.color };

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
            <Text variant="label" className={styles.kicker}>
              LINER NOTES
            </Text>
            <AppButton
              size="small"
              onClick={onClose}
              aria-label="Close details"
              data-tooltip="Close (Esc)"
            >
              Close ✕
            </AppButton>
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
                <Text variant="mono" className={styles.obiYear}>
                  {selectedEntry.album.year}
                </Text>
                <Text variant="mono" className={styles.obiGenre}>
                  {accent.label}
                </Text>
              </Flex>
              <Flex vertical gap={6} className={styles.obiMain}>
                <Text variant="mono" paragraph className={styles.obiLabel}>
                  {selectedEntry.album.label}
                </Text>
                <Text variant="title" level={2} className={styles.obiTitle}>
                  {selectedEntry.album.title}
                </Text>
                <Text variant="body" paragraph className={styles.obiCredit}>
                  {selectedEntry.album.creditedAs ?? artist.artistName}
                </Text>
                {selectedEntry.album.note !== undefined && (
                  <Text variant="body" paragraph className={styles.obiCredit}>
                    {selectedEntry.album.note}
                  </Text>
                )}
                <Flex wrap="wrap" gap={6} className={styles.obiGenres}>
                  {selectedEntry.album.genres.map((genre) => (
                    <AppButton
                      key={genre}
                      variant="pill"
                      className={styles.obiGenreBtn}
                      onClick={() => onFilterByGenre(genre)}
                      data-tooltip={`Filter timeline by ${GENRE_META[genre].label}`}
                    >
                      {GENRE_META[genre].label}
                    </AppButton>
                  ))}
                </Flex>
                <DirectLinkControls
                  itemKey={`jazz:${selectedEntry.key}`}
                  itemLabel={`${artist.artistName} — ${selectedEntry.album.title}`}
                  catalogYoutubeUrl={selectedEntry.album.youtubeUrl}
                  catalogSpotifyUrl={selectedEntry.album.spotifyUrl}
                  tone="obi"
                />
              </Flex>
            </Flex>
          )}
          <Flex vertical gap={24} className={styles.body}>
            <Flex vertical gap={12}>
              <Flex align="flex-start" justify="space-between" gap={12} wrap="wrap">
                <Flex vertical>
                  <Text variant="title" level={3} className={styles.artistName}>
                    {artist.artistName}
                  </Text>
                  <Text variant="mono" paragraph className={styles.lifespan}>
                    {artist.nationality}
                    {lifespan.length > 0 && ` · ${lifespan}`}
                  </Text>
                </Flex>
                <AppButton variant="ghost" size="small" onClick={() => onFilterByArtist(artist.id)}>
                  Show only this artist
                </AppButton>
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
                      <AppButton
                        variant="unstyled"
                        className={styles.inlineLink}
                        onClick={() => onFilterByMovement(artist.schoolOrMovement)}
                        data-tooltip="Filter timeline by this scene or movement"
                      >
                        {artist.schoolOrMovement}
                      </AppButton>
                    ),
                  },
                  {
                    key: 'instruments',
                    label: 'Instruments',
                    children: (
                      <Flex wrap="wrap" gap={5}>
                        {artist.instruments.map((instrument) => (
                          <AppButton
                            key={instrument}
                            variant="pill"
                            className={styles.chip}
                            onClick={() => onFilterByInstrument(instrument)}
                            data-tooltip={`Filter timeline by ${INSTRUMENT_LABELS[instrument]}`}
                          >
                            {INSTRUMENT_LABELS[instrument]}
                          </AppButton>
                        ))}
                      </Flex>
                    ),
                  },
                  {
                    key: 'majorLabel',
                    label: 'Major Label',
                    children: (
                      <AppButton
                        variant="pill"
                        className={styles.chip}
                        onClick={() => onFilterByLabel(artist.majorLabel)}
                        data-tooltip={`Filter timeline by ${artist.majorLabel}`}
                      >
                        {artist.majorLabel}
                      </AppButton>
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
                            <AppButton
                              key={genre}
                              variant="pill"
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
                            </AppButton>
                          );
                        })}
                      </Flex>
                    ),
                  },
                ]}
              />
            </Flex>
            <Flex vertical gap={12}>
              <Text variant="label" level={4} className={styles.sectionTitle}>
                Discography in Archive ({artistEntries.length})
              </Text>
              <Flex vertical gap={6}>
                {artistEntries.map((entry) => {
                  const isActive = selectedEntry?.key === entry.key;
                  return (
                    <AppButton
                      key={entry.key}
                      variant="unstyled"
                      className={joinClasses(
                        styles.discographyItem,
                        isActive && styles.discographyItemActive
                      )}
                      onClick={() => onSelect({ artistId: artist.id, albumKey: entry.key })}
                    >
                      <Text variant="mono" className={styles.discoYear}>
                        {entry.album.year}
                      </Text>
                      <Flex vertical gap={1}>
                        <Text variant="title" className={styles.discoTitle}>
                          {entry.album.title}
                        </Text>
                        <Text variant="muted" className={styles.discoMeta}>
                          {entry.album.label}
                          {entry.album.creditedAs !== undefined && entry.album.creditedAs.length > 0
                            ? ` · ${entry.album.creditedAs}`
                            : ''}
                        </Text>
                      </Flex>
                    </AppButton>
                  );
                })}
              </Flex>
            </Flex>
            {relatedArtists.length > 0 && (
              <Flex vertical gap={12}>
                <Text variant="label" level={4} className={styles.sectionTitle}>
                  Connected Musicians ({relatedArtists.length})
                </Text>
                <div className={styles.relatedGrid}>
                  {relatedArtists.map((related) => (
                    <AppButton
                      key={related.id}
                      variant="unstyled"
                      className={styles.relatedCard}
                      onClick={() => {
                        const firstAlbum = allEntries.find(
                          (entry) => entry.artist.id === related.id
                        );
                        onSelect(
                          firstAlbum !== undefined
                            ? { artistId: related.id, albumKey: firstAlbum.key }
                            : { artistId: related.id }
                        );
                      }}
                    >
                      <Text className={styles.relatedName}>{related.artistName}</Text>
                      <Text variant="muted" className={styles.relatedMeta}>
                        {related.instruments
                          .map((instrument) => INSTRUMENT_LABELS[instrument])
                          .join(', ')}{' '}
                        · {related.albums.length} {related.albums.length === 1 ? 'album' : 'albums'}
                      </Text>
                    </AppButton>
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
