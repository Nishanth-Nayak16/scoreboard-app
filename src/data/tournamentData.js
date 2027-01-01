export const CHANNEL_NAME = 'cricket_live_score_v3';
export const STORAGE_KEY = 'cricket_live_match_state_v3';
export const HISTORY_STORAGE_KEY = 'cricket_live_match_history_v3';
export const TOURNAMENT_STORAGE_KEY = 'gsb_pl_tournament_state_v2';

// Pre-loaded 11-player squads (phone numbers, jersey sizes, and nicknames excluded)
export const TOURNAMENT_TEAMS = {
  TVN: {
    code: 'TVN',
    name: 'TVN',
    players: [
      { name: 'Ashwin Pai', role: 'Allrounder' },
      { name: 'Vikram Kamath', role: 'Allrounder' },
      { name: 'Nishanth Nayak', role: 'Batsman' },
      { name: 'Prasad Kamath', role: 'Allrounder' },
      { name: 'Roshan Prabhu', role: 'Allrounder' },
      { name: 'Mahesh Prabhu', role: 'Batsman' },
      { name: 'Rahul Nayak', role: 'Batsman' },
      { name: 'Vijendra Shanbhag', role: 'Batsman' },
      { name: 'Tejas Pai', role: 'Batsman' },
      { name: 'Chandrakanth', role: 'Batsman' },
      { name: 'Akshay Pai', role: 'Batsman' },
    ],
  },
  APPLE: {
    code: 'APPLE',
    name: 'APPLE',
    players: [
      { name: 'Sandeep Nayak', role: 'Allrounder' },
      { name: 'Mahesh Pai', role: 'Allrounder' },
      { name: 'Vishwas N Prabhu', role: 'Batsman' },
      { name: 'Kamalaksh Shenoy', role: 'Allrounder' },
      { name: 'Vishal Nayak', role: 'Allrounder' },
      { name: 'Manjunath Kini', role: 'Batsman' },
      { name: 'Akshay Kini', role: 'Batsman' },
      { name: 'Harish Nayak', role: 'Batsman' },
      { name: 'Shashank Nayak', role: 'Batsman' },
      { name: 'Rajesh Kamath', role: 'Allrounder' },
      { name: 'Tanmay Nayak', role: 'Batsman' },
    ],
  },
  TGS: {
    code: 'TGS',
    name: 'TGS',
    players: [
      { name: 'Prashanth Shenoy', role: 'Allrounder' },
      { name: 'Ashwin Pai', role: 'Allrounder' },
      { name: 'Shrinivas Kamath', role: 'Batsman' },
      { name: 'Atkere Nagesh Pai', role: 'Bowler' },
      { name: 'Samarth', role: 'Allrounder' },
      { name: 'Akshay Pai', role: 'Batsman' },
      { name: 'Deepak Prabhu', role: 'Batsman' },
      { name: 'Madhukar Nayak', role: 'Batsman' },
      { name: 'Dheeraj Kamath', role: 'Batsman' },
      { name: 'Anirudh Pai - Kumbhashi', role: 'Batsman' },
      { name: 'Vishal Chempi', role: 'Batsman' },
      { name: 'Rajesh Pai Kumbhashi', role: 'Batsman' },
    ],
  },
  SGS: {
    code: 'SGS',
    name: 'SGS',
    players: [
      { name: 'Krishnanand Pai', role: 'Allrounder' },
      { name: 'Naveen Nayak', role: 'Allrounder' },
      { name: 'Prasad Shanbhag', role: 'Allrounder' },
      { name: 'Raghavendra Nayak', role: 'Allrounder' },
      { name: 'Narasimha Kamath', role: 'Allrounder' },
      { name: 'Pavan', role: 'Batsman' },
      { name: 'Anup Nayak', role: 'Batsman' },
      { name: 'Nithin Prabhu', role: 'Batsman' },
      { name: 'Sridhar Kamath', role: 'Batsman' },
      { name: 'Vijeth Pai', role: 'Allrounder' },
      { name: 'Raghavendra', role: 'Allrounder' },
    ],
  },
  KSP: {
    code: 'KSP',
    name: 'KSP',
    players: [
      { name: 'Trivikram Nayak', role: 'Allrounder' },
      { name: 'Nilesh', role: 'Bowler' },
      { name: 'Santosh Kamath', role: 'Allrounder' },
      { name: 'Girish Pai', role: 'Allrounder' },
      { name: 'Manjunath Kamath', role: 'Allrounder' },
      { name: 'Sudhindra Nayak', role: 'Batsman' },
      { name: 'Vijay Gopal Shanbhag', role: 'Batsman' },
      { name: 'Vikram N Prabhu', role: 'Batsman' },
      { name: 'Ashwin Kamath', role: 'Batsman' },
      { name: 'Ramnath Nayak', role: 'Bowler' },
      { name: 'Vignesh Prabhu', role: 'Batsman' },
    ],
  },
};

export const TEAM_CODES = Object.keys(TOURNAMENT_TEAMS);

export const LEAGUE_SCHEDULE = [
  { matchNo: 1, slotA: 1, slotB: 2, time: '3:30 PM' },
  { matchNo: 2, slotA: 3, slotB: 4, time: '4:10 PM' },
  { matchNo: 3, slotA: 1, slotB: 5, time: '4:50 PM' },
  { matchNo: 4, slotA: 2, slotB: 3, time: '5:30 PM' },
  { matchNo: 5, slotA: 4, slotB: 5, time: '6:10 PM' },
  { matchNo: 6, slotA: 1, slotB: 3, time: '6:50 PM' },
  { matchNo: 7, slotA: 2, slotB: 4, time: '7:30 PM' },
  { matchNo: 8, slotA: 3, slotB: 5, time: '8:10 PM' },
  { matchNo: 9, slotA: 1, slotB: 4, time: '8:50 PM' },
  { matchNo: 10, slotA: 2, slotB: 5, time: '9:30 PM' },
];

export const canPlayerBowl = (teamCode, playerName) => {
  const team = TOURNAMENT_TEAMS[teamCode];
  if (!team) return false;
  const p = team.players.find((pl) => pl.name === playerName);
  return p ? p.role === 'Allrounder' || p.role === 'Bowler' : false;
};

export const getAllowedBowlers = (teamCode) => {
  const team = TOURNAMENT_TEAMS[teamCode];
  if (!team) return [];
  return team.players.filter((p) => p.role === 'Allrounder' || p.role === 'Bowler');
};

export const getBowlerMaxOvers = (totalOvers) => {
  if (totalOvers <= 3) return 1;
  return 2;
};

export const createInitialTournamentState = () => ({
  seedOrder: [...TEAM_CODES],
  lotteryConfirmed: false,
  usedStarPlayers: {},
  usedRotatingOpeners: {},
  standings: TEAM_CODES.reduce((acc, code) => {
    acc[code] = {
      code,
      played: 0,
      won: 0,
      lost: 0,
      points: 0,
      runsFor: 0,
      ballsFaced: 0,
      runsAgainst: 0,
      ballsBowled: 0,
      tieBreakerNote: '',
      manualRankOverride: null,
    };
    return acc;
  }, {}),
  completedMatches: [],
});

export const createInitialMatchState = (overrides = {}) => {
  const matchStarted = Boolean(overrides.matchStarted);
  if (!matchStarted) {
    return {
      tournamentName: 'GSB PREMIER LEAGUE THEKKATTE KUMBHASHI (2026-27)',
      matchStarted: false,
      stage: 'LEAGUE',
      matchNumber: 1,
      matchTitle: 'GAME ABOUT TO START',
      battingTeam: '',
      bowlingTeam: '',
      totalOvers: 5,
      innings: 1,
      targetScore: null,
      firstInningsSummary: null,
      runs: 0,
      wickets: 0,
      legalBalls: 0,
      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
      striker: { name: '', runs: 0, balls: 0, fours: 0, sixes: 0 },
      nonStriker: { name: '', runs: 0, balls: 0, fours: 0, sixes: 0 },
      battingScorecard: [],
      bowlingScorecard: {},
      dismissedBatters: [],
      retiredHurtBatters: [],
      retiredStarPlayers: [],
      starPlayer: null,
      starPlayerRetired: false,
      starPlayerEverBatted: false,
      rotatingOpener: null,
      bowler: { name: '', legalBalls: 0, runs: 0, wickets: 0 },
      bowlerOversMap: {},
      currentOverBalls: [],
      recentOversSummary: [],
      matchResult: null,
      activeBanner: null,
      lastUpdated: Date.now(),
    };
  }

  const battingTeam = overrides.battingTeam || '';
  const bowlingTeam = overrides.bowlingTeam || '';
  const allowedBowlers = getAllowedBowlers(bowlingTeam);
  const defaultBowler = overrides.bowlerName || allowedBowlers[0]?.name || '';
  const batSquad = TOURNAMENT_TEAMS[battingTeam]?.players || [];
  const strikerName = overrides.strikerName || batSquad[0]?.name || '';
  const nonStrikerName = overrides.nonStrikerName || batSquad[1]?.name || '';

  return {
    tournamentName: 'GSB PREMIER LEAGUE THEKKATTE KUMBHASHI (2026-27)',
    matchStarted: true,
    stage: overrides.stage || 'LEAGUE',
    matchNumber: overrides.matchNumber || 1,
    matchTitle: overrides.matchTitle || `LEAGUE MATCH ${overrides.matchNumber || 1}`,
    battingTeam,
    bowlingTeam,
    totalOvers: overrides.totalOvers || 5,
    innings: 1,
    targetScore: null,
    firstInningsSummary: null,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    striker: { name: strikerName, runs: 0, balls: 0, fours: 0, sixes: 0 },
    nonStriker: { name: nonStrikerName, runs: 0, balls: 0, fours: 0, sixes: 0 },
    battingScorecard: [
      { name: strikerName, runs: 0, balls: 0, fours: 0, status: 'not out' },
      { name: nonStrikerName, runs: 0, balls: 0, fours: 0, status: 'not out' },
    ],
    bowlingScorecard: defaultBowler
      ? {
          [defaultBowler]: {
            name: defaultBowler,
            legalBalls: 0,
            runs: 0,
            wickets: 0,
          },
        }
      : {},
    dismissedBatters: [],
    retiredHurtBatters: [],
    retiredStarPlayers: [],
    starPlayer: overrides.starPlayer || null,
    starPlayerRetired: false,
    starPlayerEverBatted: false,
    rotatingOpener: overrides.rotatingOpener || null,
    bowler: {
      name: defaultBowler,
      legalBalls: 0,
      runs: 0,
      wickets: 0,
    },
    bowlerOversMap: {},
    currentOverBalls: [],
    recentOversSummary: [],
    matchResult: null,
    activeBanner: null,
    lastUpdated: Date.now(),
  };
};

export const calculateRunRate = (runs, legalBalls) => {
  if (legalBalls === 0) return '0.00';
  return (runs / (legalBalls / 6)).toFixed(2);
};

export const calculateStrikeRate = (runs, balls) => {
  if (balls === 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
};

export const calculateEconomy = (runs, legalBalls) => {
  if (legalBalls === 0) return '0.00';
  return (runs / (legalBalls / 6)).toFixed(2);
};

export const formatOvers = (legalBalls) => {
  const completedOvers = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;
  return `${completedOvers}.${ballsInOver}`;
};
