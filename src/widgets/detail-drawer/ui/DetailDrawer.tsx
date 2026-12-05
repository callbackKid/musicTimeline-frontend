/* Slide-over liner notes drawer inspecting an album, its artist, and connected musicians. */

import { type CSSProperties, useEffect } from 'react';

import {
  type Artist,
  type Genre,
  GENRE_META,
  type Instrument,
  INSTRUMENT_LABELS,
  type SelectionState,
  type TimelineAlbumEntry,
} from '@/entities/music';

import styles from './DetailDrawer.module.css';

interface DetailDrawerProps {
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
}

// Displays vinyl-obi details, artist profile, archive discography, and musician connections.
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
  useEffect(() => {
    if (!selection) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selection, onClose]);

  if (!selection) {
    return null;
  }

  const artist = artistsById.get(selection.artistId);
  if (!artist) {
    return null;
  }

  const artistEntries = allEntries
    .filter((entry) => entry.artist.id === artist.id)
    .sort((a, b) => a.album.year - b.album.year);

  const selectedEntry =
    artistEntries.find((entry) => entry.key === selection.albumKey) ?? artistEntries[0] ?? null;

  const primaryGenre = selectedEntry?.album.genres[0] ?? artist.genres[0] ?? 'modal';
  const accent = GENRE_META[primaryGenre];

  const relatedIds = new Set<string>(artist.relatedArtistIds ?? []);
  for (const candidate of artistsById.values()) {
    if (candidate.relatedArtistIds?.includes(artist.id)) {
      relatedIds.add(candidate.id);
    }
  }
  relatedIds.delete(artist.id);
  const relatedArtists = Array.from(relatedIds)
    .map((id) => artistsById.get(id))
    .filter((item): item is Artist => Boolean(item));

  const lifespan = artist.died ? `${artist.born} – ${artist.died}` : `Born ${artist.born}`;
  const obiStyle = { '--obi-accent': accent.color } as CSSProperties;

  return (
    <div className={styles.overlay}>
      <button
        type="button"
        className={styles.backdrop}
        aria-label="Close liner notes"
        onClick={onClose}
      />

      <aside
        className={styles.drawer}
        role="dialog"
        aria-modal="true"
        aria-label={`${artist.artistName} liner notes`}
      >
        <div className={styles.topBar}>
          <span className={styles.kicker}>LINER NOTES</span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close details"
            data-tooltip="Close (Esc)"
          >
            Close ✕
          </button>
        </div>

        {/* Vinyl obi-inspired hero card */}
        {selectedEntry && (
          <div className={styles.obiHero} style={obiStyle}>
            <div className={styles.obiStrip}>
              <span className={styles.obiYear}>{selectedEntry.album.year}</span>
              <span className={styles.obiGenre}>{accent.label}</span>
            </div>
            <div className={styles.obiMain}>
              <p className={styles.obiLabel}>{selectedEntry.album.label}</p>
              <h2 className={styles.obiTitle}>{selectedEntry.album.title}</h2>
              <p className={styles.obiCredit}>
                {selectedEntry.album.creditedAs ?? artist.artistName}
              </p>
              <div className={styles.obiGenres}>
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
              </div>
            </div>
          </div>
        )}

        <div className={styles.body}>
          {/* Artist profile metadata */}
          <section className={styles.section}>
            <div className={styles.artistHeader}>
              <div>
                <h3 className={styles.artistName}>{artist.artistName}</h3>
                <p className={styles.lifespan}>
                  {artist.nationality} · {lifespan}
                </p>
              </div>
              <button
                type="button"
                className={styles.actionPill}
                onClick={() => onFilterByArtist(artist.id)}
              >
                Show only this artist
              </button>
            </div>

            <dl className={styles.facts}>
              <div className={styles.factRow}>
                <dt>Scene / Movement</dt>
                <dd>
                  <button
                    type="button"
                    className={styles.inlineLink}
                    onClick={() => onFilterByMovement(artist.schoolOrMovement)}
                    data-tooltip="Filter timeline by this scene or movement"
                  >
                    {artist.schoolOrMovement}
                  </button>
                </dd>
              </div>
              <div className={styles.factRow}>
                <dt>Instruments</dt>
                <dd className={styles.factChips}>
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
                </dd>
              </div>
              <div className={styles.factRow}>
                <dt>Major Label</dt>
                <dd>
                  <button
                    type="button"
                    className={styles.chip}
                    onClick={() => onFilterByLabel(artist.majorLabel)}
                    data-tooltip={`Filter timeline by ${artist.majorLabel}`}
                  >
                    {artist.majorLabel}
                  </button>
                </dd>
              </div>
              <div className={styles.factRow}>
                <dt>Styles</dt>
                <dd className={styles.factChips}>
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
                </dd>
              </div>
            </dl>
          </section>

          {/* Artist archive discography */}
          <section className={styles.section}>
            <h4 className={styles.sectionTitle}>Discography in Archive ({artistEntries.length})</h4>
            <ul className={styles.discography}>
              {artistEntries.map((entry) => {
                const isActive = selectedEntry?.key === entry.key;
                return (
                  <li key={entry.key}>
                    <button
                      type="button"
                      className={
                        isActive
                          ? `${styles.discographyItem} ${styles.discographyItemActive}`
                          : styles.discographyItem
                      }
                      onClick={() => onSelect({ artistId: artist.id, albumKey: entry.key })}
                    >
                      <span className={styles.discoYear}>{entry.album.year}</span>
                      <span className={styles.discoInfo}>
                        <span className={styles.discoTitle}>{entry.album.title}</span>
                        <span className={styles.discoMeta}>
                          {entry.album.label}
                          {entry.album.creditedAs ? ` · ${entry.album.creditedAs}` : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Connected musicians */}
          {relatedArtists.length > 0 && (
            <section className={styles.section}>
              <h4 className={styles.sectionTitle}>Connected Musicians ({relatedArtists.length})</h4>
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
                    <span className={styles.relatedName}>{related.artistName}</span>
                    <span className={styles.relatedMeta}>
                      {related.instruments
                        .map((instrument) => INSTRUMENT_LABELS[instrument])
                        .join(', ')}{' '}
                      · {related.albums.length} {related.albums.length === 1 ? 'album' : 'albums'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </aside>
    </div>
  );
};

export default DetailDrawer;
