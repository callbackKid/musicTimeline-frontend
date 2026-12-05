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

export interface Album {
  title: string;
  creditedAs?: string;
  year: number;
  genres: Genre[];
  label: string;
}
export interface Artist {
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
}
export interface TimelineAlbumEntry {
  key: string;
  album: Album;
  artist: Artist;
}
export interface CardVisibleFields {
  artist: boolean;
  label: boolean;
  genres: boolean;
  instruments: boolean;
  creditedAs: boolean;
}
export interface SelectionState {
  artistId: string;
  albumKey?: string;
}
