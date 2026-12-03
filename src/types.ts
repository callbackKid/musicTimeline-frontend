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
  title: string;
  creditedAs?: string;
  year: number;
  genres: Genre[];
  label: string;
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

