export type Genre =
  | 'bebop'
  | 'cool'
  | 'hard bop'
  | 'post-bop'
  | 'modal'
  | 'spiritual jazz'
  | 'free jazz'
  | 'fusion'
  | 'jazz-funk'
  | 'big band';

export type Instrument =
  | 'piano'
  | 'keyboards'
  | 'organ'
  | 'saxophone'
  | 'trumpet'
  | 'trombone'
  | 'bass'
  | 'cello'
  | 'drums'
  | 'guitar'
  | 'shakuhachi'
  | 'flute';

export type Album = {
  // Release IDs stay fixed when an album is reordered or its metadata is edited.
  readonly id: string;
  // The original custom-link key from the catalog that shipped with link editing.
  readonly legacyKey?: string;
  title: string;
  creditedAs?: string;
  year: number;
  genres: Genre[];
  label: string;
  youtubeUrl?: string;
  spotifyUrl?: string;
};
export type Artist = {
  id: string;
  artistName: string;
  born: number;
  died: number | null;
  nationality: string;
  schoolOrMovement: string;
  instruments: Instrument[];
  albums: Album[];
  genres: Genre[];
  majorLabel: string;
  relatedArtistIds?: string[];
};
export type TimelineAlbumEntry = {
  key: string;
  album: Album;
  artist: Artist;
};
export type CardVisibleFields = {
  artist: boolean;
  label: boolean;
  genres: boolean;
  instruments: boolean;
  creditedAs: boolean;
};
export type SelectionState = {
  artistId: string;
  albumKey?: string;
};
