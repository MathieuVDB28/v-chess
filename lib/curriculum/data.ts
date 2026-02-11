import {
  AssessmentPuzzle,
  CurriculumResource,
  CurriculumWeek,
  EloBracket,
} from '@/types/curriculum';

// ============ Assessment Puzzles ============
// These are curated puzzles for skill assessment
// Mix of tactics, endgame, and strategy

export const ASSESSMENT_PUZZLES: AssessmentPuzzle[] = [
  // === TACTICS - EASY ===
  {
    id: 'tac-1',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
    solution: ['h5f7'],
    category: 'tactics',
    theme: 'mateIn1',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    explanation: 'Scholar\'s Mate - Queen takes f7 is checkmate.',
  },
  {
    id: 'tac-2',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3',
    solution: ['f3g5'],
    category: 'tactics',
    theme: 'fork',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    hint: 'Look for a knight fork threatening f7.',
  },
  {
    id: 'tac-3',
    fen: 'r2qkb1r/ppp2ppp/2n1bn2/3pp3/4P3/1B3N2/PPPP1PPP/RNBQ1RK1 w kq - 0 6',
    solution: ['e4d5'],
    category: 'tactics',
    theme: 'discoveredAttack',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    explanation: 'exd5 attacks the knight and discovers an attack on the queen.',
  },

  // === TACTICS - MEDIUM ===
  {
    id: 'tac-4',
    fen: 'r1b1kb1r/pppp1ppp/5n2/4p1q1/2B1n3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 6',
    solution: ['c3e4', 'f6e4', 'd1g4'],
    category: 'tactics',
    theme: 'pin',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
    explanation: 'Take the knight, and after recapture, Qxg4 wins the queen.',
  },
  {
    id: 'tac-5',
    fen: 'r3k2r/ppp2ppp/2n1bn2/2bpp1B1/4P1Pq/2NP1N2/PPP2P1P/R2QKB1R b KQkq - 0 8',
    solution: ['h4f2', 'e1d2', 'f6g4'],
    category: 'tactics',
    theme: 'fork',
    difficulty: 'medium',
    points: 2,
    orientation: 'black',
    hint: 'Force the king to move, then find the knight fork.',
  },
  {
    id: 'tac-6',
    fen: '2kr3r/ppp1qppp/2n1b3/3pP3/3P4/2PB1N2/P3QPPP/R4RK1 w - - 0 14',
    solution: ['e2b5'],
    category: 'tactics',
    theme: 'skewer',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
    explanation: 'Qb5 skewers the king and queen.',
  },

  // === TACTICS - HARD ===
  {
    id: 'tac-7',
    fen: 'r1b2rk1/2q1bppp/p2p1n2/np2p3/3PP3/2P2N1P/PPBN1PP1/R1BQR1K1 w - - 0 12',
    solution: ['d4e5', 'd6e5', 'd2a5'],
    category: 'tactics',
    theme: 'discoveredAttack',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    explanation: 'dxe5 opens the d-file. After dxe5, Bxa5 wins the knight.',
  },
  {
    id: 'tac-8',
    fen: 'r2qr1k1/1b1nbppp/pp1p1n2/2p1p3/2P1P3/2NPBN2/PP2BPPP/R2Q1RK1 w - - 0 11',
    solution: ['f3g5', 'h7h6', 'g5f7'],
    category: 'tactics',
    theme: 'doubleCheck',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
  },
  {
    id: 'tac-9',
    fen: '6k1/5ppp/p7/1p1Rp3/4r3/1P6/P4PPP/6K1 w - - 0 30',
    solution: ['d5d8', 'g8h7', 'd8a8'],
    category: 'tactics',
    theme: 'backRankMate',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
  },
  {
    id: 'tac-10',
    fen: 'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQR1K1 w - - 0 7',
    solution: ['c4f7', 'f8f7', 'f3g5'],
    category: 'tactics',
    theme: 'fork',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    explanation: 'Bxf7+ forces Rxf7, then Ng5 forks the queen and rook.',
  },

  // === ENDGAME - EASY ===
  {
    id: 'end-1',
    fen: '8/8/8/3k4/8/8/5K2/4Q3 w - - 0 1',
    solution: ['e1e5', 'd5d4', 'f2e2'],
    category: 'endgame',
    theme: 'queenEndgame',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    hint: 'Use the queen to restrict the king, then bring your king closer.',
  },
  {
    id: 'end-2',
    fen: '8/8/8/8/4k3/8/4PK2/8 w - - 0 1',
    solution: ['f2f3'],
    category: 'endgame',
    theme: 'pawnEndgame',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    explanation: 'Kf3 gains the opposition. The king must protect the pawn\'s path.',
  },
  {
    id: 'end-3',
    fen: '8/8/4k3/8/4K3/4P3/8/8 w - - 0 1',
    solution: ['e4d4'],
    category: 'endgame',
    theme: 'opposition',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    hint: 'Outflank the black king.',
  },

  // === ENDGAME - MEDIUM ===
  {
    id: 'end-4',
    fen: '8/5pk1/R7/8/8/8/6K1/1r6 w - - 0 1',
    solution: ['a6a7', 'g7g6', 'g2f3'],
    category: 'endgame',
    theme: 'rookEndgame',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
    explanation: 'Push the rook to the 7th rank to restrict the king.',
  },
  {
    id: 'end-5',
    fen: '8/8/8/3k4/8/1K6/8/6B1 w - - 0 1',
    solution: ['g1f2', 'd5e4', 'b3c4'],
    category: 'endgame',
    theme: 'minorPieceEndgame',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
    hint: 'Cut off the king with your bishop while advancing your king.',
  },

  // === ENDGAME - HARD ===
  {
    id: 'end-6',
    fen: '8/8/8/8/2pk4/8/1K6/8 w - - 0 1',
    solution: ['b2c1'],
    category: 'endgame',
    theme: 'zugzwang',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    explanation: 'Kc1 puts Black in zugzwang - they must move the king and lose the pawn.',
  },
  {
    id: 'end-7',
    fen: '5k2/8/5PK1/8/8/8/8/8 w - - 0 1',
    solution: ['g6g7', 'f8e7', 'g7h7'],
    category: 'endgame',
    theme: 'pawnEndgame',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    hint: 'Use the shouldering technique.',
  },

  // === STRATEGY - EASY ===
  {
    id: 'str-1',
    fen: 'r1bqkbnr/pppppppp/2n5/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
    solution: ['d2d4'],
    category: 'strategy',
    theme: 'centralControl',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    explanation: 'd4 controls the center and opens lines for development.',
  },
  {
    id: 'str-2',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 3',
    solution: ['e1g1'],
    category: 'strategy',
    theme: 'development',
    difficulty: 'easy',
    points: 1,
    orientation: 'white',
    hint: 'Castle to safety.',
  },

  // === STRATEGY - MEDIUM ===
  {
    id: 'str-3',
    fen: 'r2qkb1r/ppp2ppp/2n2n2/3pp3/2B1P1b1/3P1N2/PPP2PPP/RNBQ1RK1 w kq - 0 6',
    solution: ['c1g5'],
    category: 'strategy',
    theme: 'pieceActivity',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
    explanation: 'Bg5 develops the bishop with a pin on the knight.',
  },
  {
    id: 'str-4',
    fen: 'r1bq1rk1/ppp2ppp/2n1pn2/3p4/1bPP4/2N1PN2/PP3PPP/R1BQKB1R w KQ - 0 7',
    solution: ['f1d3'],
    category: 'strategy',
    theme: 'development',
    difficulty: 'medium',
    points: 2,
    orientation: 'white',
  },

  // === STRATEGY - HARD ===
  {
    id: 'str-5',
    fen: 'r1bq1rk1/pp2bppp/2n1pn2/2pp4/3P4/2PBPN2/PP1N1PPP/R1BQ1RK1 w - - 0 9',
    solution: ['e3e4'],
    category: 'strategy',
    theme: 'pawnStructure',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    explanation: 'e4 challenges the center and prepares to open lines.',
  },
  {
    id: 'str-6',
    fen: 'r2qr1k1/1b2bppp/ppn1pn2/2pp4/3P1B2/2PBPN2/PP1N1PPP/R2Q1RK1 w - - 0 12',
    solution: ['d4c5'],
    category: 'strategy',
    theme: 'weakSquares',
    difficulty: 'hard',
    points: 3,
    orientation: 'white',
    hint: 'Create an outpost for your knight on d6.',
  },
];

// ============ Curated YouTube Videos ============

export const YOUTUBE_VIDEOS: Record<EloBracket, CurriculumResource[]> = {
  beginner: [
    {
      id: 'yt-beg-1',
      name: 'How to Play Chess: The Complete Guide',
      url: 'https://www.youtube.com/watch?v=OCSbzArwB10',
      type: 'youtube',
      duration: '26 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-beg-2',
      name: 'Chess Fundamentals: Opening Principles',
      url: 'https://www.youtube.com/watch?v=Ao9iOeK_jvU',
      type: 'youtube',
      duration: '20 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-beg-3',
      name: 'Chess Basics: Checkmate Patterns',
      url: 'https://www.youtube.com/watch?v=Qd_YU3kT5yE',
      type: 'youtube',
      duration: '18 min',
      creator: 'ChessNetwork',
    },
    {
      id: 'yt-beg-4',
      name: '10 Opening Traps Every Beginner Should Know',
      url: 'https://www.youtube.com/watch?v=6uWgVU9kFnI',
      type: 'youtube',
      duration: '15 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-beg-5',
      name: 'How to Stop Blundering in Chess',
      url: 'https://www.youtube.com/watch?v=8ILqSw4-6Rs',
      type: 'youtube',
      duration: '22 min',
      creator: 'GothamChess',
    },
  ],
  '1000-1200': [
    {
      id: 'yt-1000-1',
      name: 'Naroditsky Speedrun: Building Good Habits (Rating 1000)',
      url: 'https://www.youtube.com/watch?v=Ytkf3qZTj74',
      type: 'youtube',
      duration: '45 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1000-2',
      name: 'The London System: Complete Opening Guide',
      url: 'https://www.youtube.com/watch?v=tFs4_BX-ZlI',
      type: 'youtube',
      duration: '30 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-1000-3',
      name: 'Basic Tactics You Must Know',
      url: 'https://www.youtube.com/watch?v=pLPDdvjSL2k',
      type: 'youtube',
      duration: '25 min',
      creator: 'ChessNetwork',
    },
    {
      id: 'yt-1000-4',
      name: 'King and Pawn Endgames Explained',
      url: 'https://www.youtube.com/watch?v=5iJ9P4V8Yjo',
      type: 'youtube',
      duration: '28 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-1000-5',
      name: 'How to Analyze Your Chess Games',
      url: 'https://www.youtube.com/watch?v=wLG0cX_sTCg',
      type: 'youtube',
      duration: '20 min',
      creator: 'GothamChess',
    },
  ],
  '1200-1400': [
    {
      id: 'yt-1200-1',
      name: 'Naroditsky Speedrun: 1200-1400 Level Games',
      url: 'https://www.youtube.com/watch?v=axRvksIZpGc',
      type: 'youtube',
      duration: '50 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1200-2',
      name: 'The Caro-Kann Defense: Complete Repertoire',
      url: 'https://www.youtube.com/watch?v=rmbU97iftC8',
      type: 'youtube',
      duration: '35 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-1200-3',
      name: 'Rook Endgames: Essential Knowledge',
      url: 'https://www.youtube.com/watch?v=oKe4SqLdLPA',
      type: 'youtube',
      duration: '40 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-1200-4',
      name: 'Piece Activity and Coordination',
      url: 'https://www.youtube.com/watch?v=OYL5wEpYCvU',
      type: 'youtube',
      duration: '30 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1200-5',
      name: 'Common Middlegame Mistakes',
      url: 'https://www.youtube.com/watch?v=f2M_LdHbF-8',
      type: 'youtube',
      duration: '25 min',
      creator: 'GothamChess',
    },
  ],
  '1400-1600': [
    {
      id: 'yt-1400-1',
      name: 'Naroditsky Speedrun: Positional Understanding',
      url: 'https://www.youtube.com/watch?v=k1SCXrJB7-E',
      type: 'youtube',
      duration: '55 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1400-2',
      name: 'The Italian Game: Deep Dive',
      url: 'https://www.youtube.com/watch?v=iqgSrq-x8vM',
      type: 'youtube',
      duration: '45 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-1400-3',
      name: 'Pawn Structure Masterclass',
      url: 'https://www.youtube.com/watch?v=KhpJpo7cYcE',
      type: 'youtube',
      duration: '50 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-1400-4',
      name: 'Calculation and Visualization Training',
      url: 'https://www.youtube.com/watch?v=B1TjYM5w_P8',
      type: 'youtube',
      duration: '35 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1400-5',
      name: 'Bishop vs Knight: When Each is Better',
      url: 'https://www.youtube.com/watch?v=jCSGZ9ZJqUE',
      type: 'youtube',
      duration: '30 min',
      creator: 'ChessNetwork',
    },
  ],
  '1600-1800': [
    {
      id: 'yt-1600-1',
      name: 'Naroditsky Speedrun: Breaking 1800',
      url: 'https://www.youtube.com/watch?v=q4aZ6P7mZqI',
      type: 'youtube',
      duration: '60 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1600-2',
      name: 'The Sicilian Defense: Najdorf Introduction',
      url: 'https://www.youtube.com/watch?v=pLGDQN7wWvc',
      type: 'youtube',
      duration: '50 min',
      creator: 'GothamChess',
    },
    {
      id: 'yt-1600-3',
      name: 'Complex Endgames: Rook + Pawns',
      url: 'https://www.youtube.com/watch?v=l7g4WaJdcYE',
      type: 'youtube',
      duration: '45 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-1600-4',
      name: 'Prophylaxis and Defensive Thinking',
      url: 'https://www.youtube.com/watch?v=yK9O-gH8d3E',
      type: 'youtube',
      duration: '40 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-1600-5',
      name: 'Attacking the Castled King',
      url: 'https://www.youtube.com/watch?v=TRvN9h4Br_M',
      type: 'youtube',
      duration: '35 min',
      creator: 'GothamChess',
    },
  ],
  advanced: [
    {
      id: 'yt-adv-1',
      name: 'Naroditsky Speedrun: Advanced Concepts',
      url: 'https://www.youtube.com/watch?v=_s6-Fb3MGLE',
      type: 'youtube',
      duration: '70 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-adv-2',
      name: 'Deep Opening Preparation Methods',
      url: 'https://www.youtube.com/watch?v=TY5B2MRqmKE',
      type: 'youtube',
      duration: '55 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-adv-3',
      name: 'Theoretical Endgames You Must Know',
      url: 'https://www.youtube.com/watch?v=bMpxT8n3gMU',
      type: 'youtube',
      duration: '60 min',
      creator: 'Saint Louis Chess Club',
    },
    {
      id: 'yt-adv-4',
      name: 'Dynamic vs Static Play',
      url: 'https://www.youtube.com/watch?v=_y5H2H6qHYU',
      type: 'youtube',
      duration: '45 min',
      creator: 'Daniel Naroditsky',
    },
    {
      id: 'yt-adv-5',
      name: 'Tournament Preparation Strategies',
      url: 'https://www.youtube.com/watch?v=Yt9cj3GZQOU',
      type: 'youtube',
      duration: '40 min',
      creator: 'GothamChess',
    },
  ],
};

// ============ Lichess & Chess.com Resources ============

export const PUZZLE_RESOURCES: Record<string, CurriculumResource> = {
  lichessTactics: {
    id: 'lichess-tactics',
    name: 'Lichess Puzzle Training',
    url: 'https://lichess.org/training',
    type: 'lichess',
    duration: '15-30 min',
  },
  lichessTacticsThemes: {
    id: 'lichess-tactics-themes',
    name: 'Lichess Themed Puzzles',
    url: 'https://lichess.org/training/themes',
    type: 'lichess',
    duration: '20 min',
  },
  lichessStudy: {
    id: 'lichess-study',
    name: 'Lichess Study',
    url: 'https://lichess.org/study',
    type: 'study',
  },
  chesscomPuzzles: {
    id: 'chesscom-puzzles',
    name: 'Chess.com Puzzles',
    url: 'https://www.chess.com/puzzles',
    type: 'chesscom',
    duration: '15-30 min',
  },
  chesscomLessons: {
    id: 'chesscom-lessons',
    name: 'Chess.com Lessons',
    url: 'https://www.chess.com/lessons',
    type: 'chesscom',
  },
};

// ============ Curriculum Templates by ELO Bracket ============

export function getCurriculumTemplate(bracket: EloBracket): CurriculumWeek[] {
  const templates: Record<EloBracket, CurriculumWeek[]> = {
    beginner: getBeginnerCurriculum(),
    '1000-1200': get1000To1200Curriculum(),
    '1200-1400': get1200To1400Curriculum(),
    '1400-1600': get1400To1600Curriculum(),
    '1600-1800': get1600To1800Curriculum(),
    advanced: getAdvancedCurriculum(),
  };

  return templates[bracket];
}

function getBeginnerCurriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Les Bases du Jeu',
      description: 'Maîtriser les règles et les mouvements de base des pièces.',
      focusAreas: ['Règles', 'Mouvement des pièces', 'Valeur des pièces'],
      milestone: 'Connaître parfaitement le mouvement de toutes les pièces',
      lessons: [
        {
          id: 'beg-1-1',
          title: 'Les règles fondamentales',
          description: 'Apprendre les règles complètes du jeu d\'échecs.',
          category: 'mixed',
          duration: '30 min',
          resources: [YOUTUBE_VIDEOS.beginner[0]],
          objectives: ['Comprendre le mouvement de chaque pièce', 'Connaître les règles spéciales (roque, en passant, promotion)'],
        },
        {
          id: 'beg-1-2',
          title: 'Valeur des pièces',
          description: 'Comprendre la valeur relative de chaque pièce.',
          category: 'strategy',
          duration: '20 min',
          resources: [
            {
              id: 'piece-values',
              name: 'Article: Valeur des pièces',
              url: 'https://www.chess.com/article/view/chess-piece-value',
              type: 'article',
            },
          ],
          objectives: ['Mémoriser la valeur des pièces', 'Éviter les échanges défavorables'],
        },
        {
          id: 'beg-1-3',
          title: 'Premiers puzzles',
          description: 'S\'entraîner avec des puzzles très simples.',
          category: 'tactics',
          duration: '20 min',
          resources: [
            {
              id: 'lichess-rated-800',
              name: 'Puzzles Lichess (Rating < 1000)',
              url: 'https://lichess.org/training?difficulty=easiest',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 10 puzzles simples'],
        },
      ],
    },
    {
      weekNumber: 2,
      title: 'Principes d\'Ouverture',
      description: 'Apprendre les principes fondamentaux de l\'ouverture.',
      focusAreas: ['Développement', 'Contrôle du centre', 'Sécurité du roi'],
      milestone: 'Appliquer les 3 principes d\'ouverture dans chaque partie',
      lessons: [
        {
          id: 'beg-2-1',
          title: 'Les 3 principes d\'ouverture',
          description: 'Développer les pièces, contrôler le centre, roquer.',
          category: 'opening',
          duration: '25 min',
          resources: [YOUTUBE_VIDEOS.beginner[1]],
          objectives: ['Comprendre pourquoi le centre est important', 'Savoir quand roquer'],
        },
        {
          id: 'beg-2-2',
          title: 'Éviter les pièges courants',
          description: 'Connaître les pièges à éviter pour les débutants.',
          category: 'opening',
          duration: '20 min',
          resources: [YOUTUBE_VIDEOS.beginner[3]],
          objectives: ['Reconnaître le mat du berger', 'Éviter les pièges d\'ouverture courants'],
        },
        {
          id: 'beg-2-3',
          title: 'Pratique d\'ouverture',
          description: 'Jouer des parties en se concentrant sur l\'ouverture.',
          category: 'practice',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-play',
              name: 'Jouer sur Lichess',
              url: 'https://lichess.org/setup/ai',
              type: 'lichess',
            },
          ],
          objectives: ['Jouer 3 parties en appliquant les principes'],
        },
      ],
    },
    {
      weekNumber: 3,
      title: 'Tactiques de Base',
      description: 'Apprendre les motifs tactiques fondamentaux.',
      focusAreas: ['Fourchette', 'Clouage', 'Attaque double'],
      milestone: 'Reconnaître et exécuter une fourchette et un clouage',
      lessons: [
        {
          id: 'beg-3-1',
          title: 'La fourchette',
          description: 'Apprendre à attaquer deux pièces en même temps.',
          category: 'tactics',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-fork',
              name: 'Puzzles: Fourchette',
              url: 'https://lichess.org/training/fork',
              type: 'lichess',
            },
          ],
          objectives: ['Comprendre le concept de fourchette', 'Résoudre 15 puzzles de fourchette'],
        },
        {
          id: 'beg-3-2',
          title: 'Le clouage',
          description: 'Immobiliser une pièce en la plaçant devant une pièce plus forte.',
          category: 'tactics',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-pin',
              name: 'Puzzles: Clouage',
              url: 'https://lichess.org/training/pin',
              type: 'lichess',
            },
          ],
          objectives: ['Reconnaître les situations de clouage', 'Résoudre 15 puzzles de clouage'],
        },
        {
          id: 'beg-3-3',
          title: 'Révision tactique',
          description: 'Pratiquer tous les motifs appris.',
          category: 'review',
          duration: '30 min',
          resources: [PUZZLE_RESOURCES.lichessTactics],
          objectives: ['Résoudre 20 puzzles mixtes'],
        },
      ],
    },
    {
      weekNumber: 4,
      title: 'Patterns de Mat',
      description: 'Apprendre les schémas de mat essentiels.',
      focusAreas: ['Mat en 1', 'Mat du couloir', 'Mat étouffé'],
      milestone: 'Reconnaître et exécuter les mats de base',
      lessons: [
        {
          id: 'beg-4-1',
          title: 'Mats fondamentaux',
          description: 'Les patterns de mat les plus courants.',
          category: 'tactics',
          duration: '25 min',
          resources: [YOUTUBE_VIDEOS.beginner[2]],
          objectives: ['Connaître le mat du couloir', 'Connaître le mat étouffé'],
        },
        {
          id: 'beg-4-2',
          title: 'Puzzles: Mat en 1',
          description: 'S\'entraîner à trouver le mat en un coup.',
          category: 'tactics',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-mate1',
              name: 'Puzzles: Mat en 1',
              url: 'https://lichess.org/training/mateIn1',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 20 mats en 1'],
        },
        {
          id: 'beg-4-3',
          title: 'Puzzles: Mat en 2',
          description: 'Progresser vers des mats en deux coups.',
          category: 'tactics',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-mate2',
              name: 'Puzzles: Mat en 2',
              url: 'https://lichess.org/training/mateIn2',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 15 mats en 2'],
        },
      ],
    },
    {
      weekNumber: 5,
      title: 'Finales Essentielles',
      description: 'Apprendre les finales de base.',
      focusAreas: ['Roi + Dame vs Roi', 'Roi + Tour vs Roi', 'Opposition'],
      milestone: 'Mater avec Dame et Tour contre Roi seul',
      lessons: [
        {
          id: 'beg-5-1',
          title: 'Mat avec Dame',
          description: 'Technique pour mater avec Roi et Dame.',
          category: 'endgame',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-queen-endgame',
              name: 'Lichess: Mat avec Dame',
              url: 'https://lichess.org/practice/checkmates/piece-checkmates-i/BJy6fEDf/dW7KIuoY',
              type: 'lichess',
            },
          ],
          objectives: ['Mater avec Roi+Dame contre Roi en moins de 20 coups'],
        },
        {
          id: 'beg-5-2',
          title: 'Mat avec Tour',
          description: 'Technique pour mater avec Roi et Tour.',
          category: 'endgame',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-rook-endgame',
              name: 'Lichess: Mat avec Tour',
              url: 'https://lichess.org/practice/checkmates/piece-checkmates-ii/ByHXmP3B/V1XjX72C',
              type: 'lichess',
            },
          ],
          objectives: ['Mater avec Roi+Tour contre Roi en moins de 30 coups'],
        },
        {
          id: 'beg-5-3',
          title: 'L\'opposition',
          description: 'Concept clé des finales de pions.',
          category: 'endgame',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-opposition',
              name: 'Lichess: L\'opposition',
              url: 'https://lichess.org/practice/pawn-endgames/key-squares/LqEndgJr/HueFIELT',
              type: 'lichess',
            },
          ],
          objectives: ['Comprendre le concept d\'opposition', 'Savoir quand un pion est gagnant'],
        },
      ],
    },
    {
      weekNumber: 6,
      title: 'Consolidation et Pratique',
      description: 'Réviser tout ce qui a été appris et jouer des parties.',
      focusAreas: ['Révision', 'Pratique', 'Auto-analyse'],
      milestone: 'Jouer des parties en appliquant tous les concepts appris',
      lessons: [
        {
          id: 'beg-6-1',
          title: 'Révision tactique complète',
          description: 'Revoir tous les motifs tactiques.',
          category: 'review',
          duration: '30 min',
          resources: [PUZZLE_RESOURCES.lichessTactics],
          objectives: ['Résoudre 25 puzzles mixtes avec 80%+ de réussite'],
        },
        {
          id: 'beg-6-2',
          title: 'Analyse de parties',
          description: 'Apprendre à analyser ses propres parties.',
          category: 'review',
          duration: '30 min',
          resources: [YOUTUBE_VIDEOS.beginner[4]],
          objectives: ['Analyser 2 de vos parties récentes'],
        },
        {
          id: 'beg-6-3',
          title: 'Parties de pratique',
          description: 'Jouer en appliquant tout ce qui a été appris.',
          category: 'practice',
          duration: '40 min',
          resources: [
            {
              id: 'lichess-play-final',
              name: 'Jouer sur Lichess',
              url: 'https://lichess.org/',
              type: 'lichess',
            },
          ],
          objectives: ['Jouer 5 parties en rapid (10+0 ou 15+10)'],
        },
      ],
    },
  ];
}

function get1000To1200Curriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Renforcer les Fondamentaux',
      description: 'Solidifier les bases avant de progresser.',
      focusAreas: ['Tactiques', 'Erreurs à éviter', 'Ouvertures simples'],
      milestone: 'Éviter les gaffes en 1 coup',
      lessons: [
        {
          id: '1000-1-1',
          title: 'Naroditsky: Construire de bonnes habitudes',
          description: 'Apprendre d\'un GM comment penser aux échecs.',
          category: 'mixed',
          duration: '45 min',
          resources: [YOUTUBE_VIDEOS['1000-1200'][0]],
          objectives: ['Comprendre le processus de réflexion d\'un GM', 'Noter 3 concepts à appliquer'],
        },
        {
          id: '1000-1-2',
          title: 'Tactiques: Fourchettes avancées',
          description: 'Fourchettes de cavalier et de dame plus complexes.',
          category: 'tactics',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-knight-fork',
              name: 'Puzzles: Fourchette de cavalier',
              url: 'https://lichess.org/training/fork',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 20 puzzles de fourchette'],
        },
        {
          id: '1000-1-3',
          title: 'Introduction au London System',
          description: 'Une ouverture solide et facile à apprendre.',
          category: 'opening',
          duration: '30 min',
          resources: [YOUTUBE_VIDEOS['1000-1200'][1]],
          objectives: ['Connaître les 5 premiers coups du London', 'Comprendre le plan général'],
        },
      ],
    },
    {
      weekNumber: 2,
      title: 'Tactiques Intermédiaires',
      description: 'Approfondir les motifs tactiques.',
      focusAreas: ['Attaque découverte', 'Enfilade', 'Sacrifice simple'],
      milestone: 'Reconnaître les attaques découvertes',
      lessons: [
        {
          id: '1000-2-1',
          title: 'Attaque découverte et double attaque',
          description: 'Maîtriser ces motifs tactiques puissants.',
          category: 'tactics',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-discovered',
              name: 'Puzzles: Attaque découverte',
              url: 'https://lichess.org/training/discoveredAttack',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 20 puzzles d\'attaque découverte'],
        },
        {
          id: '1000-2-2',
          title: 'Tactiques basiques expliquées',
          description: 'Comprendre pourquoi les tactiques fonctionnent.',
          category: 'tactics',
          duration: '25 min',
          resources: [YOUTUBE_VIDEOS['1000-1200'][2]],
          objectives: ['Identifier les conditions pour chaque tactique'],
        },
        {
          id: '1000-2-3',
          title: 'Puzzles mixtes',
          description: 'S\'entraîner avec différents types de tactiques.',
          category: 'tactics',
          duration: '30 min',
          resources: [PUZZLE_RESOURCES.lichessTactics],
          objectives: ['Résoudre 25 puzzles avec 75%+ de réussite'],
        },
      ],
    },
    {
      weekNumber: 3,
      title: 'Finales de Pions',
      description: 'Maîtriser les finales de pions essentielles.',
      focusAreas: ['Opposition', 'Cases clés', 'Finales de pions'],
      milestone: 'Gagner les finales Roi+Pion vs Roi gagnantes',
      lessons: [
        {
          id: '1000-3-1',
          title: 'Finales de pions expliquées',
          description: 'Comprendre l\'opposition et les cases clés.',
          category: 'endgame',
          duration: '28 min',
          resources: [YOUTUBE_VIDEOS['1000-1200'][3]],
          objectives: ['Maîtriser l\'opposition', 'Connaître le concept des cases clés'],
        },
        {
          id: '1000-3-2',
          title: 'Pratique: Finales de pions',
          description: 'S\'entraîner sur des positions de finales.',
          category: 'endgame',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-pawn-endgame',
              name: 'Lichess: Finales de pions',
              url: 'https://lichess.org/practice/pawn-endgames',
              type: 'lichess',
            },
          ],
          objectives: ['Compléter le module finales de pions'],
        },
        {
          id: '1000-3-3',
          title: 'Le carré du pion',
          description: 'Savoir si un roi peut rattraper un pion.',
          category: 'endgame',
          duration: '20 min',
          resources: [
            {
              id: 'lichess-square',
              name: 'Règle du carré',
              url: 'https://lichess.org/practice/pawn-endgames/the-square-of-the-pawn/GdTY4m4s/qCv0XAUR',
              type: 'lichess',
            },
          ],
          objectives: ['Appliquer la règle du carré instantanément'],
        },
      ],
    },
    {
      weekNumber: 4,
      title: 'Analyse de Parties',
      description: 'Apprendre à s\'améliorer en analysant ses parties.',
      focusAreas: ['Auto-analyse', 'Identification d\'erreurs', 'Patterns'],
      milestone: 'Analyser ses parties après chaque session',
      lessons: [
        {
          id: '1000-4-1',
          title: 'Comment analyser ses parties',
          description: 'Méthode pour apprendre de ses erreurs.',
          category: 'review',
          duration: '20 min',
          resources: [YOUTUBE_VIDEOS['1000-1200'][4]],
          objectives: ['Établir une routine d\'analyse'],
        },
        {
          id: '1000-4-2',
          title: 'Analyser 3 parties récentes',
          description: 'Appliquer la méthode à vos parties.',
          category: 'review',
          duration: '40 min',
          resources: [
            {
              id: 'lichess-analysis',
              name: 'Analyse Lichess',
              url: 'https://lichess.org/analysis',
              type: 'lichess',
            },
          ],
          objectives: ['Identifier les erreurs critiques', 'Comprendre pourquoi vous avez fait ces erreurs'],
        },
        {
          id: '1000-4-3',
          title: 'Créer une liste d\'erreurs',
          description: 'Documenter vos erreurs récurrentes.',
          category: 'review',
          duration: '20 min',
          resources: [],
          objectives: ['Lister vos 5 erreurs les plus fréquentes'],
        },
      ],
    },
    {
      weekNumber: 5,
      title: 'Patterns Tactiques',
      description: 'Reconnaître les patterns tactiques instantanément.',
      focusAreas: ['Pattern recognition', 'Calcul', 'Visualisation'],
      milestone: 'Voir les tactiques en 2-3 coups',
      lessons: [
        {
          id: '1000-5-1',
          title: 'Mat en 2 et 3 coups',
          description: 'S\'entraîner à voir les séquences de mat.',
          category: 'tactics',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-mate3',
              name: 'Puzzles: Mat en 2-3',
              url: 'https://lichess.org/training/mateIn2',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 15 mats en 2', 'Résoudre 10 mats en 3'],
        },
        {
          id: '1000-5-2',
          title: 'Puzzles thématiques',
          description: 'Travailler sur vos faiblesses identifiées.',
          category: 'tactics',
          duration: '30 min',
          resources: [PUZZLE_RESOURCES.lichessTacticsThemes],
          objectives: ['50 puzzles sur votre thème le plus faible'],
        },
        {
          id: '1000-5-3',
          title: 'Puzzles chronométrés',
          description: 'Améliorer la vitesse de calcul.',
          category: 'calculation',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-storm',
              name: 'Lichess Puzzle Storm',
              url: 'https://lichess.org/storm',
              type: 'lichess',
            },
          ],
          objectives: ['Score 15+ sur Puzzle Storm'],
        },
      ],
    },
    {
      weekNumber: 6,
      title: 'Pratique Guidée',
      description: 'Appliquer tout ce qui a été appris.',
      focusAreas: ['Parties longues', 'Post-mortem', 'Amélioration continue'],
      milestone: 'Appliquer consciemment les concepts dans vos parties',
      lessons: [
        {
          id: '1000-6-1',
          title: 'Session de parties',
          description: 'Jouer des parties en appliquant tout.',
          category: 'practice',
          duration: '45 min',
          resources: [
            {
              id: 'lichess-classical',
              name: 'Parties Rapid sur Lichess',
              url: 'https://lichess.org/lobby',
              type: 'lichess',
            },
          ],
          objectives: ['Jouer 5 parties 15+10 ou plus longues'],
        },
        {
          id: '1000-6-2',
          title: 'Analyse des parties jouées',
          description: 'Analyser chaque partie de la session.',
          category: 'review',
          duration: '30 min',
          resources: [],
          objectives: ['Identifier les moments critiques', 'Noter les leçons apprises'],
        },
        {
          id: '1000-6-3',
          title: 'Plan pour la semaine suivante',
          description: 'Identifier les axes d\'amélioration.',
          category: 'review',
          duration: '15 min',
          resources: [],
          objectives: ['Définir 3 objectifs pour la semaine suivante'],
        },
      ],
    },
  ];
}

// Simplified implementations for other brackets
function get1200To1400Curriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Calcul et Visualisation',
      description: 'Améliorer la capacité de calcul.',
      focusAreas: ['Calcul', 'Visualisation', 'Vérification'],
      milestone: 'Calculer des lignes de 3-4 coups',
      lessons: [
        {
          id: '1200-1-1',
          title: 'Naroditsky: Parties 1200-1400',
          description: 'Apprendre le processus de pensée à ce niveau.',
          category: 'mixed',
          duration: '50 min',
          resources: [YOUTUBE_VIDEOS['1200-1400'][0]],
          objectives: ['Noter les patterns récurrents', 'Comprendre la prise de décision'],
        },
        {
          id: '1200-1-2',
          title: 'Calcul: Exercices avancés',
          description: 'Puzzles nécessitant du calcul précis.',
          category: 'calculation',
          duration: '35 min',
          resources: [PUZZLE_RESOURCES.lichessTactics],
          objectives: ['Résoudre 20 puzzles rating 1400-1600'],
        },
        {
          id: '1200-1-3',
          title: 'Activité des pièces',
          description: 'Comprendre l\'importance de l\'activité.',
          category: 'strategy',
          duration: '30 min',
          resources: [YOUTUBE_VIDEOS['1200-1400'][3]],
          objectives: ['Identifier les pièces mal placées'],
        },
      ],
    },
    {
      weekNumber: 2,
      title: 'Ouvertures: Construire un Répertoire',
      description: 'Choisir et étudier des ouvertures adaptées.',
      focusAreas: ['Répertoire Blancs', 'Répertoire Noirs', 'Plans'],
      milestone: 'Avoir un répertoire défini pour les deux couleurs',
      lessons: [
        {
          id: '1200-2-1',
          title: 'La Caro-Kann comme Noirs',
          description: 'Une défense solide contre 1.e4.',
          category: 'opening',
          duration: '35 min',
          resources: [YOUTUBE_VIDEOS['1200-1400'][1]],
          objectives: ['Connaître les variantes principales', 'Comprendre les plans typiques'],
        },
        {
          id: '1200-2-2',
          title: 'Pratiquer vos ouvertures',
          description: 'S\'entraîner contre l\'ordinateur.',
          category: 'opening',
          duration: '30 min',
          resources: [
            {
              id: 'lichess-practice',
              name: 'Lichess Opening Practice',
              url: 'https://lichess.org/practice',
              type: 'lichess',
            },
          ],
          objectives: ['20 positions d\'entraînement'],
        },
        {
          id: '1200-2-3',
          title: 'Parties thématiques',
          description: 'Jouer des parties avec vos nouvelles ouvertures.',
          category: 'practice',
          duration: '40 min',
          resources: [],
          objectives: ['5 parties avec votre nouveau répertoire'],
        },
      ],
    },
    {
      weekNumber: 3,
      title: 'Finales de Tours',
      description: 'Les finales les plus fréquentes.',
      focusAreas: ['Tours', 'Lucena', 'Philidor'],
      milestone: 'Maîtriser les positions de base',
      lessons: [
        {
          id: '1200-3-1',
          title: 'Finales de tours essentielles',
          description: 'Lucena, Philidor et autres positions clés.',
          category: 'endgame',
          duration: '40 min',
          resources: [YOUTUBE_VIDEOS['1200-1400'][2]],
          objectives: ['Connaître la position Lucena', 'Connaître la défense Philidor'],
        },
        {
          id: '1200-3-2',
          title: 'Pratique finales de tours',
          description: 'S\'entraîner sur les positions apprises.',
          category: 'endgame',
          duration: '35 min',
          resources: [
            {
              id: 'lichess-rook-practice',
              name: 'Lichess: Finales de tours',
              url: 'https://lichess.org/practice/rook-endgames',
              type: 'lichess',
            },
          ],
          objectives: ['Compléter le module finales de tours'],
        },
        {
          id: '1200-3-3',
          title: 'Puzzles de finales',
          description: 'Puzzles spécifiquement de finales.',
          category: 'endgame',
          duration: '25 min',
          resources: [
            {
              id: 'lichess-endgame-puzzles',
              name: 'Puzzles: Finales',
              url: 'https://lichess.org/training/endgame',
              type: 'lichess',
            },
          ],
          objectives: ['Résoudre 15 puzzles de finales'],
        },
      ],
    },
    {
      weekNumber: 4,
      title: 'Erreurs Courantes du Milieu de Jeu',
      description: 'Identifier et éviter les erreurs typiques.',
      focusAreas: ['Prophylaxie', 'Évaluation', 'Plans'],
      milestone: 'Éviter les erreurs positionnelles courantes',
      lessons: [
        {
          id: '1200-4-1',
          title: 'Erreurs courantes du milieu de jeu',
          description: 'Les erreurs à éviter absolument.',
          category: 'strategy',
          duration: '25 min',
          resources: [YOUTUBE_VIDEOS['1200-1400'][4]],
          objectives: ['Identifier 5 erreurs que vous faites'],
        },
        {
          id: '1200-4-2',
          title: 'Analyse de parties perdues',
          description: 'Chercher les patterns d\'erreurs.',
          category: 'review',
          duration: '40 min',
          resources: [],
          objectives: ['Analyser 3 défaites récentes'],
        },
        {
          id: '1200-4-3',
          title: 'Exercices prophylactiques',
          description: 'Penser aux plans de l\'adversaire.',
          category: 'strategy',
          duration: '30 min',
          resources: [PUZZLE_RESOURCES.lichessTactics],
          objectives: ['15 puzzles en réfléchissant aux réponses adverses'],
        },
      ],
    },
  ];
}

function get1400To1600Curriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Compréhension Positionnelle',
      description: 'Aller au-delà des tactiques.',
      focusAreas: ['Structure de pions', 'Pièces bonnes/mauvaises', 'Plans'],
      milestone: 'Évaluer les positions sans calcul',
      lessons: [
        {
          id: '1400-1-1',
          title: 'Naroditsky: Compréhension positionnelle',
          description: 'Apprendre à penser positionnellement.',
          category: 'strategy',
          duration: '55 min',
          resources: [YOUTUBE_VIDEOS['1400-1600'][0]],
          objectives: ['Comprendre les faiblesses structurelles', 'Identifier les cases clés'],
        },
        {
          id: '1400-1-2',
          title: 'Structure de pions',
          description: 'Impact de la structure sur les plans.',
          category: 'strategy',
          duration: '50 min',
          resources: [YOUTUBE_VIDEOS['1400-1600'][2]],
          objectives: ['Reconnaître les structures types', 'Connaître les plans associés'],
        },
        {
          id: '1400-1-3',
          title: 'Analyse positionnelle',
          description: 'Pratiquer l\'évaluation de positions.',
          category: 'strategy',
          duration: '30 min',
          resources: [],
          objectives: ['Analyser 5 positions sans moteur'],
        },
      ],
    },
    {
      weekNumber: 2,
      title: 'Approfondissement des Ouvertures',
      description: 'Étudier les idées au-delà des coups.',
      focusAreas: ['Plans d\'ouverture', 'Variantes critiques', 'Transitions'],
      milestone: 'Comprendre les plans typiques de vos ouvertures',
      lessons: [
        {
          id: '1400-2-1',
          title: 'L\'Italienne en profondeur',
          description: 'Étude approfondie d\'une ouverture classique.',
          category: 'opening',
          duration: '45 min',
          resources: [YOUTUBE_VIDEOS['1400-1600'][1]],
          objectives: ['Maîtriser les variantes principales', 'Connaître les pièges'],
        },
        {
          id: '1400-2-2',
          title: 'Calcul avancé',
          description: 'Améliorer la précision du calcul.',
          category: 'calculation',
          duration: '35 min',
          resources: [YOUTUBE_VIDEOS['1400-1600'][3]],
          objectives: ['Exercices de visualisation', 'Calcul sans bouger les pièces'],
        },
        {
          id: '1400-2-3',
          title: 'Fou vs Cavalier',
          description: 'Savoir quand chaque pièce est meilleure.',
          category: 'strategy',
          duration: '30 min',
          resources: [YOUTUBE_VIDEOS['1400-1600'][4]],
          objectives: ['Reconnaître les positions favorables à chaque pièce'],
        },
      ],
    },
  ];
}

function get1600To1800Curriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Vers 1800',
      description: 'Les concepts pour passer au niveau supérieur.',
      focusAreas: ['Calcul profond', 'Prophylaxie', 'Finales complexes'],
      milestone: 'Penser comme un joueur 1800+',
      lessons: [
        {
          id: '1600-1-1',
          title: 'Naroditsky: Breaking 1800',
          description: 'Conseils pour atteindre 1800.',
          category: 'mixed',
          duration: '60 min',
          resources: [YOUTUBE_VIDEOS['1600-1800'][0]],
          objectives: ['Identifier vos faiblesses principales', 'Plan d\'amélioration personnalisé'],
        },
        {
          id: '1600-1-2',
          title: 'Finales complexes',
          description: 'Finales Tour+Pions avancées.',
          category: 'endgame',
          duration: '45 min',
          resources: [YOUTUBE_VIDEOS['1600-1800'][2]],
          objectives: ['Maîtriser les finales Tour+Pions'],
        },
        {
          id: '1600-1-3',
          title: 'Prophylaxie et défense',
          description: 'Anticiper les plans adverses.',
          category: 'strategy',
          duration: '40 min',
          resources: [YOUTUBE_VIDEOS['1600-1800'][3]],
          objectives: ['Intégrer la pensée prophylactique'],
        },
      ],
    },
  ];
}

function getAdvancedCurriculum(): CurriculumWeek[] {
  return [
    {
      weekNumber: 1,
      title: 'Perfectionnement',
      description: 'Polir les aspects les plus fins du jeu.',
      focusAreas: ['Préparation', 'Calcul profond', 'Psychologie'],
      milestone: 'Jouer à un niveau expert',
      lessons: [
        {
          id: 'adv-1-1',
          title: 'Naroditsky: Concepts avancés',
          description: 'Les subtilités du jeu d\'échecs.',
          category: 'mixed',
          duration: '70 min',
          resources: [YOUTUBE_VIDEOS.advanced[0]],
          objectives: ['Comprendre les nuances positionnelles'],
        },
        {
          id: 'adv-1-2',
          title: 'Préparation d\'ouvertures',
          description: 'Méthode de préparation professionnelle.',
          category: 'opening',
          duration: '55 min',
          resources: [YOUTUBE_VIDEOS.advanced[1]],
          objectives: ['Établir une routine de préparation'],
        },
        {
          id: 'adv-1-3',
          title: 'Finales théoriques',
          description: 'Les finales que tout expert doit connaître.',
          category: 'endgame',
          duration: '60 min',
          resources: [YOUTUBE_VIDEOS.advanced[2]],
          objectives: ['Maîtriser les finales théoriques'],
        },
      ],
    },
  ];
}

// ============ Helper Functions ============

export function getEloBracket(elo: number): EloBracket {
  if (elo < 1000) return 'beginner';
  if (elo < 1200) return '1000-1200';
  if (elo < 1400) return '1200-1400';
  if (elo < 1600) return '1400-1600';
  if (elo < 1800) return '1600-1800';
  return 'advanced';
}

export function getBracketEloRange(bracket: EloBracket): { min: number; max: number } {
  const ranges: Record<EloBracket, { min: number; max: number }> = {
    beginner: { min: 0, max: 1000 },
    '1000-1200': { min: 1000, max: 1200 },
    '1200-1400': { min: 1200, max: 1400 },
    '1400-1600': { min: 1400, max: 1600 },
    '1600-1800': { min: 1600, max: 1800 },
    advanced: { min: 1800, max: 2500 },
  };
  return ranges[bracket];
}

export function getBracketTitle(bracket: EloBracket): string {
  const titles: Record<EloBracket, string> = {
    beginner: 'Débutant (< 1000)',
    '1000-1200': 'Novice (1000-1200)',
    '1200-1400': 'Intermédiaire (1200-1400)',
    '1400-1600': 'Avancé (1400-1600)',
    '1600-1800': 'Expert (1600-1800)',
    advanced: 'Maître (1800+)',
  };
  return titles[bracket];
}
