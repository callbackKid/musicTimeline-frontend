type WorldJazzArtist = {
  name: string;
  credit?: string;
  recordings: readonly { title: string; youtubeUrl: string }[];
};

type WorldJazzScene = {
  country: string;
  artists: readonly WorldJazzArtist[];
};

// Credits follow the playlist. A shared performance can appear in more than one scene.
export const worldJazzScenes: readonly WorldJazzScene[] = [
  {
    country: 'Austria',
    artists: [
      {
        name: 'Mr. Käfer',
        recordings: [
          {
            title: 'Cosmic Harmonies',
            youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=423s',
          },
        ],
      },
      {
        name: 'Joe Zawinul',
        credit: 'Weather Report',
        recordings: [
          { title: 'Sweetnighter', youtubeUrl: 'https://www.youtube.com/watch?v=LVm0iAnHxOM' },
          {
            title: 'Live at Montreux 1976',
            youtubeUrl: 'https://www.youtube.com/watch?v=-hLsCH2jwU0',
          },
        ],
      },
    ],
  },
  {
    country: 'Brazil',
    artists: [
      {
        name: 'Antônio Carlos Jobim',
        recordings: [
          { title: 'Stone Flower', youtubeUrl: 'https://www.youtube.com/watch?v=_lfHX8NBmXk' },
        ],
      },
    ],
  },
  {
    country: 'Cameroon',
    artists: [
      {
        name: 'Manu Dibango',
        recordings: [
          { title: 'Soul Makossa', youtubeUrl: 'https://www.youtube.com/watch?v=4-pkgVyhIuU' },
        ],
      },
    ],
  },
  {
    country: 'Canada',
    artists: [
      {
        name: 'Paul Bley',
        credit: 'With Chet Baker',
        recordings: [{ title: 'Diane', youtubeUrl: 'https://www.youtube.com/watch?v=skSx-ECpzmw' }],
      },
      {
        name: 'Oscar Peterson',
        recordings: [
          { title: 'Hymn to Freedom', youtubeUrl: 'https://www.youtube.com/watch?v=tCrrZ1NnCuM' },
          { title: 'I Should Care', youtubeUrl: 'https://www.youtube.com/watch?v=j1QxVnWP198' },
          {
            title: 'Jazz at the Philharmonic',
            youtubeUrl: 'https://www.youtube.com/watch?v=8G9mEwdp8Vs',
          },
        ],
      },
      {
        name: 'BADBADNOTGOOD',
        credit: 'With Turnstile',
        recordings: [
          { title: 'New Heart Designs', youtubeUrl: 'https://www.youtube.com/watch?v=mQCK9ObTAH0' },
        ],
      },
    ],
  },
  {
    country: 'Croatia',
    artists: [
      {
        name: 'Fahrudin Krcić',
        credit: 'Funkrudin Krcić · DJ based in Zadar',
        recordings: [
          { title: 'Funk Roots', youtubeUrl: 'https://www.youtube.com/watch?v=wk9dLBnS3vg' },
        ],
      },
    ],
  },
  {
    country: 'Denmark / United States',
    artists: [
      {
        name: 'Kai Winding',
        credit: 'J & K with J. J. Johnson',
        recordings: [
          { title: 'Stonebone', youtubeUrl: 'https://www.youtube.com/watch?v=-B7kxtD-MLc' },
        ],
      },
    ],
  },
  {
    country: 'Finland',
    artists: [
      {
        name: 'The Soul Investigators',
        recordings: [
          { title: 'Fat Slice O’Funk', youtubeUrl: 'https://www.youtube.com/watch?v=ZpOA89mGDlo' },
        ],
      },
    ],
  },
  {
    country: 'France',
    artists: [
      {
        name: 'Michel Petrucciani',
        recordings: [
          {
            title: 'In a Sentimental Mood',
            youtubeUrl: 'https://www.youtube.com/watch?v=6PyYcnXQZJY',
          },
          {
            title: 'One Night with Blue Note',
            youtubeUrl: 'https://www.youtube.com/watch?v=G6kAmdzfvC8',
          },
        ],
      },
      {
        name: 'Michel Graillier',
        recordings: [
          { title: 'My Foolish Heart', youtubeUrl: 'https://www.youtube.com/watch?v=4hOlwSKRQOU' },
        ],
      },
      {
        name: 'Jean-Luc Ponty',
        credit: 'With Masahiko Satoh',
        recordings: [
          {
            title: 'Astrorama / Nuggis',
            youtubeUrl: 'https://www.youtube.com/watch?v=mA8szi1YFZc&t=2475s',
          },
        ],
      },
      {
        name: 'Raymond Guiot',
        recordings: [
          {
            title: 'Princess Mary Hellen',
            youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=2368s',
          },
        ],
      },
      {
        name: 'Henri Tomasi',
        credit: 'Composer',
        recordings: [
          {
            title: 'Cinq danses profanes et sacrées',
            youtubeUrl: 'https://www.youtube.com/watch?v=n-M419tjV2o',
          },
        ],
      },
      {
        name: 'Pabzzz',
        recordings: [
          { title: 'Together', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=2068s' },
        ],
      },
      {
        name: 'Erik Satie',
        credit: 'Composer',
        recordings: [
          {
            title: 'Mal Waldron Plays Erik Satie',
            youtubeUrl: 'https://www.youtube.com/watch?v=WzOC66RhFmo',
          },
        ],
      },
    ],
  },
  {
    country: 'Georgia',
    artists: [
      {
        name: 'Luka Topuria Quartet',
        recordings: [
          { title: 'The New Beginning', youtubeUrl: 'https://www.youtube.com/watch?v=4EposNjHr8A' },
        ],
      },
      {
        name: 'Beka Gochiashvili',
        recordings: [
          { title: 'Over the Rainbow', youtubeUrl: 'https://www.youtube.com/watch?v=10e_rejFzpo' },
        ],
      },
    ],
  },
  {
    country: 'Germany',
    artists: [
      {
        name: 'Gorila',
        recordings: [
          { title: 'Takeshi', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=569s' },
          { title: 'Vous', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=1255s' },
          { title: 'Parttime', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=1628s' },
        ],
      },
      {
        name: 'FloFilz',
        recordings: [
          { title: 'Dulce', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=872s' },
        ],
      },
      {
        name: 'B-Side',
        recordings: [
          { title: 'Pair', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=1447s' },
        ],
      },
      {
        name: 'Oskar Hahn',
        recordings: [
          { title: 'Triggers', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=1905s' },
          { title: 'Anikawer', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=2310s' },
        ],
      },
      {
        name: 'Peter Kowald & Günter Sommer',
        credit: 'With Wadada Leo Smith',
        recordings: [
          {
            title: 'If You Want the Kernels You Have to Break the Shells',
            youtubeUrl: 'https://www.youtube.com/watch?v=E3Ljcg_gODM',
          },
        ],
      },
      {
        name: 'Jonny Teupen',
        recordings: [
          {
            title: 'Harp Revolution',
            youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=188s',
          },
          {
            title: 'By the Willow Tree',
            youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=2039s',
          },
        ],
      },
      {
        name: 'Vladimir Estragon',
        credit: 'Alfred Harth, Ulrike Haage, F. M. Einheit and Phil Minton',
        recordings: [
          { title: 'Das Lethargische', youtubeUrl: 'https://www.youtube.com/watch?v=PPld4fVW9jw' },
        ],
      },
      {
        name: 'Christian Fuchs',
        credit: 'Piano tutorial',
        recordings: [
          { title: 'Angel Eyes', youtubeUrl: 'https://www.youtube.com/watch?v=gJ0IUo2bN8M' },
        ],
      },
    ],
  },
  {
    country: 'Hungary',
    artists: [
      {
        name: 'BluntOne',
        recordings: [
          { title: 'New Dawn', youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=729s' },
          {
            title: 'Sunny Side Up',
            youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=2202s',
          },
          {
            title: 'Passing By',
            youtubeUrl: 'https://www.youtube.com/watch?v=GGBm9gTY2NU&t=2603s',
          },
        ],
      },
    ],
  },
  {
    country: 'Israel',
    artists: [
      {
        name: 'Anat Cohen',
        credit: 'With Fred Hersch',
        recordings: [
          { title: 'The Peacocks', youtubeUrl: 'https://www.youtube.com/watch?v=DHqpkLQjH7A' },
        ],
      },
    ],
  },
  {
    country: 'Italy',
    artists: [
      {
        name: 'Piero Umiliani',
        recordings: [
          { title: 'To-Day’s Sound', youtubeUrl: 'https://www.youtube.com/watch?v=VGUUfKoGQc4' },
        ],
      },
      {
        name: 'Riccardo Del Fra & Nicola Stilo',
        credit: 'With Chet Baker',
        recordings: [
          { title: 'Leaving', youtubeUrl: 'https://www.youtube.com/watch?v=DKVWp_Ekl44' },
        ],
      },
    ],
  },
  {
    country: 'Lebanon / France',
    artists: [
      {
        name: 'Ibrahim Maalouf',
        recordings: [
          { title: 'Beirut (live)', youtubeUrl: 'https://www.youtube.com/watch?v=4DkeNh3YCys' },
        ],
      },
    ],
  },
  {
    country: 'Netherlands',
    artists: [
      {
        name: 'Misha Mengelberg, Jacques Schols & Han Bennink',
        credit: 'With Eric Dolphy',
        recordings: [
          { title: 'Last Date', youtubeUrl: 'https://www.youtube.com/watch?v=y6LLe5hpoFg' },
          { title: 'Epistrophy', youtubeUrl: 'https://www.youtube.com/watch?v=bue6tSp2ZUA' },
        ],
      },
    ],
  },
  {
    country: 'New Zealand',
    artists: [
      {
        name: 'Alan Broadbent',
        credit: 'From the evening jazz mix',
        recordings: [
          {
            title: 'Piano trio excerpt',
            youtubeUrl: 'https://www.youtube.com/watch?v=L7t9Vh0VVZ0&t=1960s',
          },
        ],
      },
    ],
  },
  {
    country: 'Russia',
    artists: [
      {
        name: 'BROM',
        recordings: [{ title: 'НОЙЗ', youtubeUrl: 'https://www.youtube.com/watch?v=hLT0oUdtAGg' }],
      },
      {
        name: 'Yuri Bashmet',
        credit: 'With Sviatoslav Richter · Music by Dmitri Shostakovich',
        recordings: [
          { title: 'Viola Sonata', youtubeUrl: 'https://www.youtube.com/watch?v=-7ZGlnDW5FQ' },
        ],
      },
    ],
  },
  {
    country: 'South Africa',
    artists: [
      {
        name: 'Abdullah Ibrahim',
        credit: 'Also known as Dollar Brand',
        recordings: [
          {
            title: 'African Sketchbook',
            youtubeUrl: 'https://www.youtube.com/watch?v=kf35v3h1c7w',
          },
          {
            title: 'The Children of Africa',
            youtubeUrl: 'https://www.youtube.com/watch?v=MegAxfWLAFQ',
          },
        ],
      },
    ],
  },
  {
    country: 'Spain',
    artists: [
      {
        name: 'Jorge Rossy',
        credit: 'With Brad Mehldau and Larry Grenadier',
        recordings: [
          {
            title: 'Bewitched, Bothered and Bewildered',
            youtubeUrl: 'https://www.youtube.com/watch?v=cREkVI1M2aI',
          },
        ],
      },
    ],
  },
  {
    country: 'Ukraine / Bulgaria',
    artists: [
      {
        name: 'Anatoly Vapirov Ensemble',
        credit: 'Anatoly Vapirov was born in Izmail and later worked in Bulgaria',
        recordings: [
          { title: 'Misteria', youtubeUrl: 'https://www.youtube.com/watch?v=4Q9qxHCFLg0' },
        ],
      },
    ],
  },
  {
    country: 'Ukraine / Soviet Union',
    artists: [
      {
        name: 'Sviatoslav Richter',
        credit: 'With Yuri Bashmet · Music by Dmitri Shostakovich',
        recordings: [
          { title: 'Viola Sonata', youtubeUrl: 'https://www.youtube.com/watch?v=-7ZGlnDW5FQ' },
        ],
      },
    ],
  },
  {
    country: 'Ukraine / United Kingdom',
    artists: [
      {
        name: 'Alina Bzhezhinska',
        recordings: [
          {
            title: 'Live with Kamaal Williams, Shabaka Hutchings and Lauren Faith',
            youtubeUrl: 'https://www.youtube.com/watch?v=xdKgzIWSfPA',
          },
        ],
      },
    ],
  },
  {
    country: 'United Kingdom',
    artists: [
      {
        name: 'Alfa Mist',
        recordings: [
          { title: 'Antiphon', youtubeUrl: 'https://www.youtube.com/watch?v=BVO_R8uvMhE' },
          { title: 'The Gist', youtubeUrl: 'https://www.youtube.com/watch?v=4NrzAtWUSHs' },
          {
            title: 'Live at Real World Studios',
            youtubeUrl: 'https://www.youtube.com/watch?v=G8swP3cKU0w',
          },
        ],
      },
      {
        name: 'King Krule',
        recordings: [
          { title: 'Tiny Desk Concert', youtubeUrl: 'https://www.youtube.com/watch?v=LL_iUj-mQfg' },
        ],
      },
      {
        name: 'Floating Points & London Symphony Orchestra',
        credit: 'With Pharoah Sanders',
        recordings: [
          { title: 'Promises', youtubeUrl: 'https://www.youtube.com/watch?v=Mn8x0QbN4f8' },
        ],
      },
      {
        name: 'Celeste, Jeshi & Harve',
        recordings: [
          {
            title: 'Live at Flesh & Bone Studios',
            youtubeUrl: 'https://www.youtube.com/watch?v=dwnzfVg3GQY',
          },
        ],
      },
      {
        name: 'David Snell',
        recordings: [
          {
            title: 'Crab Apple Jam',
            youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=2s',
          },
          {
            title: 'International Flight',
            youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=2497s',
          },
        ],
      },
      {
        name: 'Neil Ardley',
        recordings: [
          { title: 'Carillon', youtubeUrl: 'https://www.youtube.com/watch?v=g3OObm0eXy0&t=1519s' },
        ],
      },
      {
        name: 'Phil Minton',
        credit: 'With Vladimir Estragon',
        recordings: [
          { title: 'Das Lethargische', youtubeUrl: 'https://www.youtube.com/watch?v=PPld4fVW9jw' },
        ],
      },
      {
        name: 'Brian Eno',
        credit: 'Producer for Harold Budd',
        recordings: [
          {
            title: 'The Pavilion of Dreams',
            youtubeUrl: 'https://www.youtube.com/watch?v=KSEpSpIrt98',
          },
        ],
      },
      {
        name: 'Yussef Kamaal',
        credit: 'Yussef Dayes and Kamaal Williams',
        recordings: [
          { title: 'Black Focus', youtubeUrl: 'https://www.youtube.com/watch?v=4D8YPDdsxYU' },
        ],
      },
      {
        name: 'Matthew Halsall',
        recordings: [
          { title: 'Oneness', youtubeUrl: 'https://www.youtube.com/watch?v=RlJuaRLXF7c' },
        ],
      },
      {
        name: 'Kamaal Williams, Shabaka Hutchings & Lauren Faith',
        recordings: [
          {
            title: 'Live with Alina Bzhezhinska',
            youtubeUrl: 'https://www.youtube.com/watch?v=xdKgzIWSfPA',
          },
        ],
      },
      {
        name: 'Yussef Dayes Trio',
        credit: 'Yussef Dayes, Rocco Palladino and Charlie Stacey',
        recordings: [
          {
            title: 'Welcome to the Hills',
            youtubeUrl: 'https://www.youtube.com/watch?v=TLWygV_OGc0',
          },
        ],
      },
      {
        name: 'Alan Skidmore Quintet',
        credit: 'Alan Skidmore, John Surman, Mike Osborne, John Taylor and Tony Levin',
        recordings: [{ title: 'TCB', youtubeUrl: 'https://www.youtube.com/watch?v=DcrLi42RncU' }],
      },
    ],
  },
];
