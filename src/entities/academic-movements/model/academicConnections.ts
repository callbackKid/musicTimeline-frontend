type AcademicConnection = {
  title: string;
  composerIds: string[];
  detail: string;
  reference: string;
};

export const academicConnections: readonly AcademicConnection[] = [
  {
    title: 'What holds a long work together?',
    composerIds: ['ludwig-van-beethoven', 'franz-liszt', 'cesar-franck'],
    detail:
      'Beethoven links seven movements without a break in Op. 131. Listen for changes of character within a single orchestral span in Liszt’s Les Préludes, then for the return of earlier themes in the finale of Franck’s Violin Sonata.',
    reference: 'Beethoven, Op. 131 · Liszt, S. 97 · Franck, Violin Sonata in A major',
  },
  {
    title: 'Dance rhythms in Czech chamber music',
    composerIds: ['bedrich-smetana', 'antonin-dvorak'],
    detail:
      'Smetana recalls his youth with a polka in the second movement of From My Life. Compare its two-beat pulse with the shifting accents of the furiant in Dvořák’s Second Piano Quintet.',
    reference: 'Smetana, String Quartet No. 1, II · Dvořák, Op. 81, III',
  },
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
      'louis-durey',
      'arthur-honegger',
      'darius-milhaud',
      'germaine-tailleferre',
      'francis-poulenc',
      'georges-auric',
      'virgil-thomson',
    ],
    detail:
      'Taruskin discusses Satie’s example as an associate and aesthetic catalyst for Les Six (Auric, Durey, Honegger, Milhaud, Poulenc, and Tailleferre) and for Virgil Thomson, who brought a related economy of means to Four Saints in Three Acts.',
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
    title: 'Varèse and electronic media',
    composerIds: ['edgard-varese', 'pierre-schaeffer', 'karlheinz-stockhausen'],
    detail:
      'Varèse’s career spans the percussion ensemble of Ionisation and the tape composition Poème électronique. Schaeffer’s recorded railway sounds and Stockhausen’s synthesized Studie II provide two different studio comparisons.',
    reference: 'Taruskin, Music in the Late Twentieth Century, ch. 4',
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
  {
    title: 'The quartet from both sides of the music stand',
    composerIds: ['eugene-ysaye', 'claude-debussy', 'maurice-ravel', 'gabriel-faure'],
    detail:
      'Ysaÿe led the first performance of Debussy’s quartet in 1893. Ravel dedicated his own quartet to his teacher Fauré. Listen for the return of the opening theme in both quartets, then for the very different return of borrowed music in Ysaÿe’s Second Solo Sonata.',
    reference:
      'Chamber Music Society of Lincoln Center, Debussy, String Quartet · Ravel and Ysaÿe, score dedications',
  },
  {
    title: 'A piano recital across three generations',
    composerIds: ['alban-berg', 'arnold-schoenberg', 'ernst-krenek'],
    detail:
      'Glenn Gould paired Berg’s single-movement Sonata with Schoenberg’s Op. 11 and Krenek’s Third Sonata. Heard together, the pieces trace a path from chromatic tonality through free atonality to twelve-tone writing.',
    reference: 'Glenn Gould, Columbia recording of Berg, Schoenberg and Krenek, 1959',
  },
  {
    title: 'Two violin concertos built from rows',
    composerIds: ['alban-berg', 'arnold-schoenberg'],
    detail:
      'Berg’s 1935 concerto lets a Bach chorale emerge from the end of its row. In his teacher Schoenberg’s Op. 36, completed the following year, listen for how the soloist carries the row across changes of register and articulation.',
    reference: 'Berg, Violin Concerto · Schoenberg, Violin Concerto, Op. 36',
  },
  {
    title: 'Three Viennese string ensembles',
    composerIds: ['arnold-schoenberg', 'anton-webern', 'alban-berg'],
    detail:
      'Compare the sustained lines in Verklärte Nacht with the short, sharply differentiated gestures of Webern’s Five Movements. Berg’s Lyric Suite brings both extremes into a single quartet, with six movements that diverge in tempo.',
    reference: 'Schoenberg, Op. 4 · Webern, Op. 5 · Berg, Lyric Suite',
  },
  {
    title: 'Who leads a piano concerto?',
    composerIds: ['sergei-rachmaninoff', 'sergei-prokofiev', 'alexander-mosolov'],
    detail:
      'In Rachmaninoff’s Second Concerto the pianist accompanies the orchestra’s first melody. Compare that distribution of roles with the exposed solo writing of Prokofiev’s Second and the percussive exchanges in Mosolov’s First.',
    reference: 'Piano concertos by Rachmaninoff, Op. 18, Prokofiev, Op. 16, and Mosolov, Op. 14',
  },
  {
    title: 'Two Moscow sonatas in 1924',
    composerIds: ['sergei-protopopov', 'alexander-mosolov'],
    detail:
      'Both composers wrote a Second Piano Sonata in 1924. Compare the layers of activity in Protopopov’s single span with the contrasts between the three movements of Mosolov’s From Old Notebooks.',
    reference: 'Protopopov, Op. 5 · Mosolov, Op. 4',
  },
  {
    title: 'Two violinists and two concertos',
    composerIds: ['sergei-prokofiev', 'igor-stravinsky'],
    detail:
      'Robert Soetens and Samuel Dushkin gave the Paris premiere of Prokofiev’s Sonata for Two Violins. Dushkin had worked with Stravinsky on his Violin Concerto. Prokofiev later wrote his Second Violin Concerto for Soetens.',
    reference: 'Prokofiev, Op. 56, Paris performance history · Stravinsky, Violin Concerto in D',
  },
  {
    title: 'Repetition in two wartime scores',
    composerIds: ['sergei-prokofiev', 'dmitri-shostakovich'],
    detail:
      'Prokofiev’s Seventh Piano Sonata ends with an insistent seven-beat pattern. In Shostakovich’s Eighth Symphony the third movement’s continuous motion leads into a slow passacaglia. Compare how repetition changes the scale of the drama.',
    reference: 'Prokofiev, Op. 83, finale · Shostakovich, Op. 65, movements III–IV',
  },
  {
    title: 'Chamber music at the Moscow Conservatory',
    composerIds: [
      'boris-tchaikovsky',
      'dmitri-shostakovich',
      'nikolai-myaskovsky',
      'vissarion-shebalin',
    ],
    detail:
      'Boris Tchaikovsky studied composition with Myaskovsky, Shebalin and Shostakovich. His 1953 Piano Trio and Shostakovich’s Second Trio offer a way to compare how a teacher and pupil distribute a melody among the same three instruments.',
    reference: 'Boris Tchaikovsky Society, biography · Piano Trios of 1944 and 1953',
  },
  {
    title: 'Rostropovich and the concerto opening',
    composerIds: ['dmitri-shostakovich', 'witold-lutoslawski'],
    detail:
      'Both composers wrote cello concertos for Mstislav Rostropovich. Shostakovich gives the soloist a compact motto in his First Concerto. Lutosławski lets the cello repeat one pitch alone until the brass intrudes.',
    reference: 'Shostakovich, Op. 107 · Witold Lutosławski Society, Cello Concerto',
  },
  {
    title: 'Two Soviet piano quintets',
    composerIds: ['dmitri-shostakovich', 'alfred-schnittke'],
    detail:
      'Both quintets unfold in five movements for piano and string quartet. Shostakovich opens with a prelude and fugue. Schnittke’s memorial to his mother begins with the piano alone and later turns to a disquieting waltz.',
    reference: 'Shostakovich, Piano Quintet, Op. 57 · Schnittke, Piano Quintet, 1972–76',
  },
  {
    title: 'The player inside a flexible form',
    composerIds: ['john-cage', 'witold-lutoslawski', 'pierre-boulez'],
    detail:
      'Hearing Cage’s Concert for Piano and Orchestra prompted Lutosławski to explore passages in which players need not synchronize each beat. Boulez’s second book of Structures gives the pianists a different freedom over the sequence of events.',
    reference: 'Witold Lutosławski Society, Venetian Games · Boulez, Structures, Book II',
  },
  {
    title: 'Three conductors in Cologne',
    composerIds: ['karlheinz-stockhausen', 'pierre-boulez', 'bruno-maderna'],
    detail:
      'Stockhausen, Boulez and Maderna conducted the premiere of Gruppen in 1958. Dividing the players among three orchestras let Stockhausen superimpose different tempos and move sounds across the concert space.',
    reference: 'IRCAM, Gruppen, premiere record',
  },
  {
    title: 'A pupil of Messiaen in Paris',
    composerIds: ['qigang-chen', 'olivier-messiaen'],
    detail:
      'Chen studied privately with Messiaen after the latter left the Paris Conservatoire. Compare how Er Huang transforms a Beijing opera melody through orchestration with the changes of organ registration in Messiaen’s Messe de la Pentecôte.',
    reference: 'Qigang Chen, biography and Er Huang · IRCAM, Messe de la Pentecôte',
  },
  {
    title: 'An American apprenticeship in tuning',
    composerIds: ['ben-johnston', 'harry-partch'],
    detail:
      'Johnston worked with Partch in 1950–51. Partch built instruments for just intonation. Johnston brought related tuning problems to a conventional string quartet, giving its players a detailed notation for pitch ratios.',
    reference:
      'Robert Hasegawa, L’intonation juste · New World Records, Johnston, String Quartets 6, 7 & 8',
  },
  {
    title: 'One instrument, three ways of playing',
    composerIds: ['fernando-grillo', 'giacinto-scelsi', 'alexander-verster'],
    detail:
      'Grillo collaborated with Scelsi in the early 1970s. Compare the small changes within a sustained sound in Scelsi’s bass writing with Grillo’s dance movements and the changing characters of Verster’s Six Vignettes.',
    reference: 'The Strad, Fernando Grillo obituary · Grillo, Suite No. 1 · Verster, Six Vignettes',
  },
  {
    title: 'The viola as a solo voice',
    composerIds: ['bela-bartok', 'morton-feldman'],
    detail:
      'Bartók’s unfinished concerto projects the viola against an orchestra. Feldman’s third piece for Karen Phillips sets it beside a piano. Listen to the space left around each attack and how long the viola can stay audible as the sound decays.',
    reference: 'Boosey & Hawkes, Bartók, Viola Concerto · Feldman, The Viola in My Life III',
  },
  {
    title: 'Quartet time on different scales',
    composerIds: ['bela-bartok', 'brian-ferneyhough'],
    detail:
      'Bartók’s Fifth Quartet builds a symmetrical five-movement design around a scherzo in uneven meters. Compare that large-scale symmetry with the interaction of independent rhythmic parts in Ferneyhough’s Sixth Quartet.',
    reference: 'Bartók, String Quartet No. 5 · IRCAM, Sixth String Quartet',
  },
  {
    title: 'The harp against an orchestra',
    composerIds: ['alberto-ginastera', 'einojuhani-rautavaara'],
    detail:
      'Ginastera gives the harp a prominent rhythmic role and a substantial solo cadenza. In Rautavaara’s concerto, listen for how the orchestra extends the resonance of a plucked note after the harp itself has faded.',
    reference: 'IRCAM, Ginastera, Concerto pour harpe · Fennica Gehrman, Rautavaara, Harp Concerto',
  },
  {
    title: 'From Helsinki to Tanglewood',
    composerIds: ['einojuhani-rautavaara', 'jean-sibelius', 'aaron-copland'],
    detail:
      'Sibelius recommended Rautavaara for a Koussevitzky Foundation scholarship. In the United States the younger composer studied with Copland at Tanglewood, decades before writing his Third Piano Concerto.',
    reference: 'United States Marine Band, Winter Chamber Series, Rautavaara program note',
  },
  {
    title: 'A new continuo for the cello',
    composerIds: ['osvaldo-golijov', 'george-crumb'],
    detail:
      'Golijov studied with Crumb at the University of Pennsylvania. In Azul, listen for the hyper-accordion and two percussionists around the cello. Their changing combinations invite comparison with Crumb’s ear for unusual instrumental pairings.',
    reference: 'College of the Holy Cross, Golijov biography · Los Angeles Philharmonic, Azul',
  },
  {
    title: 'From Carter’s Piano Sonata to the dance stage',
    composerIds: ['carl-vine', 'elliott-carter'],
    detail:
      'Carter’s Piano Sonata provided a model for the two-movement design of Vine’s First Sonata. Vine wrote it for the Sydney Dance Company, giving the changing accents a second life as cues for dancers.',
    reference: 'Wise Music Classical, Carl Vine, Piano Sonata · Sydney Dance Company commission',
  },
  {
    title: 'Color at the piano',
    composerIds: ['kaija-saariaho', 'toru-takemitsu', 'takashi-yoshimatsu'],
    detail:
      'Compare the decay of a piano chord in Saariaho’s Prelude with the exchange of colors between piano and orchestra in Yoshimatsu’s Memo Flora. Takemitsu’s attention to the space between attacks offers another way to hear both scores.',
    reference: 'Saariaho, Prelude · Zen-On, Memo Flora · Takemitsu, Confronting Silence',
  },
  {
    title: 'An elegy for Britten',
    composerIds: ['arvo-part', 'benjamin-britten'],
    detail:
      'Pärt had only recently discovered Britten’s music when he learned of his death. In Cantus in Memory of Benjamin Britten, string groups descend through the same scale at different speeds while a bell marks the passing of time.',
    reference: 'Arvo Pärt Centre, Eternity in a Glimpse. Cantus 45',
  },
  {
    title: 'From a shared pulse to a harmonic cycle',
    composerIds: ['terry-riley', 'steve-reich', 'john-adams'],
    detail:
      'Reich played in the first performance of Riley’s In C. A shared pulse holds its independent repetitions together. In Music for 18 Musicians, Reich organizes the ensemble around eleven chords. Adams distributes interlocking patterns between two pianos in Hallelujah Junction.',
    reference: 'Alex Ross, Steve Reich · Reich, Music for 18 Musicians · Adams, Earbox',
  },
  {
    title: 'Twenty-four studies in repetition',
    composerIds: ['jeroen-van-veen', 'philip-glass', 'steve-reich', 'simeon-ten-holt'],
    detail:
      'Van Veen names Glass’s layered textures, Reich’s rhythms and ten Holt’s sound among the sources for his Minimal Preludes. Compare how the pulse survives a change of meter in the preludes with the repeated figures in Glass’s Metamorphosis.',
    reference: 'Brilliant Classics, Jeroen van Veen, 24 Minimal Preludes, recording notes',
  },
  {
    title: 'Writing together at the piano and cello',
    composerIds: ['hania-rani', 'dobrawa-czocher', 'max-richter'],
    detail:
      'Rani and Czocher share the composing and arranging credits for Malasana. Compare the way piano and cello trade foreground and accompaniment with Richter’s layering of strings and keyboard in his Tiny Desk performance of On the Nature of Daylight.',
    reference:
      'Deutsche Grammophon, Inner Symphonies credits · NPR Music, Max Richter at the Tiny Desk',
  },
  {
    title: 'Composition lessons in Santiago and Italy',
    composerIds: [
      'pablo-aranda',
      'juan-lemann',
      'cirilo-vila',
      'juan-amenabar',
      'andres-alcalde',
      'franco-donatoni',
    ],
    detail:
      'Aranda names Lémann, Vila, Amenábar and Alcalde among his Chilean teachers, and Donatoni among his European teachers. His piano quartet Di offers a point of entry into this network through its exchanges of repeated figures and sliding pitches.',
    reference: 'Pablo Aranda, composer biography · Revista Musical Chilena, review of ANC 6003-2',
  },
  {
    title: 'A score written in two stages',
    composerIds: ['cirilo-vila', 'andres-alcalde', 'leni-alexander'],
    detail:
      'Alcalde proposed a piano part and his former teacher Vila added percussion to create Will. The same Chilean anthology pairs flute with piano in Alexander’s Paisajes-memoria. Compare which player sets the pace in each duo.',
    reference:
      'Revista Musical Chilena, Vila catalog O-48 and review of Música chilena del siglo XX, vol. II',
  },
  {
    title: 'Solos on a Chilean anthology',
    composerIds: [
      'ida-vivado',
      'juan-lemann',
      'gabriel-matthey',
      'juan-amenabar',
      'leni-alexander',
    ],
    detail:
      'Alongside Alexander’s flute and piano duo, the anthology isolates four instruments. Listen for the different ways Vivado’s piano, Lémann’s cello, Matthey’s clarinet and Amenábar’s violin can suggest several voices with one player.',
    reference: 'Asociación Nacional de Compositores de Chile, ANC 6003-2, tracks 1, 3, 4, 8 and 10',
  },
  {
    title: 'Rhythm in Chilean chamber music',
    composerIds: ['luis-advis', 'eduardo-caceres', 'pablo-aranda', 'leni-alexander'],
    detail:
      'On the anthology that includes Alexander’s Paisajes-memoria, Advis gives a waltz to four flutes and horn. Cáceres sets contrasting rhythms against one another in Entrelunas, while Aranda uses repeating figures to hold Di together.',
    reference: 'Revista Musical Chilena, review of Música chilena del siglo XX, vol. II',
  },
  {
    title: 'Old forms in new ensembles',
    composerIds: ['miguel-letelier', 'hernan-ramirez', 'igor-stravinsky'],
    detail:
      'A Chilean review hears echoes of Stravinsky’s neoclassicism in Ramírez’s brass pieces. Compare their counterpoint with the exchanges in Dumbarton Oaks and with the opening of Letelier’s Sonata for Harpsichord on the same anthology as Ramírez.',
    reference: 'Revista Musical Chilena, review of ANC 6003-2 · Stravinsky, Dumbarton Oaks',
  },
];
