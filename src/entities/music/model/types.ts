/* Core domain types for the Japanese jazz catalog. */

// Musical styles tracked across the timeline archive.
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

// Primary instruments played by catalog artists.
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

// Single album release belonging to an artist.
export interface Album {
  title: string;
  creditedAs?: string;
  year: number;
  genres: Genre[];
  label: string;
}

// Artist record and discography in the catalog.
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

// Flattened release entry linking an album to its owning artist.
export interface TimelineAlbumEntry {
  key: string;
  album: Album;
  artist: Artist;
}

// Controls which metadata rows appear on album cards.
export interface CardVisibleFields {
  artist: boolean;
  label: boolean;
  genres: boolean;
  instruments: boolean;
  creditedAs: boolean;
}

// Active selection displayed in the liner-notes drawer.
export interface SelectionState {
  artistId: string;
  albumKey?: string;
}
