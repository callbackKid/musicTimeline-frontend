import type { Genre, TimelineAlbumEntry } from '@/entities/music';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';

import type { JapanBranchGenreNode } from '../lib/japaneseJazzGraphLayout';

import styles from './AmericanJazzBranchGraph.module.css';

type JapaneseJazzBranchNodesProps = {
  genreNodes: readonly JapanBranchGenreNode[];
  hoveredGenre: Genre | null;
  connectedGenres: ReadonlySet<Genre>;
  onHoverGenre: (genre: Genre | null) => void;
  onToggleGenre: (genre: Genre) => void;
  onToggleArtist: (artistKey: string) => void;
  onSelectEntry: (entry: TimelineAlbumEntry) => void;
  onSelectArtist: (artistId: string) => void;
};

const JapaneseJazzBranchNodes = ({
  genreNodes,
  hoveredGenre,
  connectedGenres,
  onHoverGenre,
  onToggleGenre,
  onToggleArtist,
  onSelectEntry,
  onSelectArtist,
}: JapaneseJazzBranchNodesProps) => (
  <>
    {genreNodes.map((node) => {
      const isDimmed =
        !node.isMatched || (hoveredGenre !== null && !connectedGenres.has(node.genre));
      return (
        <div key={node.genre}>
          <div
            className={joinClasses(
              styles.styleNodeWrap,
              node.isExpanded && styles.styleNodeExpanded,
              isDimmed && styles.nodeDimmed
            )}
            style={{ left: `${node.x}px`, top: `${node.y}px` }}
            onMouseEnter={() => {
              onHoverGenre(node.genre);
            }}
            onMouseLeave={() => {
              onHoverGenre(null);
            }}
          >
            <AppButton
              variant="unstyled"
              className={styles.styleNode}
              onClick={() => {
                onToggleGenre(node.genre);
              }}
              aria-expanded={node.isExpanded}
              aria-label={`${node.label} (${node.artists.length} artists)`}
              data-tooltip={`${node.label} · ${node.artists.length} artists — Click to ${node.isExpanded ? 'collapse' : 'branch artists'}`}
            >
              <span
                className={styles.commitCircle}
                style={{
                  backgroundColor: node.accentColor,
                  borderColor: node.isExpanded ? 'var(--ink-primary)' : node.accentColor,
                }}
              >
                <span className={styles.commitCount}>{node.artists.length}</span>
              </span>
              <span className={styles.styleCaption}>{node.label}</span>
            </AppButton>
          </div>

          {node.artistNodes.map((artistNode) => (
            <div key={artistNode.key}>
              <div
                className={styles.musicianNodeWrap}
                style={{ left: `${artistNode.x}px`, top: `${artistNode.y}px` }}
              >
                <AppButton
                  variant="unstyled"
                  className={joinClasses(
                    styles.musicianNode,
                    artistNode.isExpanded && styles.musicianNodeExpanded
                  )}
                  style={{ borderColor: node.accentColor }}
                  onClick={() => {
                    onToggleArtist(artistNode.key);
                  }}
                  aria-expanded={artistNode.isExpanded}
                  data-tooltip={`${artistNode.artist.artistName} · ${artistNode.entries.length} albums — Click to ${artistNode.isExpanded ? 'collapse' : 'branch albums'}`}
                >
                  <span
                    className={styles.musicianDot}
                    style={{ backgroundColor: node.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="inherit" className={styles.musicianName}>
                    {artistNode.artist.artistName}
                  </Text>
                  <Text variant="mono" className={styles.musicianMeta}>
                    {artistNode.entries.length}
                  </Text>
                </AppButton>
                <AppButton
                  variant="unstyled"
                  className={styles.dossierBtn}
                  onClick={() => {
                    onSelectArtist(artistNode.artist.id);
                  }}
                  aria-label={`Inspect ${artistNode.artist.artistName}`}
                  data-tooltip={`Inspect ${artistNode.artist.artistName}`}
                >
                  ↗
                </AppButton>
              </div>

              {artistNode.albumNodes.map((albumNode) => (
                <AppButton
                  key={albumNode.key}
                  variant="unstyled"
                  className={styles.recordingNode}
                  style={{
                    left: `${albumNode.x}px`,
                    top: `${albumNode.y}px`,
                    borderColor: albumNode.accentColor,
                  }}
                  onClick={() => {
                    onSelectEntry(albumNode.entry);
                  }}
                  aria-label={`${albumNode.entry.artist.artistName} — ${albumNode.entry.album.title} (${albumNode.entry.album.year})`}
                  data-tooltip={`${albumNode.entry.album.year} · ${albumNode.entry.album.title} (${albumNode.entry.album.label})`}
                >
                  <span
                    className={styles.recordingDot}
                    style={{ backgroundColor: albumNode.accentColor }}
                    aria-hidden="true"
                  />
                  <Text variant="mono" className={styles.recordingYear}>
                    {albumNode.entry.album.year}
                  </Text>
                  <Text variant="inherit" className={styles.recordingTitle}>
                    {albumNode.entry.album.title}
                  </Text>
                </AppButton>
              ))}
            </div>
          ))}
        </div>
      );
    })}
  </>
);

export default JapaneseJazzBranchNodes;
