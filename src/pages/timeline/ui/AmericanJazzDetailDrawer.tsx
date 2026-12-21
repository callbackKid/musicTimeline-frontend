import { Drawer } from 'antd';

import {
  type AmericanJazzMusician,
  type AmericanJazzStyleId,
  getAmericanJazzStyleById,
} from '@/entities/american-jazz-styles';
import { getDirectLink } from '@/shared/lib/customLinks';
import { joinClasses } from '@/shared/lib/joinClasses';
import { AppButton, Text } from '@/shared/ui';
import { IconSpotify, IconYoutube } from '@/shared/ui/icons';

import styles from './AmericanJazzDetailDrawer.module.css';

type AmericanJazzDetailDrawerProps = {
  musician: AmericanJazzMusician | null;
  highlightedRecordingId: string | null;
  onClose: () => void;
  onFilterByStyle: (styleId: AmericanJazzStyleId) => void;
};

const formatLifespan = ({ born, died, isEnsemble }: AmericanJazzMusician): string => {
  if (born === null) {
    return 'Dates unknown';
  }
  if (died !== null) {
    return `${born}–${died}`;
  }
  return `${isEnsemble === true ? 'Formed' : 'b.'} ${born}`;
};

const buildSearchUrl = (base: string, query: string): string =>
  `${base}${encodeURIComponent(query)}`;

const AmericanJazzDetailDrawer = ({
  musician,
  highlightedRecordingId,
  onClose,
  onFilterByStyle,
}: AmericanJazzDetailDrawerProps) => (
  <Drawer open={musician !== null} onClose={onClose} size={440} title="American Jazz Dossier">
    {musician !== null && (
      <div>
        <div className={styles.header}>
          <Text variant="title" level={2} className={styles.name}>
            {musician.name}
          </Text>
          <Text variant="mono" className={styles.meta}>
            {formatLifespan(musician)} · {musician.instruments.join(', ')}
          </Text>
        </div>

        <Text variant="secondary" paragraph className={styles.summary}>
          {musician.summary}
        </Text>

        <Text variant="label" className={styles.sectionHeading}>
          Styles
        </Text>
        <div className={styles.stylePills}>
          {musician.styleIds.map((styleId) => {
            const style = getAmericanJazzStyleById(styleId);
            return (
              <AppButton
                key={styleId}
                variant="pill"
                onClick={() => {
                  onFilterByStyle(styleId);
                }}
              >
                {style.name}
              </AppButton>
            );
          })}
        </div>

        <Text variant="label" className={styles.sectionHeading}>
          Landmark Recordings ({musician.recordings.length})
        </Text>
        <div className={styles.recordingList}>
          {musician.recordings.map((recording) => {
            const isHighlighted = highlightedRecordingId === recording.id;
            const query = `${musician.name} ${recording.title}`;
            const youtubeHref =
              getDirectLink(recording.youtubeUrl, 'youtube') ??
              buildSearchUrl('https://www.youtube.com/results?search_query=', query);
            const spotifyHref =
              getDirectLink(recording.spotifyUrl, 'spotify') ??
              buildSearchUrl('https://open.spotify.com/search/', query);

            return (
              <div
                key={recording.id}
                className={joinClasses(
                  styles.recordingCard,
                  isHighlighted && styles.recordingCardHighlighted
                )}
              >
                <div className={styles.recordingHeader}>
                  <Text variant="inherit" className={styles.recordingTitle}>
                    {recording.title}
                  </Text>
                  <Text variant="mono" className={styles.recordingYear}>
                    {recording.year}
                  </Text>
                </div>
                <div className={styles.recordingMeta}>
                  {recording.label} · {getAmericanJazzStyleById(recording.styleId).name}
                </div>
                {recording.note !== undefined && (
                  <Text variant="secondary" paragraph>
                    {recording.note}
                  </Text>
                )}
                <div className={styles.recordingLinks}>
                  <a
                    href={youtubeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.listenLink}
                  >
                    <IconYoutube />
                    <span>YouTube</span>
                  </a>
                  <a
                    href={spotifyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.listenLink}
                  >
                    <IconSpotify />
                    <span>Spotify</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    )}
  </Drawer>
);

export default AmericanJazzDetailDrawer;
