import type { Genre, Instrument } from '../types';
import { GENRE_META, INSTRUMENT_LABELS } from '../timeline/constants';
import type { CardVisibleFields, TimelineAlbumEntry } from '../timeline/types';

interface AlbumCardProps {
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
}

export function AlbumCard({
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
}: AlbumCardProps) {
  const { album, artist } = entry;
  const primaryGenre = album.genres[0];
  const accentColor = primaryGenre ? GENRE_META[primaryGenre].color : '#24496E';

  const cardClasses = [
    'album-card',
    compact && 'is-compact',
    isSelected && 'is-selected',
    isArtistFocused && !isSelected && 'is-same-artist',
    isRelated && 'is-related',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article
      className={cardClasses}
      style={{ '--card-accent': accentColor } as React.CSSProperties}
      onMouseEnter={() => onHoverArtist(artist.id)}
      onMouseLeave={() => onHoverArtist(null)}
    >
      <button
        type="button"
        className="album-card-trigger"
        onClick={() => onSelect(entry)}
        aria-label={`${album.title} by ${artist.artistName} (${album.year})`}
      >
        <div className="album-card-head">
          <h3 className="album-title">{album.title}</h3>
          {isRelated && (
            <span className="related-pip" title="Related artist">
              Related
            </span>
          )}
        </div>

        {cardFields.artist && (
          <p className="album-artist">{artist.artistName}</p>
        )}

        {cardFields.creditedAs &&
          album.creditedAs &&
          album.creditedAs !== artist.artistName && (
            <p className="album-credited">as {album.creditedAs}</p>
          )}
      </button>

      {(cardFields.label || cardFields.genres || cardFields.instruments) && (
        <div className="album-card-meta">
          {cardFields.label && (
            <button
              type="button"
              className="meta-label-btn"
              title={`Filter timeline by label: ${album.label}`}
              onClick={(e) => {
                e.stopPropagation();
                onFilterLabel(album.label);
              }}
            >
              {album.label}
            </button>
          )}

          {cardFields.genres && album.genres.length > 0 && (
            <div className="meta-tags">
              {album.genres.map((genre) => {
                const meta = GENRE_META[genre];
                return (
                  <button
                    key={genre}
                    type="button"
                    className="mini-genre-tag"
                    style={{
                      color: meta.color,
                      backgroundColor: meta.softBg,
                      borderColor: meta.border,
                    }}
                    title={`Filter timeline by genre: ${meta.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onFilterGenre(genre);
                    }}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          )}

          {cardFields.instruments && artist.instruments.length > 0 && (
            <div className="meta-tags">
              {artist.instruments.map((inst) => (
                <button
                  key={inst}
                  type="button"
                  className="mini-inst-tag"
                  title={`Filter timeline by instrument: ${INSTRUMENT_LABELS[inst]}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onFilterInstrument(inst);
                  }}
                >
                  {INSTRUMENT_LABELS[inst]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
