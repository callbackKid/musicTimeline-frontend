import { useState } from 'react';
import { createPortal } from 'react-dom';

import { worldJazzScenes } from '@/entities/world-jazz-scenes';
import { AppButton, Text } from '@/shared/ui';
import { IconYoutube } from '@/shared/ui/icons';

import { filterWorldJazz } from '../lib/filterWorldJazz';

import timelineStyles from './TimelinePage.module.css';
import styles from './WorldJazzSection.module.css';

type WorldJazzSectionProps = {
  filtersContainer: HTMLElement | null;
  headerContainer: HTMLElement | null;
};

const WorldJazzSection = ({ filtersContainer, headerContainer }: WorldJazzSectionProps) => {
  const [country, setCountry] = useState('');
  const [search, setSearch] = useState('');
  const scenes = filterWorldJazz(country, search);
  const artistCount = scenes.reduce((total, scene) => total + scene.artists.length, 0);

  const clearFilters = () => {
    setCountry('');
    setSearch('');
  };

  return (
    <>
      {headerContainer !== null &&
        createPortal(
          <div className={timelineStyles.jazzHeaderGroup}>
            <Text variant="title" level={2} className={timelineStyles.jazzHeaderTitle}>
              Musicians by country
            </Text>
          </div>,
          headerContainer
        )}
      {filtersContainer !== null &&
        createPortal(
          <div className={styles.filters} role="group" aria-label="Filter by country or scene">
            <AppButton
              variant="unstyled"
              className={styles.country}
              aria-pressed={country === ''}
              onClick={() => setCountry('')}
            >
              All countries and scenes
            </AppButton>
            {worldJazzScenes.map((scene) => (
              <AppButton
                variant="unstyled"
                key={scene.country}
                className={styles.country}
                aria-pressed={country === scene.country}
                onClick={() => setCountry(scene.country)}
              >
                {scene.country}
              </AppButton>
            ))}
          </div>,
          filtersContainer
        )}
      <div className={styles.directory}>
        <div className={styles.tools}>
          <input
            type="search"
            value={search}
            className={styles.search}
            placeholder="Search musicians, countries or recordings"
            aria-label="Search musicians, countries or recordings"
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          {(country.length > 0 || search.length > 0) && (
            <AppButton size="small" onClick={clearFilters}>
              Reset
            </AppButton>
          )}
          <span className={styles.summary} role="status">
            {artistCount} {artistCount === 1 ? 'credit' : 'credits'} ·{' '}
            {country.length > 0 ? country : 'All scenes'}
          </span>
        </div>
        {scenes.length === 0 && (
          <p>No matching musicians or recordings. Try another name or reset the filters.</p>
        )}
        {scenes.map((scene) => (
          <section className={styles.scene} key={scene.country}>
            <h3 className={styles.heading}>{scene.country}</h3>
            <ul className={styles.artists}>
              {scene.artists.map((artist) => (
                <li className={styles.artist} key={artist.name}>
                  <div>
                    <h4 className={styles.name}>{artist.name}</h4>
                    {artist.credit !== undefined && (
                      <p className={styles.credit}>{artist.credit}</p>
                    )}
                  </div>
                  <div className={styles.recordings}>
                    {artist.recordings.map((recording) => (
                      <a
                        key={recording.youtubeUrl}
                        href={recording.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.recording}
                        aria-label={`${recording.title} by ${artist.name} on YouTube (opens in a new tab)`}
                      >
                        <IconYoutube className={styles.icon} />
                        <span>{recording.title}</span>
                      </a>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
};

export default WorldJazzSection;
