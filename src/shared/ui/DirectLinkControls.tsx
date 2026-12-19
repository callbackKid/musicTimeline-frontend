import { Flex, Input, Popover, Typography } from 'antd';
import { useState } from 'react';

import {
  type CustomLinkEntry,
  getDirectLink,
  saveCustomLinks,
  useCustomLink,
  validateDirectLink,
} from '@/shared/lib/customLinks';

import AppButton from './AppButton';
import { IconSpotify, IconYoutube } from './icons';
import Text from './Text';

import styles from './DirectLinkControls.module.css';

type DirectLinkControlsProps = {
  itemKey: string;
  itemLabel: string;
  catalogYoutubeUrl?: string | undefined;
  catalogSpotifyUrl?: string | undefined;
  searchQuery?: string;
  tone?: 'surface' | 'obi';
  compact?: boolean;
};

const DirectLinkControls = ({
  itemKey,
  itemLabel,
  catalogYoutubeUrl: rawCatalogYoutubeUrl,
  catalogSpotifyUrl: rawCatalogSpotifyUrl,
  searchQuery,
  tone = 'surface',
  compact = false,
}: DirectLinkControlsProps) => {
  const custom = useCustomLink(itemKey);
  const [editorOpen, setEditorOpen] = useState(false);
  const [youtubeDraft, setYoutubeDraft] = useState('');
  const [spotifyDraft, setSpotifyDraft] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);

  const catalogYoutubeUrl = getDirectLink(rawCatalogYoutubeUrl, 'youtube');
  const catalogSpotifyUrl = getDirectLink(rawCatalogSpotifyUrl, 'spotify');
  const effectiveYoutube = custom?.youtubeUrl ?? catalogYoutubeUrl;
  const effectiveSpotify = custom?.spotifyUrl ?? catalogSpotifyUrl;
  const hasYoutube = effectiveYoutube !== undefined;
  const hasSpotify = effectiveSpotify !== undefined;
  const encodedQuery = searchQuery !== undefined ? encodeURIComponent(searchQuery.trim()) : '';
  const youtubeSearchHref =
    encodedQuery !== ''
      ? `https://www.youtube.com/results?search_query=${encodedQuery}`
      : undefined;
  const spotifySearchHref =
    encodedQuery !== '' ? `https://open.spotify.com/search/${encodedQuery}` : undefined;
  const youtubeHref = hasYoutube ? effectiveYoutube : youtubeSearchHref;
  const spotifyHref = hasSpotify ? effectiveSpotify : spotifySearchHref;
  const youtubeAction = hasYoutube ? 'Open on YouTube' : 'Search on YouTube';
  const spotifyAction = hasSpotify ? 'Open on Spotify' : 'Search on Spotify';
  const hasCustomOverride = custom?.youtubeUrl !== undefined || custom?.spotifyUrl !== undefined;

  const openEditor = () => {
    setYoutubeDraft(custom?.youtubeUrl ?? catalogYoutubeUrl ?? '');
    setSpotifyDraft(custom?.spotifyUrl ?? catalogSpotifyUrl ?? '');
    setErrorText(null);
    setEditorOpen(true);
  };

  const handleSave = () => {
    const ytCheck = validateDirectLink(youtubeDraft, 'youtube');
    if (!ytCheck.ok) {
      setErrorText(ytCheck.error);
      return;
    }
    const spCheck = validateDirectLink(spotifyDraft, 'spotify');
    if (!spCheck.ok) {
      setErrorText(spCheck.error);
      return;
    }

    const nextLinks: CustomLinkEntry = {};
    if (ytCheck.url !== (catalogYoutubeUrl ?? '')) {
      nextLinks.youtubeUrl = ytCheck.url;
    }
    if (spCheck.url !== (catalogSpotifyUrl ?? '')) {
      nextLinks.spotifyUrl = spCheck.url;
    }
    saveCustomLinks(itemKey, nextLinks);
    setErrorText(null);
    setEditorOpen(false);
  };

  const handleReset = () => {
    saveCustomLinks(itemKey, {});
    setYoutubeDraft(catalogYoutubeUrl ?? '');
    setSpotifyDraft(catalogSpotifyUrl ?? '');
    setErrorText(null);
    setEditorOpen(false);
  };

  const linkClass = (tone === 'obi' ? styles.obiLink : styles.surfaceLink) ?? '';
  const addBtnClass = (tone === 'obi' ? styles.obiAddBtn : styles.surfaceAddBtn) ?? '';

  const popoverContent = (
    <Flex vertical gap={10} className={styles.popoverBody}>
      <Text variant="label">Direct links for {itemLabel}</Text>
      <Flex vertical gap={4}>
        <label htmlFor={`yt-${itemKey}`} className={styles.fieldLabel}>
          YouTube video URL
        </label>
        <Input
          id={`yt-${itemKey}`}
          size="small"
          allowClear
          placeholder="https://www.youtube.com/watch?v=…"
          value={youtubeDraft}
          onChange={(event) => {
            setYoutubeDraft(event.target.value);
            setErrorText(null);
          }}
        />
      </Flex>
      <Flex vertical gap={4}>
        <label htmlFor={`sp-${itemKey}`} className={styles.fieldLabel}>
          Spotify album or track URL
        </label>
        <Input
          id={`sp-${itemKey}`}
          size="small"
          allowClear
          placeholder="https://open.spotify.com/album/…"
          value={spotifyDraft}
          onChange={(event) => {
            setSpotifyDraft(event.target.value);
            setErrorText(null);
          }}
        />
      </Flex>
      {errorText !== null && (
        <Flex role="alert">
          <Text variant="secondary" className={styles.errorText}>
            {errorText}
          </Text>
        </Flex>
      )}
      <Flex align="center" justify="space-between" gap={8}>
        {hasCustomOverride ? (
          <AppButton variant="link" size="small" onClick={handleReset}>
            Reset to default
          </AppButton>
        ) : (
          <span />
        )}
        <Flex gap={6}>
          <AppButton size="small" onClick={() => setEditorOpen(false)}>
            Cancel
          </AppButton>
          <AppButton variant="primary" size="small" onClick={handleSave}>
            Save links
          </AppButton>
        </Flex>
      </Flex>
    </Flex>
  );

  if (compact) {
    return (
      <Flex align="center" gap={4} className={styles.compactRow}>
        {youtubeHref !== undefined && (
          <Typography.Link
            href={youtubeHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.compactLink ?? ''}
            aria-label={`${hasYoutube ? 'Open' : 'Search for'} ${itemLabel} on YouTube`}
            data-tooltip={youtubeAction}
          >
            <IconYoutube className={styles.compactIcon} />
          </Typography.Link>
        )}
        {spotifyHref !== undefined && (
          <Typography.Link
            href={spotifyHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.compactLink ?? ''}
            aria-label={`${hasSpotify ? 'Open' : 'Search for'} ${itemLabel} on Spotify`}
            data-tooltip={spotifyAction}
          >
            <IconSpotify className={styles.compactIcon} />
          </Typography.Link>
        )}
      </Flex>
    );
  }

  return (
    <Flex align="center" gap={8} wrap="wrap" className={styles.row}>
      {youtubeHref !== undefined && (
        <Typography.Link
          href={youtubeHref}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          data-tooltip={youtubeAction}
        >
          <IconYoutube className={styles.icon} />
          <Text variant="inherit">{hasYoutube ? 'YouTube' : 'YouTube search'}</Text>
        </Typography.Link>
      )}
      {spotifyHref !== undefined && (
        <Typography.Link
          href={spotifyHref}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          data-tooltip={spotifyAction}
        >
          <IconSpotify className={styles.icon} />
          <Text variant="inherit">{hasSpotify ? 'Spotify' : 'Spotify search'}</Text>
        </Typography.Link>
      )}
      <Popover
        open={editorOpen}
        onOpenChange={(nextOpen) => {
          if (nextOpen) {
            openEditor();
          } else {
            setEditorOpen(false);
          }
        }}
        trigger="click"
        placement="bottomLeft"
        content={popoverContent}
      >
        <AppButton
          variant="pill"
          className={addBtnClass}
          data-tooltip="Paste a direct YouTube or Spotify link"
        >
          {hasYoutube && hasSpotify ? 'Edit links' : '+ Paste link'}
        </AppButton>
      </Popover>
    </Flex>
  );
};

export default DirectLinkControls;
