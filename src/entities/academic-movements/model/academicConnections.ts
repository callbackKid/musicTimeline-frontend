type AcademicConnection = {
  title: string;
  composerIds: string[];
  detail: string;
  reference: string;
};

export const academicConnections: readonly AcademicConnection[] = [
  {
    title: 'Symphony and opera at the fin de siècle',
    composerIds: ['gustav-mahler', 'richard-strauss', 'arnold-schoenberg'],
    detail:
      'Taruskin compares the scale of Mahler’s symphonies with Strauss’s expansion of opera in works such as Salome. Schoenberg’s early music belongs to the same Viennese debate about where chromatic harmony could lead.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 1 · Ross, The Rest Is Noise, ch. 1',
  },
  {
    title: 'French song and instrumental color',
    composerIds: [
      'erik-satie',
      'claude-debussy',
      'gabriel-faure',
      'maurice-ravel',
      'lili-boulanger',
    ],
    detail:
      'Taruskin places Satie, Debussy, Fauré, Ravel, and Lili Boulanger in a discussion of French harmony and mélodie. The song cycle La chanson d’Ève and the ballet Daphnis et Chloé offer different ways into that repertory.',
    reference: 'Taruskin, Music in the Early Twentieth Century, ch. 2',
  },
  {
    title: 'Two paths away from tonal resolution',
    composerIds: ['arnold-schoenberg', 'claude-debussy'],
    detail:
      'Ross pairs Schoenberg and Debussy in a chapter on atonality. Compare the dissolving tonal center in Schoenberg’s Second Quartet with the shifting harmonic colors of Debussy’s orchestral music.',
    reference: 'Ross, The Rest Is Noise, ch. 2',
  },
  {
    title: 'Russian ballet',
    composerIds: ['pyotr-tchaikovsky', 'igor-stravinsky'],
    detail:
      'Taruskin traces the Russian ballet tradition from Tchaikovsky to Stravinsky. Petrushka and The Rite of Spring carry the orchestral storytelling of ballet into different rhythmic worlds.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 3 · Ross, The Rest Is Noise, ch. 3',
  },
  {
    title: 'Spiritual modernism',
    composerIds: ['alexander-scriabin', 'olivier-messiaen'],
    detail:
      'Taruskin pairs Scriabin and Messiaen in a chapter on transcendentalism. Compare Scriabin’s Prometheus with Messiaen’s Quartet for the End of Time as two ways of using harmony to evoke religious or visionary experience.',
    reference: 'Taruskin, Music in the Early Twentieth Century, ch. 4',
  },
  {
    title: 'American experimental counterpoint',
    composerIds: ['charles-ives', 'carl-ruggles', 'ruth-crawford-seeger'],
    detail:
      'Taruskin compares Ives, Ruggles, and Crawford Seeger. Nyman’s photograph of Charles Ives’s father George with a military band adds a performer’s context for the band sounds in Ives’s music.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 5 · Nyman, Experimental Music, ill. 11',
  },
  {
    title: 'Viennese techniques across generations',
    composerIds: ['johannes-brahms', 'arnold-schoenberg', 'anton-webern'],
    detail:
      'Schoenberg heard developing variation in Brahms. His pupil Webern later turned the ordering of twelve pitches to his own purposes, as in the Symphony, Op. 21.',
    reference: 'Taruskin, Music in the Early Twentieth Century, chs. 6 and 12 and ch. 6 epilogue',
  },
  {
    title: 'Folk song and speech',
    composerIds: ['bela-bartok', 'leos-janacek'],
    detail:
      'Bartók’s study of folk repertories and Janáček’s notation of speech melodies offer distinct ways for observed rhythms and inflections to shape a composition.',
    reference: 'Taruskin, Music in the Early Twentieth Century, ch. 7',
  },
  {
    title: 'Music for the interwar stage',
    composerIds: ['ernst-krenek', 'kurt-weill', 'paul-hindemith'],
    detail:
      'Krenek’s Zeitoper, Weill’s musical theatre with Bertolt Brecht, and Hindemith’s Gebrauchsmusik illustrate different responses to the audiences, technologies, and institutions of interwar Germany.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 9 · Ross, The Rest Is Noise, ch. 6',
  },
  {
    title: 'Satie, Les Six, and Thomson',
    composerIds: [
      'erik-satie',
      'darius-milhaud',
      'francis-poulenc',
      'arthur-honegger',
      'virgil-thomson',
    ],
    detail:
      'Taruskin discusses Satie’s example in relation to Les Six and to Virgil Thomson. Milhaud, Poulenc, and Honegger were members of Les Six. Thomson later brought a related economy of means to Four Saints in Three Acts.',
    reference: 'Taruskin, Music in the Early Twentieth Century, ch. 10',
  },
  {
    title: 'Jazz and the concert hall',
    composerIds: [
      'duke-ellington',
      'charles-ives',
      'george-gershwin',
      'aaron-copland',
      'darius-milhaud',
    ],
    detail:
      'Ross places Ellington within a history of American composition that also includes Ives. Taruskin examines what Gershwin, Copland, and European composers took from jazz. Compare Ellington’s Black, Brown and Beige, Gershwin’s Rhapsody in Blue, and Milhaud’s ballet La création du monde.',
    reference:
      'Ross, The Rest Is Noise, ch. 4 · Taruskin, Music in the Early Twentieth Century, ch. 11',
  },
  {
    title: 'Composing under dictatorship',
    composerIds: [
      'alfredo-casella',
      'ottorino-respighi',
      'carl-orff',
      'paul-hindemith',
      'karl-amadeus-hartmann',
      'sergei-prokofiev',
      'dmitri-shostakovich',
    ],
    detail:
      'Casella and Respighi worked in Fascist Italy. Orff, Hindemith, and Hartmann faced different pressures in Nazi Germany. Ross also examines the conditions under which Prokofiev and Shostakovich composed in Stalin’s Soviet Union.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 13 · Ross, The Rest Is Noise, chs. 7 and 9',
  },
  {
    title: 'New York School and David Tudor',
    composerIds: ['john-cage', 'morton-feldman', 'earle-brown', 'christian-wolff', 'david-tudor'],
    detail:
      'Cage, Feldman, Brown, and Wolff shared a circle of performers in New York. Pianist David Tudor realized their scores. Compare Cage’s chance-composed Music of Changes, Feldman’s graph notation, Brown’s December 1952, and Wolff’s ensemble cues.',
    reference:
      'Nyman, Experimental Music, ch. 3 and ill. 15–19 · Taruskin, Music in the Late Twentieth Century, ch. 2',
  },
  {
    title: 'Reading graphic scores',
    composerIds: ['morton-feldman', 'earle-brown', 'sylvano-bussotti', 'cornelius-cardew'],
    detail:
      'Feldman’s Projection 2 specifies registers on a grid. Brown’s December 1952 offers a field of rectangles. Bussotti’s Per tre sul piano and Cardew’s Treatise give performers still other relationships between a mark and a sound.',
    reference:
      'Griffiths, Modern Music and After, exs. 6, 7, 32, and 41 · Nyman, Experimental Music, ill. 41',
  },
  {
    title: 'Darmstadt and postwar serialism',
    composerIds: [
      'olivier-messiaen',
      'pierre-boulez',
      'luigi-nono',
      'karlheinz-stockhausen',
      'milton-babbitt',
    ],
    detail:
      'Messiaen’s Mode de valeurs supplied pitch material for Boulez’s Structures Ia. Nono and Stockhausen developed different serial procedures at Darmstadt. Babbitt’s Three Compositions for Piano documents an independent American path already under way in 1947.',
    reference:
      'Taruskin, Music in the Late Twentieth Century, chs. 1 and 3 · Griffiths, Modern Music and After, exs. 3, 8–10, and 15',
  },
  {
    title: 'A row borrowed from Schoenberg',
    composerIds: ['arnold-schoenberg', 'luigi-nono'],
    detail:
      'Nono’s orchestral variations take their row from Schoenberg’s Ode to Napoleon Buonaparte, Op. 41. The link can be heard in a particular piece as well as traced between movements.',
    reference:
      'Griffiths, Modern Music and After, ex. 3 · Nono, Variazioni canoniche sulla serie dell’op. 41 di Arnold Schönberg',
  },
  {
    title: 'A memorial for Bruno Maderna',
    composerIds: ['pierre-boulez', 'bruno-maderna'],
    detail:
      'Boulez composed Rituel in memory of Maderna. Both composers had worked with serial techniques, but here the direct connection is a dedication.',
    reference: 'Griffiths, Modern Music and After, ex. 51',
  },
  {
    title: 'Improvisation and the Scratch Orchestra',
    composerIds: [
      'cornelius-cardew',
      'michael-parsons',
      'howard-skempton',
      'christopher-hobbs',
      'hugh-shrapnel',
      'michael-chant',
    ],
    detail:
      'Cardew improvised with Keith Rowe in AMM and cofounded the Scratch Orchestra with Michael Parsons and Howard Skempton. Its repertory also included scores by Christopher Hobbs, Hugh Shrapnel, Michael Chant, and David Jackman.',
    reference:
      'Nyman, Experimental Music, ch. 6 and ill. 40–49 · Music & Letters 94 (2013), pp. 717–19',
  },
  {
    title: 'Cardew and Stockhausen',
    composerIds: ['cornelius-cardew', 'karlheinz-stockhausen'],
    detail:
      'Cardew assisted Stockhausen on Carré before developing his own approach to indeterminacy, graphic notation, and collective performance.',
    reference: 'Music & Letters 94 (2013), review of The Legacy of Cornelius Cardew',
  },
  {
    title: 'Fluxus event scores',
    composerIds: ['george-brecht', 'la-monte-young', 'takehisa-kosugi'],
    detail:
      'Brecht performed Young’s Composition 1960 No. 2. Brecht’s Water Yam cards and Kosugi’s Theatre Music also make everyday actions playable from short written instructions.',
    reference: 'Nyman, Experimental Music, ch. 4 and ill. 20–32',
  },
  {
    title: 'Experimental music between New York and Tokyo',
    composerIds: ['toshi-ichiyanagi', 'john-cage', 'takehisa-kosugi'],
    detail:
      'Ichiyanagi and Yoko Ono toured Japan with Cage in 1962. In 1963 Ichiyanagi and Kosugi helped form New Direction in Tokyo with other musicians and artists.',
    reference:
      'MoMA, Music for Electric Metronome · Getty Research Institute, Rajikaru! concert program',
  },
  {
    title: 'Live electronics and the Sonic Arts Union',
    composerIds: ['john-cage', 'david-tudor', 'robert-ashley'],
    detail:
      'At Reunion, Lowell Cross’s chessboard switched live sound by Cross, Tudor, David Behrman, and Gordon Mumma. Behrman and Mumma also performed in the Sonic Arts Union with Robert Ashley and Alvin Lucier.',
    reference: 'Nyman, Experimental Music, ch. 5 and ill. 35–38 · John Cage Trust, Afterglow',
  },
  {
    title: 'Experimental instruments',
    composerIds: ['luigi-russolo', 'john-cage', 'gavin-bryars'],
    detail:
      'Russolo’s noise instruments, Cage’s prepared piano, and Bryars’s piano preparations change the physical source of a sound. Nyman illustrates all three approaches.',
    reference: 'Nyman, Experimental Music, ill. 12–14',
  },
  {
    title: 'Minimalist ensembles and processes',
    composerIds: [
      'la-monte-young',
      'terry-jennings',
      'terry-riley',
      'steve-reich',
      'philip-glass',
      'frederic-rzewski',
    ],
    detail:
      'Young’s Theatre of Eternal Music explored sustained tones. Riley’s In C gives players latitude within repeating patterns. Reich’s ensemble made phasing audible, while the Philip Glass Ensemble played additive patterns. Nyman also includes Jennings’s quartet and Rzewski’s Les Moutons de Panurge.',
    reference:
      'Nyman, Experimental Music, ch. 7 and ill. 50–60 · Taruskin, Music in the Late Twentieth Century, ch. 8 · Ross, The Rest Is Noise, ch. 14',
  },
  {
    title: 'British experimental ensembles',
    composerIds: ['christopher-hobbs', 'hugh-shrapnel', 'john-white', 'gavin-bryars'],
    detail:
      'Hobbs, Shrapnel, and White performed together in the Promenade Theatre Orchestra. Nyman also illustrates the Portsmouth Sinfonia, which grew out of Bryars’s work with students and musicians in Portsmouth.',
    reference:
      'Nyman, Experimental Music, ill. 48–49 and 61–64 · Experimental Music Catalogue, Hobbs works for the Promenade Theatre Orchestra',
  },
  {
    title: 'Ligeti’s musical portraits',
    composerIds: ['gyorgy-ligeti', 'bela-bartok', 'steve-reich', 'terry-riley'],
    detail:
      'The ninth piece of Musica ricercata commemorates Bartók. In the later two-piano triptych Ligeti names Reich, Riley, and Chopin in the title of the central self-portrait. Griffiths illustrates the adjacent movement Bewegung.',
    reference:
      'Griffiths, Modern Music and After, exs. 18 and 52 · Ligeti, Monument · Selbstportrait · Bewegung, composer’s work list',
  },
  {
    title: 'Composing with independent tempos',
    composerIds: ['conlon-nancarrow', 'elliott-carter', 'gyorgy-ligeti'],
    detail:
      'Carter published an example from Nancarrow’s first player-piano study in 1955. Ligeti later acknowledged the studies as an influence on his own piano writing.',
    reference:
      'IRCAM, work surveys for Conlon Nancarrow and György Ligeti · Griffiths, Modern Music and After, exs. 14, 16, and 84',
  },
  {
    title: 'Lessons in Paris',
    composerIds: ['bill-hopkins', 'olivier-messiaen', 'jean-barraque'],
    detail:
      'Hopkins attended Messiaen’s class and studied privately with Barraqué. Pendant extends Hopkins’s interest in serial writing to unaccompanied violin.',
    reference:
      'NMC Recordings, Bill Hopkins biography · Griffiths, Modern Music and After, exs. 13 and 55',
  },
  {
    title: 'Postwar timbre',
    composerIds: ['olivier-messiaen', 'gyorgy-ligeti', 'giacinto-scelsi'],
    detail:
      'Ross places Messiaen and Ligeti together in his account of the 1960s avant-garde. Messiaen’s orchestral birdsong, Ligeti’s slowly shifting masses, and Scelsi’s sustained string sonorities offer three distinct listening comparisons.',
    reference: 'Ross, The Rest Is Noise, ch. 13 · Griffiths, Modern Music and After, exs. 29–31',
  },
  {
    title: 'Quotation and postmodernism',
    composerIds: [
      'george-rochberg',
      'george-crumb',
      'fred-lerdahl',
      'alfred-schnittke',
      'luciano-berio',
      'gustav-mahler',
      'dmitri-shostakovich',
      'bernd-alois-zimmermann',
    ],
    detail:
      'Taruskin discusses Rochberg, Crumb, Lerdahl, and Schnittke in his chapter on postmodernism. Two concrete examples of quotation are Berio’s reworking of Mahler in Sinfonia and Schnittke’s use of Beethoven and Shostakovich in his Third Quartet.',
    reference:
      'Taruskin, Music in the Late Twentieth Century, ch. 9 · Griffiths, Modern Music and After, exs. 37–38 and 59',
  },
  {
    title: 'Instruments, voice, and performance',
    composerIds: ['harry-partch', 'meredith-monk', 'laurie-anderson', 'john-zorn'],
    detail:
      'Taruskin’s closing chapter brings together Partch’s custom-built instruments, Monk’s vocal theatre, Anderson’s multimedia performance, and Zorn’s work across composed and improvised music.',
    reference: 'Taruskin, Music in the Late Twentieth Century, ch. 10',
  },
  {
    title: 'Postwar opera and society',
    composerIds: ['benjamin-britten'],
    detail:
      'Britten’s Peter Grimes places one singer against a community embodied by the chorus. Both historians make Britten a focal point for the social role of postwar opera.',
    reference:
      'Ross, The Rest Is Noise, ch. 12 · Taruskin, Music in the Late Twentieth Century, ch. 5',
  },
  {
    title: 'Varèse and electronic media',
    composerIds: ['edgard-varese', 'pierre-schaeffer', 'karlheinz-stockhausen'],
    detail:
      'Varèse’s career spans the percussion ensemble of Ionisation and the tape composition Poème électronique. Schaeffer’s recorded railway sounds and Stockhausen’s synthesized Studie II provide two different studio comparisons.',
    reference: 'Taruskin, Music in the Late Twentieth Century, ch. 4',
  },
  {
    title: 'Sibelius and symphonic continuity',
    composerIds: ['jean-sibelius'],
    detail:
      'Ross devotes a chapter to Sibelius. The Seventh Symphony gives the timeline a compact example of his approach to sustained symphonic form.',
    reference: 'Ross, The Rest Is Noise, ch. 5',
  },
  {
    title: 'Music for film and the opera house',
    composerIds: ['erich-wolfgang-korngold', 'erik-satie'],
    detail:
      'Korngold carried a Viennese operatic language into film. Satie’s score for René Clair’s Entr’acte offers a different connection between cinema and the stage, as an interlude in a ballet.',
    reference:
      'Taruskin, Music in the Early Twentieth Century, ch. 9 · Nyman, Experimental Music, ill. 10',
  },
  {
    title: 'A concerto in an improvisation rite',
    composerIds: ['hugh-shrapnel', 'pyotr-tchaikovsky'],
    detail:
      'Shrapnel’s Houdini Rite incorporates Tchaikovsky’s First Piano Concerto. Nyman identifies pianist John Tilbury as the performer in the illustration.',
    reference: 'Nyman, Experimental Music, ill. 48 · British Music Collection, Houdini Rite',
  },
  {
    title: 'From partials to harmony',
    composerIds: [
      'horatiu-radulescu',
      'gerard-grisey',
      'claude-vivier',
      'kaija-saariaho',
      'georg-friedrich-haas',
    ],
    detail:
      'Compare the changing overtones of Rădulescu’s solo viola with the seven-player Périodes, Vivier’s soprano and orchestra in Lonely Child, Saariaho’s violin concerto, and Haas’s First Quartet. Each brings acoustic color into the organization of pitch.',
    reference: 'Griffiths, Modern Music and After, exs. 77–79, 85, and 94',
  },
  {
    title: 'Changing the sound of the string',
    composerIds: ['giacinto-scelsi', 'helmut-lachenmann', 'salvatore-sciarrino'],
    detail:
      'Scelsi’s Fourth Quartet, Lachenmann’s Pression, and Sciarrino’s Sei capricci let the listener compare sustained pitch, bow friction, and harmonics across three different kinds of string writing.',
    reference: 'Griffiths, Modern Music and After, exs. 31, 45, and 66',
  },
  {
    title: 'New Complexity in performance',
    composerIds: ['brian-ferneyhough', 'michael-finnissy'],
    detail:
      'Ferneyhough’s Unity Capsule makes a flutist coordinate several layers of action, while Finnissy’s English Country-Tunes brings extremes of density, register, and rhythm to the piano.',
    reference: 'Griffiths, Modern Music and After, exs. 67–69',
  },
  {
    title: 'Opera on the late-century stage',
    composerIds: ['peter-maxwell-davies', 'john-adams', 'heinz-holliger', 'salvatore-sciarrino'],
    detail:
      'Davies takes a Tudor musician as his subject in Taverner, Adams stages a diplomatic visit in Nixon in China, Holliger reworks Robert Walser in Schneewittchen, and Sciarrino builds an intimate tragedy in Luci mie traditrici.',
    reference: 'Griffiths, Modern Music and After, exs. 36, 83, 90, and 91',
  },
  {
    title: 'Cage’s Concert in Japan',
    composerIds: ['john-cage', 'toshi-ichiyanagi', 'toru-takemitsu'],
    detail:
      'Ichiyanagi gave the Japanese premiere of Cage’s Concert for Piano and Orchestra in 1961. Takemitsu heard that performance before meeting Cage in person the following year.',
    reference: 'Peter Burt, The Music of Tōru Takemitsu, discussion of Cage’s influence',
  },
  {
    title: 'Musica Elettronica Viva',
    composerIds: ['frederic-rzewski', 'alvin-curran', 'richard-teitelbaum', 'luigi-nono'],
    detail:
      'Rzewski, Curran, and Teitelbaum cofounded Musica Elettronica Viva in Rome in 1966. Teitelbaum had studied with Nono. The ensemble brought collective improvisation into live electronic performance.',
    reference: 'Richard Teitelbaum, biography · Nyman, Experimental Music, ill. 60 (Rzewski)',
  },
];
