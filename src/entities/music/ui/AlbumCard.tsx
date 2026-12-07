import { Flex } from 'antd';
import type { CSSProperties } from 'react';

import { AppButton, Text } from '@/shared/ui';

import { GENRE_META, INSTRUMENT_LABELS } from '../model/constants';
import type { CardVisibleFields, Genre, Instrument, TimelineAlbumEntry } from '../model/types';

import styles from './AlbumCard.module.css';

type AlbumCardProps = {
  entry: TimelineAlbumEntry;
  cardFields: CardVisibleFields;
  compact?: boolean;
  isSelected: boolean;
  isArtistFocused: boolean;
  isRelated: boolean;
  onSelect: (entry: TimelineAlbumEntry) => void;
  onHoverArtist: (artistId: string | null) => void;
  onFilterGenre: (genre: Genre) => void;
  onFilterLabel: (label: string) => void;
  onFilterInstrument: (instrument: Instrument) => void;
};

const AlbumCard = ({
  entry,
  cardFields,
  compact = false,
  isSelected,
  isArtistFocused,
  isRelated,
  onSelect,
  onHoverArtist,
  onFilterGenre,
  onFilterLabel,
  onFilterInstrument,
}: AlbumCardProps) => {
  const { album, artist } = entry;
  const primaryGenre = album.genres[0];
  const accentColor =
    primaryGenre !== undefined ? GENRE_META[primaryGenre].color : 'var(--accent-indigo)';

  const cardClasses = [
    styles.card,
    compact ? styles.compact : '',
    isSelected ? styles.selected : '',
    isArtistFocused && !isSelected ? styles.sameArtist : '',
    isRelated ? styles.related : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      style={{ '--card-accent': accentColor } as CSSProperties}
      onMouseEnter={() => onHoverArtist(artist.id)}
      onMouseLeave={() => onHoverArtist(null)}
    >
      <AppButton
        variant="unstyled"
        className={styles.trigger}
        onClick={() => onSelect(entry)}
        aria-label={`${album.title} by ${artist.artistName} (${album.year})`}
      >
        <Flex align="flex-start" justify="space-between" gap={8} className={styles.head}>
          <Text variant="title" level={3} className={styles.title}>
            {album.title}
          </Text>
          {isRelated && (
            <Text variant="mono" className={styles.relatedPip} data-tooltip="Connected musician">
              Related
            </Text>
          )}
        </Flex>
        {cardFields.artist && (
          <Text variant="secondary" paragraph className={styles.artist}>
            {artist.artistName}
          </Text>
        )}
        {cardFields.creditedAs &&
          album.creditedAs !== undefined &&
          album.creditedAs.length > 0 &&
          album.creditedAs !== artist.artistName && (
            <Text variant="muted" paragraph className={styles.credited}>
              as {album.creditedAs}
            </Text>
          )}
      </AppButton>
      {(cardFields.label || cardFields.genres || cardFields.instruments) && (
        <Flex vertical gap={6} className={styles.meta}>
          {cardFields.label && (
            <AppButton
              variant="unstyled"
              className={styles.labelBtn}
              data-tooltip={`Filter timeline by label: ${album.label}`}
              onClick={(event) => {
                event.stopPropagation();
                onFilterLabel(album.label);
              }}
            >
              {album.label}
            </AppButton>
          )}
          {cardFields.genres && album.genres.length > 0 && (
            <Flex wrap="wrap" gap={4} className={styles.tags}>
              {album.genres.map((genre) => {
                const meta = GENRE_META[genre];
                return (
                  <AppButton
                    key={genre}
                    variant="pill"
                    className={styles.genreTag}
                    style={{
                      color: meta.color,
                      backgroundColor: meta.softBg,
                      borderColor: meta.border,
                    }}
                    data-tooltip={`Filter timeline by genre: ${meta.label}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onFilterGenre(genre);
                    }}
                  >
                    {meta.label}
                  </AppButton>
                );
              })}
            </Flex>
          )}
          {cardFields.instruments && artist.instruments.length > 0 && (
            <Flex wrap="wrap" gap={4} className={styles.tags}>
              {artist.instruments.map((instrument) => (
                <AppButton
                  key={instrument}
                  variant="pill"
                  className={styles.instrumentTag}
                  data-tooltip={`Filter timeline by instrument: ${INSTRUMENT_LABELS[instrument]}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onFilterInstrument(instrument);
                  }}
                >
                  {INSTRUMENT_LABELS[instrument]}
                </AppButton>
              ))}
            </Flex>
          )}
        </Flex>
      )}
    </article>
  );
};

export default AlbumCard;
