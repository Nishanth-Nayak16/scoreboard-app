import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Trophy,
  Tv,
  Settings,
  RotateCcw,
  X,
} from 'lucide-react';

const CHANNEL_NAME = 'cricket_live_score_v2';
const STORAGE_KEY = 'cricket_live_match_state_v2';
const HISTORY_STORAGE_KEY = 'cricket_live_match_history_v2';
const TOURNAMENT_STORAGE_KEY = 'gsb_pl_tournament_state_v1';

// Pre-loaded 11-player squads (phone numbers, jersey sizes, and nicknames excluded)
const TOURNAMENT_TEAMS = {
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
      { name: 'Tejas pai', role: 'Batsman' },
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
      { name: 'Majunath Kini', role: 'Batsman' },
      { name: 'Akshay Kini', role: 'Batsman' },
      { name: 'Harish Nayak', role: 'Batsman' },
      { name: 'Shashank Nayak', role: 'Batsman' },
      { name: 'Tanmay Nayak', role: 'Batsman' },
      { name: 'Rajesh Kamath', role: 'Allrounder' },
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
      { name: 'VISHAL Chempi', role: 'Batsman' },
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
      { name: 'Nikhil', role: 'Batsman' },
      { name: 'Ashwin Kamath', role: 'Batsman' },
      { name: 'Ramnath nayak', role: 'Bowler' },
      { name: 'Vignesh Prabhu', role: 'Batsman' },
    ],
  },
};

const TEAM_CODES = Object.keys(TOURNAMENT_TEAMS);

const LEAGUE_SCHEDULE = [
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

const canPlayerBowl = (teamCode, playerName) => {
  const team = TOURNAMENT_TEAMS[teamCode];
  if (!team) return false;
  const p = team.players.find((pl) => pl.name === playerName);
  return p ? p.role === 'Allrounder' || p.role === 'Bowler' : false;
};

const getAllowedBowlers = (teamCode) => {
  const team = TOURNAMENT_TEAMS[teamCode] || TOURNAMENT_TEAMS.APPLE;
  return team.players.filter((p) => p.role === 'Allrounder' || p.role === 'Bowler');
};

const getBowlerMaxOvers = (totalOvers) => {
  if (totalOvers <= 3) return 1;
  return 2;
};

const createInitialTournamentState = () => ({
  seedOrder: [...TEAM_CODES], // Lottery 1-5 assignment (Team 1 .. Team 5)
  lotteryConfirmed: false,
  usedStarPlayers: {}, // { [teamCode]: string[] }
  usedRotatingOpeners: {}, // { [teamCode]: string[] }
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

const createInitialMatchState = (overrides = {}) => {
  const battingTeam = overrides.battingTeam || 'TVN';
  const bowlingTeam = overrides.bowlingTeam || 'APPLE';
  const allowedBowlers = getAllowedBowlers(bowlingTeam);
  const defaultBowler = allowedBowlers[0]?.name || 'Sandeep Nayak';
  const batSquad = TOURNAMENT_TEAMS[battingTeam]?.players || [];

  return {
    tournamentName: 'GSB PREMIER LEAGUE THEKKATTE KUMBHASHI (2026-27)',
    stage: overrides.stage || 'LEAGUE', // 'LEAGUE' | 'ELIMINATOR' | 'QUALIFIER_1' | 'QUALIFIER_2' | 'FINAL' | 'SUPER_OVER'
    matchNumber: overrides.matchNumber || 1,
    matchTitle: overrides.matchTitle || 'LEAGUE MATCH 1 • 3:30 PM',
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
    striker: {
      name: overrides.strikerName || batSquad[0]?.name || 'Batter 1',
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
    },
    nonStriker: {
      name: overrides.nonStrikerName || batSquad[1]?.name || 'Batter 2',
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
    },
    battingScorecard: [
      {
        name: overrides.strikerName || batSquad[0]?.name || 'Batter 1',
        runs: 0,
        balls: 0,
        fours: 0,
        status: 'not out',
      },
      {
        name: overrides.nonStrikerName || batSquad[1]?.name || 'Batter 2',
        runs: 0,
        balls: 0,
        fours: 0,
        status: 'not out',
      },
    ],
    bowlingScorecard: {
      [overrides.bowlerName || defaultBowler]: {
        name: overrides.bowlerName || defaultBowler,
        legalBalls: 0,
        runs: 0,
        wickets: 0,
      },
    },
    dismissedBatters: [], // players who are out (cannot bat again)
    retiredHurtBatters: [], // players who retired hurt or Star Player retired (can return if needed)
    // League-only Star Player & Rotating Opener tracking
    starPlayer: overrides.starPlayer || null, // player name or null
    starPlayerRetired: false,
    starPlayerEverBatted: false,
    rotatingOpener: overrides.rotatingOpener || null,
    bowler: {
      name: overrides.bowlerName || defaultBowler,
      legalBalls: 0,
      runs: 0,
      wickets: 0,
    },
    bowlerOversMap: {}, // { [bowlerName]: legalBalls }
    currentOverBalls: [],
    recentOversSummary: [],
    matchResult: null, // { winner, summary }
    activeBanner: null,
    lastUpdated: Date.now(),
  };
};

const calculateRunRate = (runs, legalBalls) => {
  if (legalBalls === 0) return '0.00';
  const overs = legalBalls / 6;
  return (runs / overs).toFixed(2);
};

const calculateStrikeRate = (runs, balls) => {
  if (balls === 0) return '0.0';
  return ((runs / balls) * 100).toFixed(1);
};

const calculateEconomy = (runs, legalBalls) => {
  if (legalBalls === 0) return '0.00';
  return (runs / (legalBalls / 6)).toFixed(2);
};

const formatOvers = (legalBalls) => {
  const completedOvers = Math.floor(legalBalls / 6);
  const ballsInOver = legalBalls % 6;
  return `${completedOvers}.${ballsInOver}`;
};

const getInitialModeFromUrl = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    if (view === 'screen') return 'screen';
  } catch (e) {
    // Ignore URL errors in sandboxed frames
  }
  return 'scorer';
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  const [viewMode, setViewMode] = useState(getInitialModeFromUrl);

  const [tournament, setTournament] = useState(() => {
    try {
      const saved = localStorage.getItem(TOURNAMENT_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return createInitialTournamentState();
  });

  const [matchState, setMatchState] = useState(() => {
    const fallback = createInitialMatchState();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...fallback,
          ...parsed,
          striker: parsed?.striker || fallback.striker,
          nonStriker: parsed?.nonStriker || fallback.nonStriker,
          bowler: parsed?.bowler || fallback.bowler,
          extras: { ...fallback.extras, ...(parsed?.extras || {}) },
        };
      }
    } catch (e) {}
    return fallback;
  });

  const [history, setHistory] = useState(() => {
    try {
      const savedHist = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHist) return JSON.parse(savedHist);
    } catch (e) {}
    return [];
  });

  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isLotteryOpen, setIsLotteryOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('scorer'); // 'scorer' | 'scorecard' | 'points' | 'rules'
  const [scorecardInningsView, setScorecardInningsView] = useState('current'); // 'current' | 'first'
  const [pendingActionModal, setPendingActionModal] = useState(null);
  const [nextPlayerInput, setNextPlayerInput] = useState('');
  const [nextBowlerInput, setNextBowlerInput] = useState('');
  const [incomingStrikeChoice, setIncomingStrikeChoice] = useState('incoming'); // 'incoming' | 'existing'
  const [innings2Striker, setInnings2Striker] = useState('');
  const [innings2NonStriker, setInnings2NonStriker] = useState('');
  const [innings2Bowler, setInnings2Bowler] = useState('');
  const [innings2StarPlayer, setInnings2StarPlayer] = useState('');
  const [innings2RotatingOpener, setInnings2RotatingOpener] = useState('');
  const [overthrowRunsInput, setOverthrowRunsInput] = useState(0);
  const [extraRunsInput, setExtraRunsInput] = useState(0);
  const [wicketMode, setWicketMode] = useState('CAUGHT'); // 'CAUGHT' | 'BOWLED' | 'STUMPED' | 'RUN_OUT' | 'RETIRED_HURT'
  const [runOutRuns, setRunOutRuns] = useState(0);
  const [runOutTarget, setRunOutTarget] = useState('striker'); // 'striker' | 'nonStriker'
  const [toastMessage, setToastMessage] = useState(null);

  const channelRef = useRef(null);
  const bannerTimeoutRef = useRef(null);
  const autoPointsAwardedRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((prev) => (prev === msg ? null : prev)), 2800);
  }, []);

  const persistTournament = useCallback((nextT) => {
    setTournament(nextT);
    try {
      localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(nextT));
    } catch (e) {}
  }, []);

  useEffect(() => {
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;
    channel.onmessage = (event) => {
      const { type, payload } = event.data || {};
      if (type === 'SYNC_STATE' && payload) {
        setMatchState(payload);
      } else if (type === 'HARD_RESET') {
        setHistory([]);
        setMatchState(payload || createInitialMatchState());
      }
    };
    return () => channel.close();
  }, []);

  const commitMatchUpdate = useCallback((updaterFn, saveToHistory = true) => {
    setMatchState((prev) => {
      const nextState = typeof updaterFn === 'function' ? updaterFn(prev) : updaterFn;
      const stamped = { ...nextState, lastUpdated: Date.now() };

      if (saveToHistory) {
        setHistory((prevHist) => {
          const updated = [...prevHist.slice(-39), prev];
          try {
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
          } catch (e) {}
          return updated;
        });
      }

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
      } catch (e) {}

      channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: stamped });
      return stamped;
    });
  }, []);

  // Clean Hard Reset (fixes stale localStorage/history/LED desync)
  const performHardResetAndSetup = useCallback(
    (newMatchConfig = null, openSetup = false) => {
      const freshMatch = createInitialMatchState(newMatchConfig || {});
      setHistory([]);
      try {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(freshMatch));
      } catch (e) {}

      setMatchState(freshMatch);
      channelRef.current?.postMessage({ type: 'HARD_RESET', payload: freshMatch });
      channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: freshMatch });

      if (openSetup) setIsSetupOpen(true);
      showToast('Match hard-reset & synced to LED screen');
    },
    [showToast]
  );

  useEffect(() => {
    if (!matchState.activeBanner) return;
    if (bannerTimeoutRef.current) clearTimeout(bannerTimeoutRef.current);
    bannerTimeoutRef.current = setTimeout(() => {
      commitMatchUpdate((prev) => ({ ...prev, activeBanner: null }), false);
    }, 3200);
    return () => clearTimeout(bannerTimeoutRef.current);
  }, [matchState.activeBanner, commitMatchUpdate]);

  const isLeagueStage = matchState.stage === 'LEAGUE';
  const currentOverNumber = Math.floor(matchState.legalBalls / 6) + 1;
  const isPowerPlay =
    matchState.stage !== 'SUPER_OVER' &&
    currentOverNumber === 3 &&
    matchState.legalBalls < matchState.totalOvers * 6;

  // Star Player helper: doubles runs (capped at 4), then adds overthrows without doubling
  const computeStarPlayerRuns = (batRuns, overthrows = 0) => {
    const doubled = Math.min(4, batRuns * 2);
    return {
      effectiveBatRuns: doubled,
      totalRuns: doubled + Math.max(0, overthrows),
    };
  };

  const recordBall = useCallback(
    ({
      runsScored = 0,
      overthrowRuns = 0,
      extraType = null, // null | 'wide' | 'noball' | 'bye'
      isWicket = false,
      wicketKind = 'CAUGHT', // 'CAUGHT' | 'BOWLED' | 'STUMPED' | 'RUN_OUT' | 'RETIRED_HURT'
      outBatterRole = 'striker', // 'striker' | 'nonStriker'
    }) => {
      if (matchState.matchResult) {
        showToast('Match finished — click "Setup Next Match" to start a new game.');
        return;
      }

      if (runsScored === 6) {
        showToast('Rule 4: Sixes are NOT allowed in GSB Premier League!');
        return;
      }

      if (!canPlayerBowl(matchState.bowlingTeam, matchState.bowler.name)) {
        showToast(`${matchState.bowler.name} is not an allowed bowler for ${matchState.bowlingTeam}!`);
        return;
      }

      commitMatchUpdate((prev) => {
        const isRetiredHurt = isWicket && wicketKind === 'RETIRED_HURT';
        const isWide = extraType === 'wide';
        const isNoBall = extraType === 'noball'; // NO FREE HIT per Rule 11
        const isBye = extraType === 'bye';
        const isLegalDelivery = !isWide && !isNoBall && !isRetiredHurt;

        const isStarActive =
          prev.stage === 'LEAGUE' &&
          prev.starPlayer &&
          prev.striker.name === prev.starPlayer &&
          !prev.starPlayerRetired &&
          !isWide &&
          !isBye &&
          !isRetiredHurt;

        let effectiveBatRuns = runsScored;
        let totalBallRuns = runsScored + (isWide || isNoBall ? 1 : 0) + overthrowRuns;

        if (isStarActive && runsScored > 0 && wicketKind !== 'RUN_OUT') {
          const calc = computeStarPlayerRuns(runsScored, overthrowRuns);
          effectiveBatRuns = calc.effectiveBatRuns;
          totalBallRuns = calc.totalRuns + (isNoBall ? 1 : 0);
        }

        const newRuns = prev.runs + totalBallRuns;
        const countsAsTeamWicket = isWicket && !isRetiredHurt;
        const newWickets = countsAsTeamWicket ? prev.wickets + 1 : prev.wickets;
        const newLegalBalls = isLegalDelivery ? prev.legalBalls + 1 : prev.legalBalls;

        const newExtras = { ...prev.extras };
        if (isWide) newExtras.wides += totalBallRuns;
        if (isNoBall) newExtras.noBalls += 1;
        if (isBye) newExtras.byes += runsScored + overthrowRuns;

        const batterRunsToAdd = !isWide && !isBye && !isRetiredHurt ? effectiveBatRuns : 0;
        const batterBallsToAdd = !isWide && !isRetiredHurt ? 1 : 0;

        let updatedStriker = {
          ...prev.striker,
          runs: prev.striker.runs + batterRunsToAdd,
          balls: prev.striker.balls + batterBallsToAdd,
          fours: prev.striker.fours + (batterRunsToAdd === 4 ? 1 : 0),
        };
        let updatedNonStriker = { ...prev.nonStriker };

        const bowlerRunsConceded = isBye ? 0 : totalBallRuns;
        const bowlerWickets =
          countsAsTeamWicket && wicketKind !== 'RUN_OUT' ? 1 : 0;
        const updatedBowler = {
          ...prev.bowler,
          legalBalls: isLegalDelivery ? prev.bowler.legalBalls + 1 : prev.bowler.legalBalls,
          runs: prev.bowler.runs + bowlerRunsConceded,
          wickets: prev.bowler.wickets + bowlerWickets,
        };

        const updatedBowlerOversMap = {
          ...prev.bowlerOversMap,
          [prev.bowler.name]:
            (prev.bowlerOversMap[prev.bowler.name] || 0) + (isLegalDelivery ? 1 : 0),
        };

        // Update persistent bowling scorecard for current innings
        const prevBowlCard = prev.bowlingScorecard?.[prev.bowler.name] || {
          name: prev.bowler.name,
          legalBalls: 0,
          runs: 0,
          wickets: 0,
        };
        const updatedBowlingScorecard = {
          ...(prev.bowlingScorecard || {}),
          [prev.bowler.name]: {
            name: prev.bowler.name,
            legalBalls: prevBowlCard.legalBalls + (isLegalDelivery ? 1 : 0),
            runs: prevBowlCard.runs + bowlerRunsConceded,
            wickets: prevBowlCard.wickets + bowlerWickets,
          },
        };

        let label = `${totalBallRuns}`;
        let ballType = 'run';
        if (isRetiredHurt) {
          label = 'RH';
          ballType = 'wide';
        } else if (isWicket) {
          label =
            wicketKind === 'RUN_OUT' && runsScored > 0
              ? `W+${runsScored}`
              : 'W';
          ballType = 'wicket';
        } else if (isWide) {
          label = runsScored > 0 ? `WD+${runsScored}` : 'WD';
          ballType = 'wide';
        } else if (isNoBall) {
          label = runsScored > 0 ? `NB+${effectiveBatRuns}` : 'NB';
          ballType = 'noball';
        } else if (isBye) {
          label = `B+${runsScored}`;
          ballType = 'wide';
        } else if (isStarActive && runsScored > 0) {
          label = `${effectiveBatRuns}★`;
          ballType = 'four';
        } else if (effectiveBatRuns === 4) {
          label = '4';
          ballType = 'four';
        } else if (runsScored === 0) {
          label = '0';
          ballType = 'dot';
        }

        const ballEntry = { label, type: ballType, runs: totalBallRuns, isLegal: isLegalDelivery };

        // Rotate strike on odd physical runs completed
        if (runsScored % 2 === 1) {
          const temp = updatedStriker;
          updatedStriker = updatedNonStriker;
          updatedNonStriker = temp;
        }

        const updatedCurrentOver = isRetiredHurt
          ? prev.currentOverBalls
          : [...prev.currentOverBalls, ballEntry];
        const legalInOver = updatedCurrentOver.filter((b) => b.isLegal).length;
        const isOverComplete = isLegalDelivery && legalInOver === 6;

        let finalCurrentOver = updatedCurrentOver;
        let finalRecentOvers = prev.recentOversSummary;

        if (isOverComplete) {
          const temp = updatedStriker;
          updatedStriker = updatedNonStriker;
          updatedNonStriker = temp;
          finalRecentOvers = [
            ...prev.recentOversSummary,
            {
              overNum: Math.floor(newLegalBalls / 6),
              bowler: prev.bowler.name,
              runs: updatedCurrentOver.reduce((s, b) => s + b.runs, 0),
              wickets: updatedCurrentOver.filter((b) => b.type === 'wicket').length,
              balls: updatedCurrentOver,
            },
          ];
          finalCurrentOver = [];
        }

        // Track dismissed vs retired hurt batters
        const outBatterObj =
          outBatterRole === 'nonStriker' ? updatedNonStriker : updatedStriker;
        const dismissedBatters = countsAsTeamWicket
          ? [...prev.dismissedBatters, outBatterObj.name]
          : prev.dismissedBatters;
        const retiredHurtBatters = isRetiredHurt
          ? [...prev.retiredHurtBatters, outBatterObj.name]
          : prev.retiredHurtBatters;

        // Update persistent batting scorecard for current innings
        const updatedBattingScorecard = (prev.battingScorecard || []).map((entry) => {
          let updated = { ...entry };
          if (entry.name === prev.striker.name) {
            updated.runs += batterRunsToAdd;
            updated.balls += batterBallsToAdd;
            updated.fours += batterRunsToAdd === 4 ? 1 : 0;
          }
          if (isWicket && entry.name === outBatterObj.name) {
            updated.status = isRetiredHurt
              ? 'retired hurt'
              : wicketKind === 'RUN_OUT'
              ? 'run out'
              : `${wicketKind.toLowerCase()} b ${prev.bowler.name}`;
          }
          return updated;
        });

        // Check chase completion or innings end
        let matchResult = prev.matchResult;
        const maxBalls = prev.totalOvers * 6;
        const isFirstInningsComplete =
          prev.innings === 1 && (newLegalBalls >= maxBalls || newWickets >= 10);

        if (prev.innings === 2 && prev.targetScore && newRuns >= prev.targetScore) {
          const wktsLeft = Math.max(1, 10 - newWickets);
          matchResult = {
            winner: prev.battingTeam,
            summary: `${prev.battingTeam} won by ${wktsLeft} wicket${wktsLeft === 1 ? '' : 's'}`,
          };
        } else if (
          prev.innings === 2 &&
          (newLegalBalls >= maxBalls || newWickets >= 10)
        ) {
          if (newRuns === prev.targetScore - 1) {
            matchResult = {
              winner: 'TIE',
              summary: 'Match Tied! Super Over required (Rule 7.2)',
            };
          } else {
            const margin = prev.targetScore - 1 - newRuns;
            matchResult = {
              winner: prev.bowlingTeam,
              summary: `${prev.bowlingTeam} won by ${margin} run${margin === 1 ? '' : 's'}`,
            };
          }
        }

        if (
          (isFirstInningsComplete || matchResult) &&
          !isOverComplete &&
          updatedCurrentOver.length > 0
        ) {
          finalRecentOvers = [
            ...prev.recentOversSummary,
            {
              overNum: Math.floor(newLegalBalls / 6) + (newLegalBalls % 6 > 0 ? 1 : 0),
              bowler: prev.bowler.name,
              runs: updatedCurrentOver.reduce((s, b) => s + b.runs, 0),
              wickets: updatedCurrentOver.filter((b) => b.type === 'wicket').length,
              balls: updatedCurrentOver,
            },
          ];
          finalCurrentOver = [];
        }

        let activeBanner = null;
        if (matchResult) {
          activeBanner = {
            id: Date.now(),
            title: matchResult.winner === 'TIE' ? 'MATCH TIED!' : `${matchResult.winner} WIN!`,
            subtitle: matchResult.summary,
            theme: 'six',
          };
        } else if (isFirstInningsComplete) {
          activeBanner = {
            id: Date.now(),
            title: 'INNINGS BREAK!',
            subtitle: `${prev.bowlingTeam} need ${newRuns + 1} runs in ${prev.totalOvers} overs`,
            theme: 'four',
          };
        } else if (isRetiredHurt) {
          activeBanner = {
            id: Date.now(),
            title: 'RETIRED HURT',
            subtitle: `${outBatterObj.name} retired hurt`,
            theme: 'alert',
          };
        } else if (isWicket) {
          activeBanner = {
            id: Date.now(),
            title: 'WICKET!',
            subtitle: `${outBatterObj.name} • ${wicketKind}`,
            theme: 'wicket',
          };
        } else if (effectiveBatRuns === 4) {
          activeBanner = {
            id: Date.now(),
            title: isStarActive ? 'STAR PLAYER 4!' : 'BOUNDARY FOUR!',
            subtitle: `${prev.striker.name} (+${effectiveBatRuns} runs)`,
            theme: 'four',
          };
        }

        // Handle 1st innings completion -> automatic side switch setup modal
        if (isFirstInningsComplete) {
          const nextBatTeam = prev.bowlingTeam;
          const nextBowlTeam = prev.battingTeam;
          const nextBatSquad = TOURNAMENT_TEAMS[nextBatTeam]?.players || [];
          const nextBowlAllowed = getAllowedBowlers(nextBowlTeam);

          setTimeout(() => {
            setInnings2Striker(nextBatSquad[0]?.name || '');
            setInnings2NonStriker(nextBatSquad[1]?.name || '');
            setInnings2Bowler(nextBowlAllowed[0]?.name || '');
            setInnings2StarPlayer('');
            setInnings2RotatingOpener('');
            setPendingActionModal({
              type: 'innings_break',
              firstInningsTeam: prev.battingTeam,
              firstInningsScore: `${newRuns}/${newWickets}`,
              target: newRuns + 1,
              nextBattingTeam: nextBatTeam,
              nextBowlingTeam: nextBowlTeam,
            });
          }, 150);
        } else if (!matchResult && isWicket && newWickets < 10) {
          const teamSquad = TOURNAMENT_TEAMS[prev.battingTeam]?.players || [];
          const unavailable = new Set([
            ...dismissedBatters,
            updatedStriker.name,
            updatedNonStriker.name,
          ]);
          const firstAvail =
            teamSquad.find((p) => !unavailable.has(p.name))?.name || '';
          const availBowlers = getAllowedBowlers(prev.bowlingTeam);
          const nextBowl =
            availBowlers.find((b) => b.name !== prev.bowler.name)?.name ||
            availBowlers[0]?.name ||
            '';

          // Rule 12 automatic default: non-runout wicket on last ball of over puts incoming at non-striker
          const autoDefaultStrike =
            isOverComplete && wicketKind !== 'RUN_OUT' && !isRetiredHurt
              ? 'existing'
              : 'incoming';

          setTimeout(() => {
            setNextPlayerInput(firstAvail);
            setNextBowlerInput(nextBowl);
            setIncomingStrikeChoice(autoDefaultStrike);
            setPendingActionModal({
              type: 'select_new_batter',
              reason: isRetiredHurt ? 'Retired Hurt' : wicketKind,
              replacedSlot: outBatterRole,
              isOverComplete,
            });
          }, 120);
        } else if (!matchResult && isOverComplete && newLegalBalls < maxBalls) {
          const availBowlers = getAllowedBowlers(prev.bowlingTeam);
          const nextBowl =
            availBowlers.find((b) => b.name !== prev.bowler.name)?.name ||
            availBowlers[0]?.name ||
            '';
          setTimeout(() => {
            setNextBowlerInput(nextBowl);
            setPendingActionModal({ type: 'over_complete' });
          }, 120);
        }

        return {
          ...prev,
          runs: newRuns,
          wickets: newWickets,
          legalBalls: newLegalBalls,
          extras: newExtras,
          striker: updatedStriker,
          nonStriker: updatedNonStriker,
          dismissedBatters,
          retiredHurtBatters,
          battingScorecard: updatedBattingScorecard,
          bowlingScorecard: updatedBowlingScorecard,
          bowler: updatedBowler,
          bowlerOversMap: updatedBowlerOversMap,
          currentOverBalls: finalCurrentOver,
          recentOversSummary: finalRecentOvers,
          starPlayerEverBatted: prev.starPlayerEverBatted || isStarActive,
          matchResult,
          activeBanner,
        };
      }, true);
    },
    [commitMatchUpdate, matchState, showToast]
  );

  // Retire Star Player after 1 over (Rule 8.5) and immediately prompt for New Batter
  const retireStarPlayer = () => {
    if (!matchState.starPlayer || matchState.starPlayerRetired) return;
    const starSlot =
      matchState.striker.name === matchState.starPlayer
        ? 'striker'
        : matchState.nonStriker.name === matchState.starPlayer
        ? 'nonStriker'
        : 'striker';

    const teamSquad = TOURNAMENT_TEAMS[matchState.battingTeam]?.players || [];
    const unavailable = new Set([
      ...matchState.dismissedBatters,
      matchState.striker.name,
      matchState.nonStriker.name,
    ]);
    const firstAvail =
      teamSquad.find((p) => !unavailable.has(p.name))?.name || '';

    commitMatchUpdate((prev) => ({
      ...prev,
      starPlayerRetired: true,
      retiredHurtBatters: [...prev.retiredHurtBatters, prev.starPlayer],
      battingScorecard: (prev.battingScorecard || []).map((entry) =>
        entry.name === prev.starPlayer
          ? { ...entry, status: 'retired (star rule 8.5)' }
          : entry
      ),
      activeBanner: {
        id: Date.now(),
        title: 'STAR PLAYER RETIRED',
        subtitle: `${prev.starPlayer} retired (Rule 8.5)`,
        theme: 'alert',
      },
    }));

    setNextPlayerInput(firstAvail);
    setIncomingStrikeChoice('incoming');
    setPendingActionModal({
      type: 'select_new_batter',
      reason: 'Star Player Retired (Rule 8.5)',
      replacedSlot: starSlot,
      isOverComplete: false,
    });
  };

  // Automatically award 2 points to the winner in League matches when match ends
  useEffect(() => {
    if (
      !matchState.matchResult ||
      matchState.matchResult.winner === 'TIE' ||
      matchState.stage !== 'LEAGUE'
    ) {
      return;
    }

    const matchKey = `${matchState.matchNumber}_${matchState.battingTeam}_${matchState.bowlingTeam}_${matchState.matchResult.summary}`;
    if (autoPointsAwardedRef.current === matchKey) return;
    autoPointsAwardedRef.current = matchKey;

    const winnerCode = matchState.matchResult.winner;
    const loserCode =
      winnerCode === matchState.battingTeam ? matchState.bowlingTeam : matchState.battingTeam;

    const nextT = {
      ...tournament,
      standings: { ...tournament.standings },
      completedMatches: [
        ...tournament.completedMatches,
        {
          matchNo: matchState.matchNumber,
          battingTeam: matchState.battingTeam,
          bowlingTeam: matchState.bowlingTeam,
          score: `${matchState.runs}/${matchState.wickets}`,
          winner: winnerCode,
          resultSummary: matchState.matchResult.summary,
        },
      ],
    };

    const w = { ...nextT.standings[winnerCode] };
    const l = { ...nextT.standings[loserCode] };
    w.played += 1;
    w.won += 1;
    w.points += 2;
    w.runsFor += matchState.runs;
    w.ballsBowled += matchState.legalBalls;

    l.played += 1;
    l.lost += 1;
    l.runsAgainst += matchState.runs;
    l.ballsFaced += matchState.legalBalls;

    nextT.standings[winnerCode] = w;
    nextT.standings[loserCode] = l;
    persistTournament(nextT);
    showToast(`${matchState.matchResult.summary} (+2 pts added to ${winnerCode})`);
  }, [matchState, tournament, persistTournament, showToast]);

  // Keyboard shortcuts (0-4, W, D, N, Z, S)
  useEffect(() => {
    if (viewMode !== 'scorer') return;
    const onKey = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || isSetupOpen || pendingActionModal) {
        return;
      }
      const k = e.key.toLowerCase();
      if (['0', '1', '2', '3', '4'].includes(k)) {
        e.preventDefault();
        if (matchState.starPlayer && matchState.striker.name === matchState.starPlayer && !matchState.starPlayerRetired && parseInt(k, 10) > 0) {
          setPendingActionModal({ type: 'star_overthrow', runsScored: parseInt(k, 10) });
          setOverthrowRunsInput(0);
        } else {
          recordBall({ runsScored: parseInt(k, 10) });
        }
      } else if (k === '6') {
        e.preventDefault();
        showToast('Rule 4: Sixes are NOT allowed!');
      } else if (k === 'w') {
        e.preventDefault();
        setWicketMode('CAUGHT');
        setRunOutRuns(0);
        setRunOutTarget('striker');
        setPendingActionModal({ type: 'wicket_options' });
      } else if (k === 'd') {
        e.preventDefault();
        setExtraRunsInput(0);
        setPendingActionModal({ type: 'extra_runs', extraType: 'wide' });
      } else if (k === 'n') {
        e.preventDefault();
        setExtraRunsInput(0);
        setPendingActionModal({ type: 'extra_runs', extraType: 'noball' });
      } else if (k === 's') {
        e.preventDefault();
        commitMatchUpdate((p) => ({ ...p, striker: p.nonStriker, nonStriker: p.striker }));
      } else if (k === 'z') {
        e.preventDefault();
        if (history.length > 0) {
          const prev = history[history.length - 1];
          setHistory((h) => h.slice(0, -1));
          commitMatchUpdate({ ...prev, activeBanner: null }, false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [viewMode, isSetupOpen, pendingActionModal, matchState, history, recordBall, commitMatchUpdate, showToast]);

  if (viewMode === 'screen') {
    return (
      <BigScreenDisplay
        match={matchState}
        isPowerPlay={isPowerPlay}
        onExitToScorer={() => setViewMode('scorer')}
      />
    );
  }

  const allowedBowlers = getAllowedBowlers(matchState.bowlingTeam);
  const maxBowlerOvers = getBowlerMaxOvers(matchState.totalOvers);
  const sortedStandings = Object.values(tournament.standings).sort((a, b) => {
    if (a.manualRankOverride && b.manualRankOverride) return a.manualRankOverride - b.manualRankOverride;
    if (b.points !== a.points) return b.points - a.points;
    return b.runsFor - a.runsFor;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg text-white">
              GSB Premier League Thekkatte Kumbhashi (2026-27)
            </h1>
            <p className="text-xs text-slate-400">
              {matchState.matchTitle} • {matchState.stage} • {matchState.totalOvers} Overs (No Sixes)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex">
            {['scorer', 'scorecard', 'points', 'rules'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                  activeTab === tab ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                {tab === 'scorer'
                  ? 'Scorer'
                  : tab === 'scorecard'
                  ? 'Scorecard'
                  : tab === 'points'
                  ? 'Points Table'
                  : 'Rules & Bracket'}
              </button>
            ))}
          </div>

          <button
            onClick={() => setViewMode('screen')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs cursor-pointer"
          >
            <Tv className="w-4 h-4" />
            LED Screen
          </button>

          <button
            onClick={() => setIsLotteryOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 font-bold text-xs border border-indigo-500/40 cursor-pointer"
          >
            Team Order (1–5)
          </button>

          <button
            onClick={() => setIsSetupOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            Setup Next Match
          </button>

          <button
            onClick={() => performHardResetAndSetup(null, true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 font-bold text-xs border border-rose-500/40 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Hard Reset
          </button>
        </div>
      </header>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 border border-amber-400/50 text-white px-4 py-3 rounded-xl shadow-2xl text-sm font-semibold">
          {toastMessage}
        </div>
      )}

      {activeTab === 'scorer' && (
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Score, Power Play, Star Player, Bowler Quota */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-extrabold uppercase text-emerald-400">
                  {matchState.battingTeam} vs {matchState.bowlingTeam}
                </span>
                {isPowerPlay && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-slate-950 animate-pulse">
                    OVER 3 POWER PLAY
                  </span>
                )}
              </div>

              <div className="flex items-baseline justify-between">
                <div className="text-5xl font-black text-white">
                  {matchState.runs}
                  <span className="text-slate-500 mx-1">/</span>
                  <span className="text-amber-400">{matchState.wickets}</span>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold">
                    {formatOvers(matchState.legalBalls)} / {matchState.totalOvers} ov
                  </div>
                  <div className="text-xs text-emerald-400 font-bold">
                    CRR: {calculateRunRate(matchState.runs, matchState.legalBalls)}
                  </div>
                </div>
              </div>

              {matchState.matchResult && (
                <div className="mt-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/50">
                  <div className="text-sm font-black text-emerald-300">
                    🏆 {matchState.matchResult.summary}
                    {isLeagueStage && matchState.matchResult.winner !== 'TIE'
                      ? ' • +2 Points Added'
                      : ''}
                  </div>
                </div>
              )}
            </div>

            {/* Star Player & Crease */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-400">
                  {isLeagueStage
                    ? `Star Player: ${matchState.starPlayer || 'None'} ${matchState.starPlayerRetired ? '(Retired)' : ''}`
                    : 'Star Player Disabled (Knockout/Super Over)'}
                </span>
                {isLeagueStage && matchState.starPlayer && !matchState.starPlayerRetired && (
                  <button
                    onClick={retireStarPlayer}
                    className="text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 cursor-pointer"
                  >
                    Retire Star Player
                  </button>
                )}
              </div>

              <div className="bg-slate-950 border-l-4 border-emerald-500 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <div className="font-bold text-white">
                    {matchState.striker.name} *
                    {isLeagueStage &&
                      matchState.striker.name === matchState.starPlayer &&
                      !matchState.starPlayerRetired && (
                        <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black">
                          STAR 2x (CAP 4)
                        </span>
                      )}
                  </div>
                  <div className="text-xs text-slate-400">
                    4s: {matchState.striker.fours} • SR:{' '}
                    {calculateStrikeRate(matchState.striker.runs, matchState.striker.balls)}
                  </div>
                </div>
                <div className="text-2xl font-black text-white">
                  {matchState.striker.runs}{' '}
                  <span className="text-xs text-slate-400">({matchState.striker.balls})</span>
                </div>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                <div>
                  <div className="font-bold text-slate-200">{matchState.nonStriker.name}</div>
                  <div className="text-xs text-slate-500">
                    4s: {matchState.nonStriker.fours} • SR:{' '}
                    {calculateStrikeRate(matchState.nonStriker.runs, matchState.nonStriker.balls)}
                  </div>
                </div>
                <div className="text-xl font-black text-slate-200">
                  {matchState.nonStriker.runs}{' '}
                  <span className="text-xs text-slate-400">({matchState.nonStriker.balls})</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] uppercase font-bold text-amber-400">
                    Current Bowler (Max {maxBowlerOvers} ov)
                  </div>
                  <div className="font-bold text-white">
                    {matchState.bowler.name} — {matchState.bowler.wickets}-{matchState.bowler.runs} (
                    {formatOvers(matchState.bowler.legalBalls)} ov)
                  </div>
                </div>
                <button
                  onClick={() => {
                    setNextBowlerInput(matchState.bowler.name);
                    setPendingActionModal({ type: 'over_complete' });
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                >
                  Change Bowler
                </button>
              </div>
            </div>
          </div>

          {/* Right: Ball-by-Ball Scoring Keypad */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase text-slate-400">
                  Runs (No Sixes Allowed — Rule 4)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() =>
                      commitMatchUpdate((p) => ({
                        ...p,
                        striker: p.nonStriker,
                        nonStriker: p.striker,
                      }))
                    }
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    Swap Strike (S)
                  </button>
                  <button
                    disabled={history.length === 0}
                    onClick={() => {
                      if (history.length === 0) return;
                      const prev = history[history.length - 1];
                      setHistory((h) => h.slice(0, -1));
                      commitMatchUpdate({ ...prev, activeBanner: null }, false);
                      showToast('Last ball undone');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 text-xs font-bold text-amber-300 border border-amber-500/40 cursor-pointer"
                  >
                    Undo (Z)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-5 gap-3">
                {[0, 1, 2, 3, 4].map((runs) => (
                  <button
                    key={runs}
                    onClick={() => {
                      if (
                        isLeagueStage &&
                        matchState.starPlayer &&
                        matchState.striker.name === matchState.starPlayer &&
                        !matchState.starPlayerRetired &&
                        runs > 0
                      ) {
                        setPendingActionModal({ type: 'star_overthrow', runsScored: runs });
                        setOverthrowRunsInput(0);
                      } else {
                        recordBall({ runsScored: runs });
                      }
                    }}
                    className={`h-20 rounded-2xl font-black text-3xl border transition-transform active:scale-95 cursor-pointer ${
                      runs === 4
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-300'
                        : 'bg-slate-950 hover:bg-slate-800 text-white border-slate-800'
                    }`}
                  >
                    {runs}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <button
                  onClick={() => {
                    setExtraRunsInput(0);
                    setPendingActionModal({ type: 'extra_runs', extraType: 'wide' });
                  }}
                  className="py-4 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-black text-sm cursor-pointer"
                >
                  WIDE
                </button>
                <button
                  onClick={() => {
                    setExtraRunsInput(0);
                    setPendingActionModal({ type: 'extra_runs', extraType: 'noball' });
                  }}
                  className="py-4 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-black text-sm cursor-pointer"
                >
                  NO BALL
                </button>
                <button
                  onClick={() => {
                    setExtraRunsInput(1);
                    setPendingActionModal({ type: 'extra_runs', extraType: 'bye' });
                  }}
                  className="py-4 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-black text-sm cursor-pointer"
                >
                  BYE
                </button>
                <button
                  onClick={() => {
                    setWicketMode('CAUGHT');
                    setRunOutRuns(0);
                    setRunOutTarget('striker');
                    setPendingActionModal({ type: 'wicket_options' });
                  }}
                  className="py-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm cursor-pointer"
                >
                  WICKET / OUT (W)
                </button>
              </div>
            </div>

            {/* This Over Timeline */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="text-xs font-black uppercase text-slate-400">
                Current Over ({currentOverNumber} of {matchState.totalOvers})
              </div>
              <div className="flex items-center gap-2 flex-wrap min-h-[2.5rem]">
                {matchState.currentOverBalls.length === 0 ? (
                  <span className="text-xs text-slate-500">Ready for first delivery...</span>
                ) : (
                  matchState.currentOverBalls.map((b, i) => <BallPill key={i} ball={b} size="md" />)
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {activeTab === 'scorecard' && (() => {
        const hasFirstInnings = Boolean(matchState.firstInningsSummary);
        const showFirst = hasFirstInnings && scorecardInningsView === 'first';
        const viewData = showFirst
          ? matchState.firstInningsSummary
          : {
              team: matchState.battingTeam,
              bowlingTeam: matchState.bowlingTeam,
              runs: matchState.runs,
              wickets: matchState.wickets,
              overs: formatOvers(matchState.legalBalls),
              extras: matchState.extras,
              battingScorecard: matchState.battingScorecard || [],
              bowlingScorecard: matchState.bowlingScorecard || {},
              recentOversSummary: matchState.recentOversSummary || [],
              currentOverBalls: matchState.currentOverBalls || [],
              currentBowler: matchState.bowler?.name,
            };

        const allOversLog = [
          ...(viewData.recentOversSummary || []),
          ...(!showFirst && viewData.currentOverBalls?.length > 0
            ? [
                {
                  overNum: (viewData.recentOversSummary?.length || 0) + 1,
                  bowler: viewData.currentBowler,
                  runs: viewData.currentOverBalls.reduce((s, b) => s + b.runs, 0),
                  wickets: viewData.currentOverBalls.filter((b) => b.type === 'wicket').length,
                  balls: viewData.currentOverBalls,
                  inProgress: true,
                },
              ]
            : []),
        ];

        const totalExtrasCount =
          (viewData.extras?.wides || 0) +
          (viewData.extras?.noBalls || 0) +
          (viewData.extras?.byes || 0) +
          (viewData.extras?.legByes || 0);

        return (
          <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
            {matchState.matchResult && (
              <div className="bg-emerald-500/15 border border-emerald-400/50 rounded-2xl p-4 flex items-center justify-between">
                <div className="text-base sm:text-lg font-black text-emerald-300">
                  🏆 {matchState.matchResult.summary}
                </div>
                {isLeagueStage && matchState.matchResult.winner !== 'TIE' && (
                  <span className="text-xs font-black px-3 py-1 rounded-full bg-emerald-500 text-slate-950">
                    +2 PTS AWARDED
                  </span>
                )}
              </div>
            )}

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-white">
                  Match Scorecard — {viewData.team} ({viewData.runs}/{viewData.wickets} in{' '}
                  {viewData.overs} ov)
                </h2>
                <p className="text-xs text-slate-400">
                  Extras: {totalExtrasCount} (WD {viewData.extras?.wides || 0}, NB{' '}
                  {viewData.extras?.noBalls || 0}, B {viewData.extras?.byes || 0})
                </p>
              </div>
              {hasFirstInnings && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setScorecardInningsView('first')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      showFirst
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    1st Innings ({matchState.firstInningsSummary.team})
                  </button>
                  <button
                    onClick={() => setScorecardInningsView('current')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                      !showFirst
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    2nd Innings ({matchState.battingTeam})
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Batting Table */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-black uppercase text-emerald-400 mb-3">
                  Batting — {viewData.team}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2">Batter</th>
                        <th className="py-2">Status</th>
                        <th className="py-2 text-right">R</th>
                        <th className="py-2 text-right">B</th>
                        <th className="py-2 text-right">4s</th>
                        <th className="py-2 text-right">SR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {(viewData.battingScorecard || []).map((b, i) => (
                        <tr key={`${b.name}-${i}`}>
                          <td className="py-2.5 font-bold text-white">
                            {b.name}
                            {!showFirst &&
                              (b.name === matchState.striker.name ||
                                b.name === matchState.nonStriker.name) &&
                              b.status === 'not out' && (
                                <span className="ml-1.5 text-emerald-400 font-black">*</span>
                              )}
                          </td>
                          <td className="py-2.5 text-xs text-slate-400">{b.status}</td>
                          <td className="py-2.5 text-right font-black text-white">{b.runs}</td>
                          <td className="py-2.5 text-right text-slate-300">{b.balls}</td>
                          <td className="py-2.5 text-right text-slate-300">{b.fours}</td>
                          <td className="py-2.5 text-right text-slate-400">
                            {calculateStrikeRate(b.runs, b.balls)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bowling Table */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <h3 className="text-sm font-black uppercase text-amber-400 mb-3">
                  Bowling — {viewData.bowlingTeam || matchState.bowlingTeam}
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2">Bowler</th>
                        <th className="py-2 text-right">O</th>
                        <th className="py-2 text-right">R</th>
                        <th className="py-2 text-right">W</th>
                        <th className="py-2 text-right">Econ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {Object.values(viewData.bowlingScorecard || {}).map((bw) => (
                        <tr key={bw.name}>
                          <td className="py-2.5 font-bold text-white">{bw.name}</td>
                          <td className="py-2.5 text-right text-slate-300">
                            {formatOvers(bw.legalBalls)}
                          </td>
                          <td className="py-2.5 text-right text-slate-300">{bw.runs}</td>
                          <td className="py-2.5 text-right font-black text-amber-400">
                            {bw.wickets}
                          </td>
                          <td className="py-2.5 text-right text-slate-400">
                            {calculateEconomy(bw.runs, bw.legalBalls)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Ball-by-Ball Over Breakdown */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-black uppercase text-white">
                Over-by-Over Ball Details & Runs
              </h3>
              {allOversLog.length === 0 ? (
                <p className="text-xs text-slate-500">No balls bowled yet in this innings.</p>
              ) : (
                <div className="space-y-3">
                  {allOversLog.map((ov) => (
                    <div
                      key={ov.overNum}
                      className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-[160px]">
                        <div className="text-xs font-black uppercase text-emerald-400">
                          Over {ov.overNum} {ov.inProgress ? '(In Progress)' : ''}
                        </div>
                        <div className="text-sm font-bold text-white">
                          Bowler: {ov.bowler || '—'}
                        </div>
                        <div className="text-xs text-amber-400 font-bold">
                          {ov.runs} runs • {ov.wickets} wkt
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {(ov.balls || []).map((b, idx) =>
                          typeof b === 'string' ? (
                            <span
                              key={idx}
                              className="px-2.5 py-1 rounded-lg bg-slate-800 text-xs font-black"
                            >
                              {b}
                            </span>
                          ) : (
                            <BallPill key={idx} ball={b} size="md" />
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        );
      })()}

      {activeTab === 'points' && (
        <main className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
            <h2 className="text-lg font-black text-white mb-4">
              League Standings (2 Pts Win • Tie-Breaker / Lot Override)
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Pos</th>
                    <th className="py-2">Team</th>
                    <th className="py-2">P</th>
                    <th className="py-2">W</th>
                    <th className="py-2">L</th>
                    <th className="py-2">Pts</th>
                    <th className="py-2">RF/RA</th>
                    <th className="py-2">Tie/Lot Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {sortedStandings.map((row, idx) => (
                    <tr key={row.code}>
                      <td className="py-3 font-black text-amber-400">{idx + 1}</td>
                      <td className="py-3 font-bold text-white">{row.code}</td>
                      <td className="py-3">{row.played}</td>
                      <td className="py-3 text-emerald-400 font-bold">{row.won}</td>
                      <td className="py-3 text-rose-400">{row.lost}</td>
                      <td className="py-3 font-black text-white">{row.points}</td>
                      <td className="py-3 text-slate-400">
                        {row.runsFor}/{row.runsAgainst}
                      </td>
                      <td className="py-3">
                        <input
                          type="number"
                          min="1"
                          max="5"
                          placeholder="Lot #"
                          value={row.manualRankOverride || ''}
                          onChange={(e) => {
                            const val = e.target.value ? parseInt(e.target.value, 10) : null;
                            persistTournament({
                              ...tournament,
                              standings: {
                                ...tournament.standings,
                                [row.code]: { ...row, manualRankOverride: val },
                              },
                            });
                          }}
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}

      {activeTab === 'rules' && (
        <main className="flex-1 max-w-5xl w-full mx-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 text-sm text-slate-300">
            <h3 className="text-base font-black text-emerald-400 mb-2">
              Playoff Bracket A: Unbeaten League Leader (Rule 7.3)
            </h3>
            <p>• 1st Place (Unbeaten): Direct entry to Final</p>
            <p>• Eliminator: 3rd vs 4th → Qualifier: 2nd vs Eliminator Winner</p>
            <p>• Final: 1st Place vs Qualifier Winner</p>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 text-sm text-slate-300">
            <h3 className="text-base font-black text-amber-400 mb-2">
              Playoff Bracket B: Standard 4-Team Qualifier (Rule 7.4)
            </h3>
            <p>• Qualifier 1: 1st vs 2nd (Winner → Final; Loser → Qualifier 2)</p>
            <p>• Eliminator 1: 3rd vs 4th (Winner → Qualifier 2)</p>
            <p>• Qualifier 2 → Final vs Qualifier 1 Winner</p>
          </div>
        </main>
      )}

      {/* Star Player Overthrow Prompt */}
      {pendingActionModal?.type === 'star_overthrow' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-amber-400">
              Star Player Hit {pendingActionModal.runsScored} (Doubled to{' '}
              {Math.min(4, pendingActionModal.runsScored * 2)})
            </h3>
            <p className="text-xs text-slate-400">
              Add optional overthrow runs (not doubled per Rule 8.2):
            </p>
            <input
              type="number"
              min="0"
              max="4"
              value={overthrowRunsInput}
              onChange={(e) => setOverthrowRunsInput(parseInt(e.target.value, 10) || 0)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
            />
            <div className="flex gap-2">
              <button
                onClick={() => {
                  recordBall({
                    runsScored: pendingActionModal.runsScored,
                    overthrowRuns: overthrowRunsInput,
                  });
                  setPendingActionModal(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-sm cursor-pointer"
              >
                Confirm
              </button>
              <button
                onClick={() => setPendingActionModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Extra Combos Modal: Numeric input for Wide, No Ball, Bye */}
      {pendingActionModal?.type === 'extra_runs' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const minVal = pendingActionModal.extraType === 'bye' ? 1 : 0;
              const safeRuns = Math.max(minVal, Math.min(4, parseInt(extraRunsInput, 10) || 0));
              recordBall({
                runsScored: safeRuns,
                extraType: pendingActionModal.extraType,
              });
              setPendingActionModal(null);
            }}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-sm w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white uppercase">
                {pendingActionModal.extraType === 'wide'
                  ? 'Wide Ball Runs'
                  : pendingActionModal.extraType === 'noball'
                  ? 'No Ball Runs'
                  : 'Bye Runs'}
              </h3>
              <button
                type="button"
                onClick={() => setPendingActionModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              {pendingActionModal.extraType === 'wide'
                ? '1 penalty run is added automatically. Enter additional runs (0–4):'
                : pendingActionModal.extraType === 'noball'
                ? '1 penalty run is added automatically. Enter runs scored off the ball (0–4):'
                : 'Enter bye runs completed (1–4):'}
            </p>
            <input
              type="number"
              autoFocus
              min={pendingActionModal.extraType === 'bye' ? 1 : 0}
              max="4"
              value={extraRunsInput}
              onChange={(e) => setExtraRunsInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-2xl font-black text-white text-center"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Confirm {pendingActionModal.extraType.toUpperCase()}
              </button>
              <button
                type="button"
                onClick={() => setPendingActionModal(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Wicket / Run-Out (1,2,3 runs) / Retired Hurt Modal */}
      {pendingActionModal?.type === 'wicket_options' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-rose-400 uppercase">
                Dismissal / Retired Hurt
              </h3>
              <button
                onClick={() => setPendingActionModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                { id: 'CAUGHT', label: 'Caught / Bowled / LBW' },
                { id: 'STUMPED', label: 'Stumped' },
                { id: 'RUN_OUT', label: 'Run Out (+ Runs)' },
                { id: 'RETIRED_HURT', label: 'Retired Hurt' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setWicketMode(opt.id)}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    wicketMode === opt.id
                      ? 'bg-rose-600 border-rose-400 text-white'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {wicketMode === 'RUN_OUT' && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">
                    Completed Runs Before Run Out (0, 1, 2, or 3)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((r) => (
                      <button
                        key={r}
                        onClick={() => setRunOutRuns(r)}
                        className={`py-2.5 rounded-xl font-black text-sm border cursor-pointer ${
                          runOutRuns === r
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-300'
                        }`}
                      >
                        {r} {r === 1 ? 'Run' : 'Runs'}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">
                    Which Batter Was Run Out?
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    <button
                      onClick={() => setRunOutTarget('striker')}
                      className={`p-2.5 rounded-xl border cursor-pointer ${
                        runOutTarget === 'striker'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      Striker ({matchState.striker.name})
                    </button>
                    <button
                      onClick={() => setRunOutTarget('nonStriker')}
                      className={`p-2.5 rounded-xl border cursor-pointer ${
                        runOutTarget === 'nonStriker'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      Non-Striker ({matchState.nonStriker.name})
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => {
                  recordBall({
                    runsScored: wicketMode === 'RUN_OUT' ? runOutRuns : 0,
                    isWicket: true,
                    wicketKind: wicketMode,
                    outBatterRole:
                      wicketMode === 'RUN_OUT' ? runOutTarget : 'striker',
                  });
                  setPendingActionModal(null);
                }}
                className="flex-1 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm cursor-pointer"
              >
                Confirm & Select New Batter
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select New Batter Modal (After Wicket, Retired Hurt, or Star Player Retired) */}
      {pendingActionModal?.type === 'select_new_batter' && (() => {
        const survivingBatterName =
          pendingActionModal.replacedSlot === 'nonStriker'
            ? matchState.striker.name
            : matchState.nonStriker.name;

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4">
              <h3 className="text-lg font-black text-emerald-400">
                Select Incoming Batter ({matchState.battingTeam})
              </h3>
              <p className="text-xs text-slate-400">
                Reason: <span className="text-white font-bold">{pendingActionModal.reason}</span>
              </p>

              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1">
                  Available Squad Batters
                </label>
                <select
                  value={nextPlayerInput}
                  onChange={(e) => setNextPlayerInput(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
                >
                  {(TOURNAMENT_TEAMS[matchState.battingTeam]?.players || [])
                    .filter(
                      (p) =>
                        !matchState.dismissedBatters.includes(p.name) &&
                        p.name !== matchState.striker.name &&
                        p.name !== matchState.nonStriker.name
                    )
                    .map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name} ({p.role})
                        {matchState.retiredHurtBatters.includes(p.name)
                          ? ' [Returning from Retired]'
                          : ''}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-amber-400 block mb-1">
                  Who Takes Strike Next Ball? (Auto-set by rule, override if needed)
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setIncomingStrikeChoice('incoming')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                      incomingStrikeChoice === 'incoming'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] uppercase opacity-80">New Batter On Strike</div>
                    <div className="truncate">{nextPlayerInput || 'Incoming'} *</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIncomingStrikeChoice('existing')}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                      incomingStrikeChoice === 'existing'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="text-[10px] uppercase opacity-80">Existing Batter On Strike</div>
                    <div className="truncate">{survivingBatterName} *</div>
                  </button>
                </div>
              </div>

              {pendingActionModal.isOverComplete && (
                <div>
                  <label className="text-xs font-bold text-amber-400 block mb-1">
                    Next Over Bowler (Allowed Bowlers Only)
                  </label>
                  <select
                    value={nextBowlerInput}
                    onChange={(e) => setNextBowlerInput(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
                  >
                    {allowedBowlers.map((b) => (
                      <option key={b.name} value={b.name}>
                        {b.name} ({b.role}) — {formatOvers(matchState.bowlerOversMap[b.name] || 0)} ov
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                onClick={() => {
                  if (!nextPlayerInput) return;
                  commitMatchUpdate((prev) => {
                    const newBatterObj = {
                      name: nextPlayerInput,
                      runs: 0,
                      balls: 0,
                      fours: 0,
                      sixes: 0,
                    };
                    const survivingBatterObj =
                      pendingActionModal.replacedSlot === 'nonStriker'
                        ? prev.striker
                        : prev.nonStriker;

                    const finalStriker =
                      incomingStrikeChoice === 'incoming' ? newBatterObj : survivingBatterObj;
                    const finalNonStriker =
                      incomingStrikeChoice === 'incoming' ? survivingBatterObj : newBatterObj;

                    const nextBowler =
                      pendingActionModal.isOverComplete && nextBowlerInput
                        ? {
                            name: nextBowlerInput,
                            legalBalls: prev.bowlerOversMap[nextBowlerInput] || 0,
                            runs: prev.bowlingScorecard?.[nextBowlerInput]?.runs || 0,
                            wickets: prev.bowlingScorecard?.[nextBowlerInput]?.wickets || 0,
                          }
                        : prev.bowler;

                    const existingCard = prev.battingScorecard || [];
                    const hasEntry = existingCard.some((e) => e.name === nextPlayerInput);
                    const updatedBattingCard = hasEntry
                      ? existingCard.map((e) =>
                          e.name === nextPlayerInput ? { ...e, status: 'not out' } : e
                        )
                      : [
                          ...existingCard,
                          {
                            name: nextPlayerInput,
                            runs: 0,
                            balls: 0,
                            fours: 0,
                            status: 'not out',
                          },
                        ];

                    return {
                      ...prev,
                      striker: finalStriker,
                      nonStriker: finalNonStriker,
                      battingScorecard: updatedBattingCard,
                      bowler: nextBowler,
                    };
                  }, false);
                  setPendingActionModal(null);
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Confirm Batter & Resume
              </button>
            </div>
          </div>
        );
      })()}

      {/* Automatic 1st Innings End -> 2nd Innings Side Change Modal */}
      {pendingActionModal?.type === 'innings_break' && (() => {
        const nextBatTeam = pendingActionModal.nextBattingTeam; // Team that bowled in 1st innings now BATS
        const nextBowlTeam = pendingActionModal.nextBowlingTeam; // Team that batted in 1st innings now BOWLS
        const nextBatSquad = TOURNAMENT_TEAMS[nextBatTeam]?.players || [];
        const nextBowlAllowed = getAllowedBowlers(nextBowlTeam);
        // Rule 8.3 & 8.6: Opponent (nextBowlTeam) picks 1 player from the batting team (nextBatTeam) as Star Player (once per league)
        const usedStarsForBatTeam = tournament.usedStarPlayers[nextBatTeam] || [];
        const usedRotForBatTeam = tournament.usedRotatingOpeners[nextBatTeam] || [];

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-amber-400/50 rounded-2xl max-w-lg w-full p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <div className="text-xs font-black uppercase text-amber-400">
                  1st Innings Complete ({pendingActionModal.firstInningsTeam}:{' '}
                  {pendingActionModal.firstInningsScore})
                </div>
                <h3 className="text-xl font-black text-white mt-1">
                  2nd Innings: {nextBatTeam} Batting • {nextBowlTeam} Bowling
                </h3>
                <p className="text-xs text-emerald-400 font-bold mt-0.5">
                  Target: {pendingActionModal.target} runs in {matchState.totalOvers} overs
                </p>
              </div>

              {matchState.stage === 'LEAGUE' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-amber-400 block mb-1">
                      Star Player from {nextBatTeam} (Picked by {nextBowlTeam})
                    </label>
                    <select
                      value={innings2StarPlayer}
                      onChange={(e) => {
                        const sp = e.target.value;
                        setInnings2StarPlayer(sp);
                        if (sp) setInnings2Striker(sp);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="">Select Star Player ({nextBatTeam})</option>
                      {nextBatSquad.map((p) => {
                        const used = usedStarsForBatTeam.includes(p.name);
                        return (
                          <option key={p.name} value={p.name} disabled={used}>
                            {p.name} {used ? '(Already Star Player)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-emerald-400 block mb-1">
                      Rotating Opener ({nextBatTeam})
                    </label>
                    <select
                      value={innings2RotatingOpener}
                      onChange={(e) => {
                        const ro = e.target.value;
                        setInnings2RotatingOpener(ro);
                        if (ro) setInnings2NonStriker(ro);
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      <option value="">Select Rotating Opener</option>
                      {nextBatSquad.map((p) => {
                        const used = usedRotForBatTeam.includes(p.name);
                        return (
                          <option key={p.name} value={p.name} disabled={used}>
                            {p.name} {used ? '(Used)' : ''}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">
                    Striker ({nextBatTeam} — Faces 1st Ball) *
                  </label>
                  <select
                    value={innings2Striker}
                    onChange={(e) => setInnings2Striker(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
                  >
                    {nextBatSquad.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">
                    Non-Striker ({nextBatTeam})
                  </label>
                  <select
                    value={innings2NonStriker}
                    onChange={(e) => setInnings2NonStriker(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
                  >
                    {nextBatSquad.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-amber-400 block mb-1">
                  Opening Bowler ({nextBowlTeam} — Allowed Bowlers Only)
                </label>
                <select
                  value={innings2Bowler}
                  onChange={(e) => setInnings2Bowler(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
                >
                  {nextBowlAllowed.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name} ({b.role})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={() => {
                  if (!innings2Striker || !innings2NonStriker || !innings2Bowler) return;
                  if (innings2Striker === innings2NonStriker) {
                    showToast('Striker and Non-Striker must be two different players!');
                    return;
                  }

                  if (matchState.stage === 'LEAGUE') {
                    const nextT = { ...tournament };
                    if (innings2StarPlayer) {
                      const prevStar = nextT.usedStarPlayers[nextBatTeam] || [];
                      if (!prevStar.includes(innings2StarPlayer)) {
                        nextT.usedStarPlayers = {
                          ...nextT.usedStarPlayers,
                          [nextBatTeam]: [...prevStar, innings2StarPlayer],
                        };
                      }
                    }
                    if (innings2RotatingOpener) {
                      const prevRot = nextT.usedRotatingOpeners[nextBatTeam] || [];
                      if (!prevRot.includes(innings2RotatingOpener)) {
                        nextT.usedRotatingOpeners = {
                          ...nextT.usedRotatingOpeners,
                          [nextBatTeam]: [...prevRot, innings2RotatingOpener],
                        };
                      }
                    }
                    persistTournament(nextT);
                  }

                  commitMatchUpdate(
                    (prev) => ({
                      ...prev,
                      innings: 2,
                      targetScore: pendingActionModal.target,
                      firstInningsSummary: {
                        team: prev.battingTeam,
                        bowlingTeam: prev.bowlingTeam,
                        runs: prev.runs,
                        wickets: prev.wickets,
                        overs: formatOvers(prev.legalBalls),
                        extras: prev.extras,
                        battingScorecard: prev.battingScorecard || [],
                        bowlingScorecard: prev.bowlingScorecard || {},
                        recentOversSummary:
                          prev.currentOverBalls.length > 0
                            ? [
                                ...prev.recentOversSummary,
                                {
                                  overNum: prev.recentOversSummary.length + 1,
                                  bowler: prev.bowler.name,
                                  runs: prev.currentOverBalls.reduce((s, b) => s + b.runs, 0),
                                  wickets: prev.currentOverBalls.filter((b) => b.type === 'wicket').length,
                                  balls: prev.currentOverBalls,
                                },
                              ]
                            : prev.recentOversSummary,
                      },
                      battingTeam: nextBatTeam,
                      bowlingTeam: nextBowlTeam,
                      runs: 0,
                      wickets: 0,
                      legalBalls: 0,
                      extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
                      striker: {
                        name: innings2Striker,
                        runs: 0,
                        balls: 0,
                        fours: 0,
                        sixes: 0,
                      },
                      nonStriker: {
                        name: innings2NonStriker,
                        runs: 0,
                        balls: 0,
                        fours: 0,
                        sixes: 0,
                      },
                      battingScorecard: [
                        {
                          name: innings2Striker,
                          runs: 0,
                          balls: 0,
                          fours: 0,
                          status: 'not out',
                        },
                        {
                          name: innings2NonStriker,
                          runs: 0,
                          balls: 0,
                          fours: 0,
                          status: 'not out',
                        },
                      ],
                      bowlingScorecard: {
                        [innings2Bowler]: {
                          name: innings2Bowler,
                          legalBalls: 0,
                          runs: 0,
                          wickets: 0,
                        },
                      },
                      dismissedBatters: [],
                      retiredHurtBatters: [],
                      starPlayer:
                        prev.stage === 'LEAGUE' ? innings2StarPlayer || null : null,
                      starPlayerRetired: false,
                      starPlayerEverBatted: false,
                      rotatingOpener:
                        prev.stage === 'LEAGUE' ? innings2RotatingOpener || null : null,
                      bowler: {
                        name: innings2Bowler,
                        legalBalls: 0,
                        runs: 0,
                        wickets: 0,
                      },
                      bowlerOversMap: {},
                      currentOverBalls: [],
                      recentOversSummary: [],
                      activeBanner: {
                        id: Date.now(),
                        title: '2ND INNINGS START',
                        subtitle: `${nextBatTeam} chase ${pendingActionModal.target}`,
                        theme: 'four',
                      },
                    }),
                    true
                  );
                  setPendingActionModal(null);
                  showToast(`2nd Innings started: ${nextBatTeam} batting!`);
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Start 2nd Innings & Sync LED
              </button>
            </div>
          </div>
        );
      })()}

      {/* End of Over Bowler Change Modal */}
      {pendingActionModal?.type === 'over_complete' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-amber-400">
              Over Complete — Select Next Bowler
            </h3>
            <p className="text-xs text-slate-400">
              Only Allrounders & Bowlers are eligible (Max {maxBowlerOvers} overs per bowler).
            </p>
            <select
              value={nextBowlerInput}
              onChange={(e) => setNextBowlerInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
            >
              {allowedBowlers.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.role}) — {formatOvers(matchState.bowlerOversMap[b.name] || 0)} ov
                </option>
              ))}
            </select>
            <button
              onClick={() => {
                if (!nextBowlerInput) return;
                commitMatchUpdate(
                  (prev) => ({
                    ...prev,
                    bowler: {
                      name: nextBowlerInput,
                      legalBalls: prev.bowlerOversMap[nextBowlerInput] || 0,
                      runs: prev.bowlingScorecard?.[nextBowlerInput]?.runs || 0,
                      wickets: prev.bowlingScorecard?.[nextBowlerInput]?.wickets || 0,
                    },
                  }),
                  false
                );
                setPendingActionModal(null);
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
            >
              Start Next Over
            </button>
          </div>
        </div>
      )}

      {/* Team Lottery Order (1-5) Modal */}
      {isLotteryOpen && (
        <TeamOrderModal
          seedOrder={tournament.seedOrder}
          onClose={() => setIsLotteryOpen(false)}
          onSave={(newOrder) => {
            const m1 = LEAGUE_SCHEDULE[0];
            const firstBat = newOrder[m1.slotA - 1];
            const firstBowl = newOrder[m1.slotB - 1];
            const batSquad = TOURNAMENT_TEAMS[firstBat]?.players || [];
            const bowlAllowed = getAllowedBowlers(firstBowl);

            persistTournament({
              ...tournament,
              seedOrder: newOrder,
              lotteryConfirmed: true,
            });
            setIsLotteryOpen(false);
            performHardResetAndSetup(
              {
                stage: 'LEAGUE',
                matchNumber: 1,
                matchTitle: `LEAGUE MATCH 1 • ${m1.time}`,
                battingTeam: firstBat,
                bowlingTeam: firstBowl,
                totalOvers: 5,
                strikerName: batSquad[0]?.name || 'Batter 1',
                nonStrikerName: batSquad[1]?.name || 'Batter 2',
                bowlerName: bowlAllowed[0]?.name || 'Bowler 1',
              },
              true
            );
            showToast(`Order saved! Match 1 loaded (${firstBat} vs ${firstBowl}).`);
          }}
        />
      )}

      {/* Setup Next Match Modal */}
      {isSetupOpen && (
        <SetupNextMatchModal
          match={matchState}
          tournament={tournament}
          onClose={() => setIsSetupOpen(false)}
          onStartMatch={(cfg) => {
            const nextT = { ...tournament };
            if (cfg.stage === 'LEAGUE') {
              if (cfg.starPlayer) {
                const prevStar = nextT.usedStarPlayers[cfg.battingTeam] || [];
                if (!prevStar.includes(cfg.starPlayer)) {
                  nextT.usedStarPlayers = {
                    ...nextT.usedStarPlayers,
                    [cfg.battingTeam]: [...prevStar, cfg.starPlayer],
                  };
                }
              }
              if (cfg.rotatingOpener) {
                const prevRot = nextT.usedRotatingOpeners[cfg.battingTeam] || [];
                if (!prevRot.includes(cfg.rotatingOpener)) {
                  nextT.usedRotatingOpeners = {
                    ...nextT.usedRotatingOpeners,
                    [cfg.battingTeam]: [...prevRot, cfg.rotatingOpener],
                  };
                }
              }
              persistTournament(nextT);
            }
            performHardResetAndSetup(cfg, false);
            setIsSetupOpen(false);
          }}
        />
      )}
    </div>
  );
}

function SetupNextMatchModal({ match, tournament, onClose, onStartMatch }) {
  const [stage, setStage] = useState(match.stage || 'LEAGUE');
  const [matchNumber, setMatchNumber] = useState((match.matchNumber || 0) + 1);
  const [battingTeam, setBattingTeam] = useState(match.battingTeam);
  const [bowlingTeam, setBowlingTeam] = useState(match.bowlingTeam);
  const [totalOvers, setTotalOvers] = useState(match.totalOvers || 5);
  const [starPlayer, setStarPlayer] = useState('');
  const [rotatingOpener, setRotatingOpener] = useState('');

  const battingSquad = TOURNAMENT_TEAMS[battingTeam]?.players || [];
  const allowedBowlers = getAllowedBowlers(bowlingTeam);
  const [bowlerName, setBowlerName] = useState(allowedBowlers[0]?.name || '');

  // Rule 8.3: Star Player is chosen FROM the batting team's squad (by the opposing captain)
  const usedStarsForBatTeam = tournament.usedStarPlayers[battingTeam] || [];
  const usedRotForBatTeam = tournament.usedRotatingOpeners[battingTeam] || [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-white">Setup Next Match</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Match #</label>
            <input
              type="number"
              min="1"
              value={matchNumber}
              onChange={(e) => setMatchNumber(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              <option value="LEAGUE">League</option>
              <option value="ELIMINATOR">Eliminator</option>
              <option value="QUALIFIER_1">Qualifier 1</option>
              <option value="QUALIFIER_2">Qualifier 2</option>
              <option value="FINAL">Final</option>
              <option value="SUPER_OVER">Super Over</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Batting Team (1st Inn)</label>
            <select
              value={battingTeam}
              onChange={(e) => {
                setBattingTeam(e.target.value);
                setStarPlayer('');
                setRotatingOpener('');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {TEAM_CODES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Bowling Team (1st Inn)</label>
            <select
              value={bowlingTeam}
              onChange={(e) => {
                const nextBowl = e.target.value;
                setBowlingTeam(nextBowl);
                const firstAllowed = getAllowedBowlers(nextBowl)[0]?.name || '';
                setBowlerName(firstAllowed);
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {TEAM_CODES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              Overs (Default 5, reducible to 4)
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={totalOvers}
              onChange={(e) => setTotalOvers(Math.max(1, parseInt(e.target.value, 10) || 5))}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-amber-400 block mb-1">
              Opening Bowler ({bowlingTeam} — Allowed Only)
            </label>
            <select
              value={bowlerName}
              onChange={(e) => setBowlerName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {getAllowedBowlers(bowlingTeam).map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        {stage === 'LEAGUE' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
            <div>
              <label className="text-xs font-bold text-amber-400 block mb-1">
                Star Player from {battingTeam} (Picked by {bowlingTeam})
              </label>
              <select
                value={starPlayer}
                onChange={(e) => setStarPlayer(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
              >
                <option value="">Select Star Player ({battingTeam})</option>
                {battingSquad.map((p) => {
                  const used = usedStarsForBatTeam.includes(p.name);
                  return (
                    <option key={p.name} value={p.name} disabled={used}>
                      {p.name} {used ? '(Already Used)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-emerald-400 block mb-1">
                Rotating Opener ({battingTeam} — Non-Striker)
              </label>
              <select
                value={rotatingOpener}
                onChange={(e) => setRotatingOpener(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
              >
                <option value="">Auto / Default</option>
                {battingSquad.map((p) => {
                  const used = usedRotForBatTeam.includes(p.name);
                  return (
                    <option key={p.name} value={p.name} disabled={used}>
                      {p.name} {used ? '(Used)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onStartMatch({
                stage,
                matchNumber,
                matchTitle:
                  stage === 'LEAGUE'
                    ? `LEAGUE MATCH ${matchNumber} • ${battingTeam} vs ${bowlingTeam}`
                    : `${stage} • ${battingTeam} vs ${bowlingTeam}`,
                battingTeam,
                bowlingTeam,
                totalOvers,
                bowlerName,
                starPlayer: stage === 'LEAGUE' ? starPlayer || null : null,
                rotatingOpener: stage === 'LEAGUE' ? rotatingOpener || null : null,
                strikerName:
                  stage === 'LEAGUE' && starPlayer
                    ? starPlayer
                    : battingSquad[0]?.name || 'Batter 1',
                nonStrikerName:
                  rotatingOpener && rotatingOpener !== starPlayer
                    ? rotatingOpener
                    : battingSquad.find((p) => p.name !== starPlayer)?.name || 'Batter 2',
              });
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            Start Match & Sync LED
          </button>
        </div>
      </div>
    </div>
  );
}

function TeamOrderModal({ seedOrder, onClose, onSave }) {
  const [order, setOrder] = useState([...seedOrder]);

  const updateSlot = (slotIdx, teamCode) => {
    const next = [...order];
    const existingIdx = next.indexOf(teamCode);
    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      next[existingIdx] = next[slotIdx];
    }
    next[slotIdx] = teamCode;
    setOrder(next);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-white">
            Assign Team Order (1 to 5 — Rule 17)
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Assign Teams 1–5 from the opening lottery draw. All 10 round-robin matches update automatically below:
        </p>

        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-sm font-black text-amber-400">Team {idx + 1}</span>
              <select
                value={order[idx]}
                onChange={(e) => updateSlot(idx, e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold text-white"
              >
                {TEAM_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
          <div className="text-[11px] font-black uppercase text-emerald-400 mb-1">
            Resulting 10-Match Round-Robin Order
          </div>
          {LEAGUE_SCHEDULE.map((m) => (
            <div key={m.matchNo} className="flex justify-between text-xs text-slate-300">
              <span>
                Match {m.matchNo} ({m.time})
              </span>
              <span className="font-bold text-white">
                {order[m.slotA - 1]} vs {order[m.slotB - 1]}
              </span>
            </div>
          ))}
        </div>

        <div className="flex justify-between gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={() => setOrder([...TEAM_CODES].sort(() => Math.random() - 0.5))}
            className="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer"
          >
            Random Draw
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(order)}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              Save Order & Load Match 1
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// BALL TIMELINE BADGE PILL
// ============================================================================

function BallPill({ ball, size = 'md' }) {
  const sizeClasses =
    size === 'lg'
      ? 'min-w-[3.75rem] h-14 px-3 text-2xl rounded-2xl border-2'
      : 'min-w-[2.4rem] h-9 px-2 text-xs rounded-xl border';

  let colorClasses = 'bg-slate-800 border-slate-700 text-slate-200';
  if (ball.type === 'four') {
    colorClasses =
      'bg-emerald-500 border-emerald-300 text-slate-950 shadow-lg shadow-emerald-500/30';
  } else if (ball.type === 'six') {
    colorClasses =
      'bg-amber-400 border-amber-200 text-slate-950 shadow-lg shadow-amber-400/30';
  } else if (ball.type === 'wicket') {
    colorClasses =
      'bg-rose-600 border-rose-400 text-white shadow-lg shadow-rose-600/40';
  } else if (ball.type === 'wide' || ball.type === 'noball') {
    colorClasses = 'bg-sky-500/25 border-sky-400/60 text-sky-200';
  } else if (ball.type === 'dot') {
    colorClasses = 'bg-slate-900 border-slate-700 text-slate-400';
  }

  return (
    <div
      className={`inline-flex items-center justify-center font-black tracking-tight ${sizeClasses} ${colorClasses}`}
    >
      {ball.label}
    </div>
  );
}

// ============================================================================
// LED BIG SCREEN BROADCAST DISPLAY (/screen)
// ============================================================================

function BigScreenDisplay({ match, isPowerPlay, onExitToScorer }) {
  const totalBalls = match.totalOvers * 6;
  const ballsLeft = Math.max(0, totalBalls - match.legalBalls);
  const runsNeeded =
    match.innings === 2 && match.targetScore
      ? Math.max(0, match.targetScore - match.runs)
      : null;

  return (
    <div className="min-h-screen w-full bg-[#050811] text-white flex flex-col justify-between p-8 sm:p-12 select-none cursor-none relative overflow-hidden group">
      <div className="fixed top-4 right-4 z-50 opacity-0 group-hover:opacity-100 transition-opacity cursor-auto">
        <button
          onClick={onExitToScorer}
          className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer"
        >
          Back to Scorer
        </button>
      </div>

      {match.activeBanner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-10 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-5xl rounded-3xl p-14 text-center border-4 border-amber-300 bg-gradient-to-br from-emerald-700 via-slate-900 to-slate-950 shadow-2xl">
            <div className="text-7xl sm:text-9xl font-black uppercase">
              {match.activeBanner.title}
            </div>
            {match.activeBanner.subtitle && (
              <div className="text-3xl font-bold text-amber-200 mt-4">
                {match.activeBanner.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-800 pb-5">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-wide">
            {match.tournamentName}
          </h1>
          <p className="text-lg font-bold text-amber-400 uppercase">
            {match.matchTitle} • {match.battingTeam} vs {match.bowlingTeam}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isPowerPlay && (
            <span className="px-5 py-2.5 rounded-2xl bg-amber-400 text-slate-950 font-black text-2xl animate-pulse">
              POWER PLAY (OVER 3)
            </span>
          )}
          <span className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xl">
            NO SIXES
          </span>
        </div>
      </header>

      <section className="my-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 bg-slate-900/85 border-2 border-slate-800 rounded-3xl p-10">
          <div className="text-3xl font-black text-emerald-400 uppercase mb-2">
            {match.battingTeam} ({match.stage})
          </div>
          <div className="flex items-baseline gap-6 flex-wrap">
            <div className="text-8xl sm:text-[9.5rem] font-black leading-none">
              {match.runs}
              <span className="text-slate-600 mx-2">/</span>
              <span className="text-amber-400">{match.wickets}</span>
            </div>
            <div>
              <div className="text-4xl font-black">
                {formatOvers(match.legalBalls)} / {match.totalOvers} OV
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                CRR: {calculateRunRate(match.runs, match.legalBalls)}
              </div>
            </div>
          </div>

          {match.matchResult ? (
            <div className="mt-6 pt-5 border-t-2 border-slate-800 text-3xl sm:text-4xl font-black text-emerald-400">
              🏆 {match.matchResult.summary}
            </div>
          ) : (
            runsNeeded !== null && (
              <div className="mt-6 pt-5 border-t-2 border-slate-800 text-3xl font-black text-amber-400">
                NEED {runsNeeded} IN {ballsLeft} BALLS (TARGET {match.targetScore})
              </div>
            )
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex justify-between items-center bg-emerald-500/15 border-l-8 border-emerald-400 rounded-2xl px-5 py-4">
              <div>
                <div className="text-3xl font-black">
                  {match.striker.name} *
                  {match.stage === 'LEAGUE' &&
                    match.striker.name === match.starPlayer &&
                    !match.starPlayerRetired && (
                      <span className="ml-2 text-lg px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                        STAR 2x
                      </span>
                    )}
                </div>
              </div>
              <div className="text-5xl font-black">
                {match.striker.runs}{' '}
                <span className="text-2xl text-slate-300">({match.striker.balls})</span>
              </div>
            </div>

            <div className="flex justify-between items-center bg-slate-950/70 rounded-2xl px-5 py-4">
              <div className="text-2xl font-bold text-slate-200">{match.nonStriker.name}</div>
              <div className="text-4xl font-black text-slate-200">
                {match.nonStriker.runs}{' '}
                <span className="text-xl text-slate-400">({match.nonStriker.balls})</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl px-7 py-5 flex justify-between items-center">
            <div>
              <div className="text-sm font-black uppercase text-amber-400">BOWLER</div>
              <div className="text-3xl font-black">{match.bowler.name}</div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-black text-amber-400">
                {match.bowler.wickets} - {match.bowler.runs}
              </div>
              <div className="text-xl font-bold text-slate-300">
                {formatOvers(match.bowler.legalBalls)} OV
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-900/95 border-2 border-slate-800 rounded-3xl px-7 py-5 flex items-center gap-4 flex-wrap">
        <span className="text-2xl font-black text-slate-300">THIS OVER:</span>
        {match.currentOverBalls.length === 0 ? (
          <span className="text-xl text-slate-500 font-bold">Ready for next over...</span>
        ) : (
          match.currentOverBalls.map((b, i) => <BallPill key={i} ball={b} size="lg" />)
        )}
      </footer>
    </div>
  );
}
