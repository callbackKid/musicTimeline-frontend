import { useEffect } from 'react';
import type { Artist, Genre, Instrument } from '../types';
import { GENRE_META, INSTRUMENT_LABELS } from '../timeline/constants';
import type { SelectionState, TimelineAlbumEntry } from '../timeline/types';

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

export function DetailDrawer({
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
}: DetailDrawerProps) {
  useEffect(() => {
    if (!selection) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selection, onClose]);

  if (!selection) return null;

  const artist = artistsById.get(selection.artistId);
  if (!artist) return null;

  const artistEntries = allEntries
    .filter((entry) => entry.artist.id === artist.id)
    .sort((a, b) => a.album.year - b.album.year);

  const selectedEntry =
    artistEntries.find((e) => e.key === selection.albumKey) ??
    artistEntries[0] ??
    null;

  const primaryGenre =
    selectedEntry?.album.genres[0] ?? artist.genres[0] ?? 'modal';
  const accent = GENRE_META[primaryGenre];

  // Collect both direct and reverse related artists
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

  const lifespan = artist.died
    ? `${artist.born} – ${artist.died}`
    : `Born ${artist.born}`;

  return (
    <div
      className="drawer-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        className="detail-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`${artist.artistName} details`}
      >
        <div className="drawer-top-bar">
          <span className="drawer-kicker">LINER NOTES</span>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
            aria-label="Close details"
          >
            Close ✕
          </button>
        </div>

        {/* Vinyl Obi-Inspired Cover Banner */}
        {selectedEntry && (
          <div
            className="obi-hero"
            style={{ '--obi-accent': accent.color } as React.CSSProperties}
          >
            <div className="obi-strip">
              <span className="obi-year">{selectedEntry.album.year}</span>
              <span className="obi-genre">{accent.label}</span>
            </div>
            <div className="obi-main">
              <p className="obi-label">{selectedEntry.album.label}</p>
              <h2 className="obi-album-title">{selectedEntry.album.title}</h2>
              <p className="obi-artist-credit">
                {selectedEntry.album.creditedAs ?? artist.artistName}
              </p>
              <div className="obi-genres">
                {selectedEntry.album.genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className="obi-genre-btn"
                    onClick={() => onFilterByGenre(genre)}
                    title={`Filter timeline by ${GENRE_META[genre].label}`}
                  >
                    {GENRE_META[genre].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="drawer-body">
          {/* Artist Profile Section */}
          <section className="drawer-section">
            <div className="drawer-artist-header">
              <div>
                <h3 className="drawer-artist-name">{artist.artistName}</h3>
                <p className="drawer-lifespan">
                  {artist.nationality} · {lifespan}
                </p>
              </div>
              <button
                type="button"
                className="drawer-action-pill"
                onClick={() => onFilterByArtist(artist.id)}
              >
                Show only this artist
              </button>
            </div>

            <dl className="drawer-facts">
              <div className="fact-row">
                <dt>Scene / Movement</dt>
                <dd>
                  <button
                    type="button"
                    className="inline-filter-link"
                    onClick={() => onFilterByMovement(artist.schoolOrMovement)}
                    title="Filter timeline by this scene/movement"
                  >
                    {artist.schoolOrMovement}
                  </button>
                </dd>
              </div>
              <div className="fact-row">
                <dt>Instruments</dt>
                <dd className="fact-chips">
                  {artist.instruments.map((inst) => (
                    <button
                      key={inst}
                      type="button"
                      className="drawer-chip"
                      onClick={() => onFilterByInstrument(inst)}
                      title={`Filter timeline by ${INSTRUMENT_LABELS[inst]}`}
                    >
                      {INSTRUMENT_LABELS[inst]}
                    </button>
                  ))}
                </dd>
              </div>
              <div className="fact-row">
                <dt>Major Label</dt>
                <dd>
                  <button
                    type="button"
                    className="drawer-chip"
                    onClick={() => onFilterByLabel(artist.majorLabel)}
                    title={`Filter timeline by ${artist.majorLabel}`}
                  >
                    {artist.majorLabel}
                  </button>
                </dd>
              </div>
              <div className="fact-row">
                <dt>Styles</dt>
                <dd className="fact-chips">
                  {artist.genres.map((genre) => {
                    const meta = GENRE_META[genre];
                    return (
                      <button
                        key={genre}
                        type="button"
                        className="drawer-genre-chip"
                        style={{
                          color: meta.color,
                          backgroundColor: meta.softBg,
                          borderColor: meta.border,
                        }}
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

          {/* Artist Timeline Discography */}
          <section className="drawer-section">
            <h4 className="drawer-section-title">
              Discography in Archive ({artistEntries.length})
            </h4>
            <ul className="drawer-discography">
              {artistEntries.map((entry) => {
                const active = selectedEntry?.key === entry.key;
                return (
                  <li key={entry.key}>
                    <button
                      type="button"
                      className={
                        active
                          ? 'discography-item is-active'
                          : 'discography-item'
                      }
                      onClick={() =>
                        onSelect({ artistId: artist.id, albumKey: entry.key })
                      }
                    >
                      <span className="disco-year">{entry.album.year}</span>
                      <span className="disco-info">
                        <span className="disco-title">{entry.album.title}</span>
                        <span className="disco-meta">
                          {entry.album.label}
                          {entry.album.creditedAs
                            ? ` · ${entry.album.creditedAs}`
                            : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Related Artists Network */}
          {relatedArtists.length > 0 && (
            <section className="drawer-section">
              <h4 className="drawer-section-title">
                Connected Musicians ({relatedArtists.length})
              </h4>
              <div className="related-grid">
                {relatedArtists.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    className="related-artist-card"
                    onClick={() =>
                      onSelect({
                        artistId: rel.id,
                        albumKey: allEntries.find(
                          (e) => e.artist.id === rel.id,
                        )?.key,
                      })
                    }
                  >
                    <span className="related-name">{rel.artistName}</span>
                    <span className="related-meta">
                      {rel.instruments
                        .map((inst) => INSTRUMENT_LABELS[inst])
                        .join(', ')}{' '}
                      · {rel.albums.length}{' '}
                      {rel.albums.length === 1 ? 'album' : 'albums'}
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
}
