import type { Album, Artist, TimelineAlbumEntry } from '../model/types';

export const buildAlbumEntries = (artists: Artist[]): TimelineAlbumEntry[] => {
  const entries: TimelineAlbumEntry[] = [];

  for (const artist of artists) {
    artist.albums.forEach((album, index) => {
      entries.push({
        key: `${artist.id}::${album.year}::${album.title}::${index}`,
        album,
        artist,
      });
    });
  }

  return entries.sort((a, b) => {
    if (a.album.year !== b.album.year) {
      return a.album.year - b.album.year;
    }
    const artistComparison = a.artist.artistName.localeCompare(b.artist.artistName);
    if (artistComparison !== 0) {
      return artistComparison;
    }
    return a.album.title.localeCompare(b.album.title);
  });
};

export const getAllLabels = (entries: TimelineAlbumEntry[]): string[] => {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    counts.set(entry.album.label, (counts.get(entry.album.label) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
};

export const getAllMovements = (entries: TimelineAlbumEntry[]): string[] => {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    const movement = entry.artist.schoolOrMovement;
    counts.set(movement, (counts.get(movement) ?? 0) + 1);
  }
  return Array.from(counts.keys()).sort((a, b) => {
    const diff = (counts.get(b) ?? 0) - (counts.get(a) ?? 0);
    return diff !== 0 ? diff : a.localeCompare(b);
  });
};

export const getArtistMap = (artists: Artist[]): Map<string, Artist> =>
  new Map(artists.map((artist) => [artist.id, artist]));

export const getRelatedArtistSet = (
  artistsById: Map<string, Artist>,
  focusedArtistId: string | null
): Set<string> => {
  const related = new Set<string>();
  if (focusedArtistId === null || focusedArtistId.length === 0) {
    return related;
  }

  const focused = artistsById.get(focusedArtistId);
  if (focused?.relatedArtistIds !== undefined) {
    for (const relatedId of focused.relatedArtistIds) {
      related.add(relatedId);
    }
  }
  for (const artist of artistsById.values()) {
    if (artist.relatedArtistIds?.includes(focusedArtistId) === true) {
      related.add(artist.id);
    }
  }
  related.delete(focusedArtistId);
  return related;
};

export const getAlbumYoutubeUrl = (artistName: string, album: Album): string => {
  if (album.youtubeUrl !== undefined && album.youtubeUrl.length > 0) {
    return album.youtubeUrl;
  }
  const query = encodeURIComponent(`${artistName} ${album.title} ${album.year}`);
  return `https://www.youtube.com/results?search_query=${query}`;
};

export const getAlbumSpotifyUrl = (artistName: string, album: Album): string => {
  if (album.spotifyUrl !== undefined && album.spotifyUrl.length > 0) {
    return album.spotifyUrl;
  }
  const query = encodeURIComponent(`${artistName} ${album.title}`);
  return `https://open.spotify.com/search/${query}`;
};
