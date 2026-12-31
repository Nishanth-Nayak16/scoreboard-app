import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, Tv, Settings, RotateCcw, X } from 'lucide-react';
import {
  CHANNEL_NAME,
  STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  TOURNAMENT_STORAGE_KEY,
  TOURNAMENT_TEAMS,
  LEAGUE_SCHEDULE,
  canPlayerBowl,
  getAllowedBowlers,
  getBowlerMaxOvers,
  createInitialTournamentState,
  createInitialMatchState,
  formatOvers,
} from './data/tournamentData';
import ScorerDeskView from './components/ScorerDeskView';
import ScorecardView from './components/ScorecardView';
import PointsTableView from './components/PointsTableView';
import BigScreenDisplay from './components/BigScreenDisplay';
import SetupNextMatchModal from './components/SetupNextMatchModal';
import TeamOrderModal from './components/TeamOrderModal';

const getInitialModeFromUrl = () => {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'screen') return 'screen';
  } catch (e) {}
  return 'scorer';
};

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
          retiredStarPlayers: parsed?.retiredStarPlayers || [],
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
  const [activeTab, setActiveTab] = useState('scorer');
  const [scorecardInningsView, setScorecardInningsView] = useState('current');
  const [pendingActionModal, setPendingActionModal] = useState(null);

  const [nextPlayerInput, setNextPlayerInput] = useState('');
  const [nextBowlerInput, setNextBowlerInput] = useState('');
  const [incomingStrikeChoice, setIncomingStrikeChoice] = useState('incoming');

  const [innings2Striker, setInnings2Striker] = useState('');
  const [innings2NonStriker, setInnings2NonStriker] = useState('');
  const [innings2Bowler, setInnings2Bowler] = useState('');
  const [innings2StarPlayer, setInnings2StarPlayer] = useState('');
  const [innings2RotatingOpener, setInnings2RotatingOpener] = useState('');

  const [overthrowRunsInput, setOverthrowRunsInput] = useState(0);
  const [extraRunsInput, setExtraRunsInput] = useState(0);
  const [extraDismissalType, setExtraDismissalType] = useState('NONE'); // 'NONE' | 'RUN_OUT' | 'STUMPED'
  const [extraOutTarget, setExtraOutTarget] = useState('striker');
  const [extraFielder, setExtraFielder] = useState('');

  const [wicketMode, setWicketMode] = useState('BOWLED'); // 'BOWLED' | 'CAUGHT' | 'RUN_OUT' | 'STUMPED' | 'RETIRED_HURT'
  const [wicketFielder, setWicketFielder] = useState('');
  const [runOutRuns, setRunOutRuns] = useState(0);
  const [runOutTarget, setRunOutTarget] = useState('striker');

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
        if (payload && payload.match) {
          setMatchState(payload.match);
          if (payload.tournament) setTournament(payload.tournament);
        } else {
          setMatchState(payload || createInitialMatchState());
        }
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

  const performCurrentMatchReset = useCallback(() => {
    const freshMatch = createInitialMatchState(
      matchState.matchStarted
        ? {
            matchStarted: true,
            stage: matchState.stage,
            matchNumber: matchState.matchNumber,
            matchTitle: matchState.matchTitle,
            battingTeam: matchState.battingTeam,
            bowlingTeam: matchState.bowlingTeam,
            totalOvers: matchState.totalOvers,
            strikerName: matchState.striker?.name || '',
            nonStrikerName: matchState.nonStriker?.name || '',
            bowlerName: matchState.bowler?.name || '',
            starPlayer: matchState.starPlayer || null,
            rotatingOpener: matchState.rotatingOpener || null,
          }
        : {}
    );
    autoPointsAwardedRef.current = null;
    setHistory([]);
    setPendingActionModal(null);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(freshMatch));
    } catch (e) {}

    setMatchState(freshMatch);
    channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: freshMatch });
    showToast('Current match reset & synced to LED screen');
  }, [matchState, showToast]);

  const performHardResetAndSetup = useCallback(
    (newMatchConfig = null, openSetup = false) => {
      const freshMatch = createInitialMatchState(newMatchConfig || {});
      const freshTournament = createInitialTournamentState();
      autoPointsAwardedRef.current = null;
      setHistory([]);
      setPendingActionModal(null);
      setScorecardInningsView('current');
      try {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOURNAMENT_STORAGE_KEY);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(freshMatch));
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(freshTournament));
      } catch (e) {}

      setTournament({ ...freshTournament, nextScheduledMatch: null });
      setMatchState(freshMatch);
      channelRef.current?.postMessage({
        type: 'HARD_RESET',
        payload: { match: freshMatch, tournament: freshTournament },
      });
      channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: freshMatch });

      if (openSetup) setIsSetupOpen(true);
      showToast('Hard reset complete — everything reset to beginning');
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

  const computeStarPlayerRuns = (batRuns, overthrows = 0) => {
    const doubled = Math.min(4, batRuns * 2);
    return { effectiveBatRuns: doubled, totalRuns: doubled + Math.max(0, overthrows) };
  };

  const recordBall = useCallback(
    ({
      runsScored = 0,
      overthrowRuns = 0,
      extraType = null, // null | 'wide' | 'noball' | 'bye'
      isWicket = false,
      wicketKind = 'BOWLED', // 'BOWLED' | 'CAUGHT' | 'RUN_OUT' | 'STUMPED' | 'SIX_OUT' | 'RETIRED_HURT'
      outBatterRole = 'striker',
      fielderName = '',
    }) => {
      if (!matchState.matchStarted) {
        setIsSetupOpen(true);
        showToast('Setup and start the match first.');
        return;
      }
      if (matchState.innings === 1 && matchState.inningsBreakReady) {
        showToast('1st innings complete — Undo (Z) to edit last ball or click "Start 2nd Innings".');
        return;
      }
      if (matchState.matchResult) {
        showToast('Match finished — click "Setup Next Match" to start a new game.');
        return;
      }
      if (!canPlayerBowl(matchState.bowlingTeam, matchState.bowler.name)) {
        showToast(`${matchState.bowler.name} is not an allowed bowler for ${matchState.bowlingTeam}!`);
        return;
      }

      commitMatchUpdate((prev) => {
        const isSixOut = wicketKind === 'SIX_OUT' || runsScored === 6;
        const effectiveWicketKind = isSixOut ? 'SIX_OUT' : wicketKind;
        const isRetiredHurt = isWicket && effectiveWicketKind === 'RETIRED_HURT';

        const isWide = extraType === 'wide';
        const isNoBall = extraType === 'noball';
        const isBye = extraType === 'bye';
        const isLegalDelivery = !isWide && !isNoBall && !isRetiredHurt;

        const isStarActive =
          prev.stage === 'LEAGUE' &&
          prev.starPlayer &&
          prev.striker.name === prev.starPlayer &&
          !prev.starPlayerRetired &&
          !isWide &&
          !isBye &&
          !isRetiredHurt &&
          !isSixOut;

        const baseRunsForCalc = isSixOut ? 0 : runsScored;
        let effectiveBatRuns = baseRunsForCalc;
        let totalBallRuns = baseRunsForCalc + (isWide || isNoBall ? 1 : 0) + overthrowRuns;

        if (isStarActive && baseRunsForCalc > 0 && effectiveWicketKind !== 'RUN_OUT') {
          const calc = computeStarPlayerRuns(baseRunsForCalc, overthrowRuns);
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
        if (isBye) newExtras.byes += baseRunsForCalc + overthrowRuns;

        const batterRunsToAdd = !isWide && !isBye && !isRetiredHurt ? effectiveBatRuns : 0;
        const batterBallsToAdd = !isWide && !isRetiredHurt ? 1 : 0;

        let updatedStriker = {
          ...prev.striker,
          runs: prev.striker.runs + batterRunsToAdd,
          balls: prev.striker.balls + batterBallsToAdd,
          fours: prev.striker.fours + (batterRunsToAdd === 4 ? 1 : 0),
          sixes: prev.striker.sixes + (isSixOut ? 1 : 0),
        };
        let updatedNonStriker = { ...prev.nonStriker };

        const bowlerRunsConceded = isBye ? 0 : totalBallRuns;
        const bowlerWickets =
          countsAsTeamWicket && effectiveWicketKind !== 'RUN_OUT' ? 1 : 0;

        const updatedBowler = {
          ...prev.bowler,
          legalBalls: isLegalDelivery ? prev.bowler.legalBalls + 1 : prev.bowler.legalBalls,
          runs: prev.bowler.runs + bowlerRunsConceded,
          wickets: prev.bowler.wickets + bowlerWickets,
        };

        const updatedBowlerOversMap = {
          ...prev.bowlerOversMap,
          [prev.bowler.name]: (prev.bowlerOversMap[prev.bowler.name] || 0) + (isLegalDelivery ? 1 : 0),
        };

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

        const outBatterObj = outBatterRole === 'nonStriker' ? updatedNonStriker : updatedStriker;

        let dismissalText = '';
        if (isWicket) {
          if (effectiveWicketKind === 'BOWLED') {
            dismissalText = `b ${prev.bowler.name}`;
          } else if (effectiveWicketKind === 'CAUGHT') {
            dismissalText = `c ${fielderName || 'Fielder'} b ${prev.bowler.name}`;
          } else if (effectiveWicketKind === 'RUN_OUT') {
            dismissalText = `run out (${fielderName || 'Fielder'})`;
          } else if (effectiveWicketKind === 'STUMPED') {
            dismissalText = `st b ${prev.bowler.name}`;
          } else if (effectiveWicketKind === 'SIX_OUT') {
            dismissalText = `6 & OUT b ${prev.bowler.name}`;
          } else if (effectiveWicketKind === 'RETIRED_HURT') {
            dismissalText = 'retired hurt';
          }
        }

        let label = `${totalBallRuns}`;
        let ballType = 'run';
        if (isRetiredHurt) {
          label = 'RH';
          ballType = 'wide';
        } else if (isWicket) {
          label =
            effectiveWicketKind === 'SIX_OUT'
              ? '6-OUT'
              : effectiveWicketKind === 'RUN_OUT' && baseRunsForCalc > 0
              ? `W+${baseRunsForCalc}`
              : isWide
              ? 'WD+W'
              : isNoBall
              ? 'NB+W'
              : isBye
              ? 'B+W'
              : 'W';
          ballType = 'wicket';
        } else if (isWide) {
          label = baseRunsForCalc > 0 ? `WD+${baseRunsForCalc}` : 'WD';
          ballType = 'wide';
        } else if (isNoBall) {
          label = baseRunsForCalc > 0 ? `NB+${effectiveBatRuns}` : 'NB';
          ballType = 'noball';
        } else if (isBye) {
          label = `B+${baseRunsForCalc}`;
          ballType = 'wide';
        } else if (isStarActive && baseRunsForCalc > 0) {
          label = `${effectiveBatRuns}★`;
          ballType = 'four';
        } else if (effectiveBatRuns === 4) {
          label = '4';
          ballType = 'four';
        } else if (baseRunsForCalc === 0) {
          label = '0';
          ballType = 'dot';
        }

        const extraPrefix = isWide
          ? `Wide${baseRunsForCalc > 0 ? ` + ${baseRunsForCalc}` : ''}`
          : isNoBall
          ? `No Ball${baseRunsForCalc > 0 ? ` + ${effectiveBatRuns}` : ''}`
          : isBye
          ? `Bye (${baseRunsForCalc})`
          : '';

        const commentary = isWicket
          ? `${prev.bowler.name} to ${outBatterObj.name}: ${
              extraPrefix ? `${extraPrefix} — ` : ''
            }OUT (${dismissalText})!`
          : `${prev.bowler.name} to ${prev.striker.name}: ${
              extraPrefix ? `${extraPrefix} — ` : ''
            }${label} run${totalBallRuns === 1 ? '' : 's'}.`;

        const ballEntry = {
          label,
          type: ballType,
          runs: totalBallRuns,
          isLegal: isLegalDelivery,
          bowler: prev.bowler.name,
          striker: prev.striker.name,
          nonStriker: prev.nonStriker.name,
          commentary,
        };

        if (baseRunsForCalc % 2 === 1) {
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

        const dismissedBatters = countsAsTeamWicket
          ? [...prev.dismissedBatters, outBatterObj.name]
          : prev.dismissedBatters;
        const retiredHurtBatters = isRetiredHurt
          ? [...prev.retiredHurtBatters, outBatterObj.name]
          : prev.retiredHurtBatters;

        const updatedBattingScorecard = (prev.battingScorecard || []).map((entry) => {
          const updated = { ...entry };
          if (entry.name === prev.striker.name) {
            updated.runs += batterRunsToAdd;
            updated.balls += batterBallsToAdd;
            updated.fours += batterRunsToAdd === 4 ? 1 : 0;
          }
          if (isWicket && entry.name === outBatterObj.name) {
            updated.status = dismissalText;
          }
          return updated;
        });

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
        } else if (prev.innings === 2 && (newLegalBalls >= maxBalls || newWickets >= 10)) {
          if (newRuns === prev.targetScore - 1) {
            matchResult = { winner: 'TIE', summary: 'Match Tied! Super Over required (Rule 7.2)' };
          } else {
            const margin = prev.targetScore - 1 - newRuns;
            matchResult = {
              winner: prev.bowlingTeam,
              summary: `${prev.bowlingTeam} won by ${margin} run${margin === 1 ? '' : 's'}`,
            };
          }
        }

        if ((isFirstInningsComplete || matchResult) && !isOverComplete && updatedCurrentOver.length > 0) {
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
        } else if (isSixOut) {
          activeBanner = {
            id: Date.now(),
            title: '6 & OUT!',
            subtitle: `${outBatterObj.name} b ${prev.bowler.name}`,
            theme: 'wicket',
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
            subtitle: `${outBatterObj.name} • ${dismissalText}`,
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

        if (isFirstInningsComplete) {
          // Do not auto-open modal so scorer can Undo (Z) if needed; activate "Start 2nd Innings" button instead.
        } else if (!matchResult && isWicket && newWickets < 10) {
          const teamSquad = TOURNAMENT_TEAMS[prev.battingTeam]?.players || [];
          const unavailable = new Set([...dismissedBatters, updatedStriker.name, updatedNonStriker.name]);
          const firstAvail =
            teamSquad.find((p) => !unavailable.has(p.name))?.name ||
            (newWickets >= 9 ? (prev.retiredStarPlayers || [])[0] || '' : '');
          const availBowlers = getAllowedBowlers(prev.bowlingTeam);
          const nextBowl = availBowlers.find((b) => b.name !== prev.bowler.name)?.name || availBowlers[0]?.name || '';
          const autoDefaultStrike =
            isOverComplete && effectiveWicketKind !== 'RUN_OUT' && !isRetiredHurt
              ? 'existing'
              : 'incoming';

          setTimeout(() => {
            setNextPlayerInput(firstAvail);
            setNextBowlerInput(nextBowl);
            setIncomingStrikeChoice(autoDefaultStrike);
            setPendingActionModal({
              type: 'select_new_batter',
              reason: dismissalText || effectiveWicketKind,
              replacedSlot: outBatterRole,
              isOverComplete,
            });
          }, 120);
        } else if (!matchResult && isOverComplete && newLegalBalls < maxBalls) {
          const availBowlers = getAllowedBowlers(prev.bowlingTeam);
          const nextBowl = availBowlers.find((b) => b.name !== prev.bowler.name)?.name || availBowlers[0]?.name || '';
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
          inningsBreakReady: isFirstInningsComplete
            ? {
                firstInningsTeam: prev.battingTeam,
                firstInningsScore: `${newRuns}/${newWickets}`,
                target: newRuns + 1,
                nextBattingTeam: prev.bowlingTeam,
                nextBowlingTeam: prev.battingTeam,
              }
            : null,
          matchResult,
          activeBanner,
        };
      }, true);
    },
    [commitMatchUpdate, matchState, showToast]
  );

  const retireStarPlayer = () => {
    if (!matchState.starPlayer || matchState.starPlayerRetired) return;
    const starSlot = matchState.nonStriker.name === matchState.starPlayer ? 'nonStriker' : 'striker';
    const teamSquad = TOURNAMENT_TEAMS[matchState.battingTeam]?.players || [];
    const unavailable = new Set([...matchState.dismissedBatters, matchState.striker.name, matchState.nonStriker.name]);
    const firstAvail = teamSquad.find((p) => !unavailable.has(p.name))?.name || '';

    commitMatchUpdate((prev) => ({
      ...prev,
      starPlayerRetired: true,
      retiredStarPlayers: [...new Set([...(prev.retiredStarPlayers || []), prev.starPlayer])],
      battingScorecard: (prev.battingScorecard || []).map((entry) =>
        entry.name === prev.starPlayer ? { ...entry, status: 'retired (star rule)' } : entry
      ),
      activeBanner: {
        id: Date.now(),
        title: 'STAR PLAYER RETIRED',
        subtitle: `${prev.starPlayer} retired (can return at 9 wkts)`,
        theme: 'alert',
      },
    }));

    setNextPlayerInput(firstAvail);
    setIncomingStrikeChoice('incoming');
    setPendingActionModal({
      type: 'select_new_batter',
      reason: 'Star Player Retired (can return at 9 wickets)',
      replacedSlot: starSlot,
      isOverComplete: false,
    });
  };

  useEffect(() => {
    if (!matchState.matchResult) return;
    const matchKey = `${matchState.stage}_${matchState.matchNumber}_${matchState.battingTeam}_${matchState.bowlingTeam}_${matchState.matchResult.summary}`;
    if (autoPointsAwardedRef.current === matchKey) return;
    autoPointsAwardedRef.current = matchKey;

    const isLeague = matchState.stage === 'LEAGUE';
    const winnerCode = matchState.matchResult.winner;
    const loserCode =
      winnerCode === matchState.battingTeam ? matchState.bowlingTeam : matchState.battingTeam;

    const nextT = {
      ...tournament,
      standings: { ...tournament.standings },
      completedMatches: [
        ...(tournament.completedMatches || []),
        {
          stage: matchState.stage,
          matchNo: matchState.matchNumber,
          battingTeam: matchState.battingTeam,
          bowlingTeam: matchState.bowlingTeam,
          score: `${matchState.runs}/${matchState.wickets}`,
          winner: winnerCode,
          resultSummary: matchState.matchResult.summary,
        },
      ],
    };

    if (isLeague && winnerCode !== 'TIE') {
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
      showToast(`${matchState.matchResult.summary} (+2 pts added to ${winnerCode})`);
    }
    const nextMatchNo = matchState.matchNumber + 1;
    const sched = isLeague && nextMatchNo <= LEAGUE_SCHEDULE.length ? LEAGUE_SCHEDULE[nextMatchNo - 1] : null;
    if (sched && Array.isArray(tournament.seedOrder) && tournament.seedOrder.length === 5) {
      nextT.nextScheduledMatch = {
        matchNumber: sched.matchNo,
        time: sched.time,
        battingTeam: tournament.seedOrder[sched.slotA - 1],
        bowlingTeam: tournament.seedOrder[sched.slotB - 1],
      };
    } else if (isLeague && nextMatchNo > LEAGUE_SCHEDULE.length) {
      nextT.nextScheduledMatch = null;
    }
    persistTournament(nextT);
    const leagueCount = (nextT.completedMatches || []).filter((m) => (m.stage || 'LEAGUE') === 'LEAGUE').length;
    if (isLeague && leagueCount >= 10 && !nextT.playoffOrderLocked) {
      const info = computePlayoffFromStandings(nextT);
      persistTournament({
        ...nextT,
        playoffBracket: info.bracketType,
        playoffOrder: info.order,
      });
      setTimeout(() => setIsPlayoffOrderOpen(true), 400);
    }
  }, [matchState, tournament, persistTournament, showToast]);

  useEffect(() => {
    if (viewMode !== 'scorer') return;
    const onKey = (e) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || isSetupOpen || pendingActionModal) return;
      const k = e.key.toLowerCase();
      if (['0', '1', '2', '3', '4'].includes(k)) {
        e.preventDefault();
        const runs = parseInt(k, 10);
        if (matchState.starPlayer && matchState.striker.name === matchState.starPlayer && !matchState.starPlayerRetired && runs > 0) {
          setPendingActionModal({ type: 'star_overthrow', runsScored: runs });
          setOverthrowRunsInput(0);
        } else {
          recordBall({ runsScored: runs });
        }
      } else if (k === '6') {
        e.preventDefault();
        recordBall({ runsScored: 6, isWicket: true, wicketKind: 'SIX_OUT', outBatterRole: 'striker' });
      } else if (k === 'w') {
        e.preventDefault();
        const bowlSquad = TOURNAMENT_TEAMS[matchState.bowlingTeam]?.players || [];
        setWicketMode('BOWLED');
        setWicketFielder(bowlSquad[0]?.name || '');
        setRunOutRuns(0);
        setRunOutTarget('striker');
        setPendingActionModal({ type: 'wicket_options' });
      } else if (k === 'd') {
        e.preventDefault();
        const bowlSquad = TOURNAMENT_TEAMS[matchState.bowlingTeam]?.players || [];
        setExtraRunsInput(0);
        setExtraDismissalType('NONE');
        setExtraFielder(bowlSquad[0]?.name || '');
        setPendingActionModal({ type: 'extra_runs', extraType: 'wide' });
      } else if (k === 'n') {
        e.preventDefault();
        const bowlSquad = TOURNAMENT_TEAMS[matchState.bowlingTeam]?.players || [];
        setExtraRunsInput(0);
        setExtraDismissalType('NONE');
        setExtraFielder(bowlSquad[0]?.name || '');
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

  const openStartNextInningsModal = () => {
    const info = matchState.inningsBreakReady;
    if (!info) return;
    const nextBatSquad = TOURNAMENT_TEAMS[info.nextBattingTeam]?.players || [];
    const nextBowlAllowed = getAllowedBowlers(info.nextBowlingTeam);
    setInnings2Striker(nextBatSquad[0]?.name || '');
    setInnings2NonStriker(nextBatSquad[1]?.name || '');
    setInnings2Bowler(nextBowlAllowed[0]?.name || '');
    setInnings2StarPlayer('');
    setInnings2RotatingOpener('');
    setPendingActionModal({
      type: 'innings_break',
      ...info,
    });
  };

  const openNextScheduledMatch = () => {
    const nextNo = (matchState.matchNumber || 0) + 1;
    const sched =
      matchState.stage === 'LEAGUE' && nextNo <= LEAGUE_SCHEDULE.length
        ? LEAGUE_SCHEDULE[nextNo - 1]
        : null;
    if (sched && Array.isArray(tournament.seedOrder) && tournament.seedOrder.length === 5) {
      const bat = tournament.seedOrder[sched.slotA - 1];
      const bowl = tournament.seedOrder[sched.slotB - 1];
      setMatchState((prev) => ({
        ...prev,
        matchNumber: sched.matchNo,
        battingTeam: bat,
        bowlingTeam: bowl,
        matchTitle: `LEAGUE MATCH ${sched.matchNo} • ${sched.time}`,
      }));
    }
    setIsSetupOpen(true);
  };

  const [isPlayoffOrderOpen, setIsPlayoffOrderOpen] = useState(false);

  const computePlayoffFromStandings = (tState) => {
    const rows = Object.values(tState.standings || {}).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return b.won - a.won;
    });
    const hasUnbeatenLeader = rows.some((r) => r.played >= 4 && r.lost === 0 && r.won === r.played);
    return {
      bracketType: hasUnbeatenLeader ? 'A' : 'B',
      order: rows.slice(0, 4).map((r) => r.code),
      summary: rows.map((r) => ({ code: r.code, pts: r.points, won: r.won })),
    };
  };

  const openPlayoffOrderModal = () => {
    const info = computePlayoffFromStandings(tournament);
    persistTournament({
      ...tournament,
      playoffBracket: info.bracketType,
      playoffOrder: tournament.playoffOrder || info.order,
    });
    setIsPlayoffOrderOpen(true);
  };

  if (viewMode === 'screen') {
    return <BigScreenDisplay match={matchState} isPowerPlay={isPowerPlay} onExitToScorer={() => setViewMode('scorer')} />;
  }

  const allowedBowlers = getAllowedBowlers(matchState.bowlingTeam);
  const bowlingSquad = TOURNAMENT_TEAMS[matchState.bowlingTeam]?.players || [];
  const maxBowlerOvers = getBowlerMaxOvers(matchState.totalOvers);
  const isLeagueStageFlag = matchState.stage === 'LEAGUE';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-bold text-base sm:text-lg text-white">GSB Premier League Thekkatte Kumbhashi (2026-27)</h1>
            <p className="text-xs text-slate-400">
              {matchState.matchStarted ? `${matchState.matchTitle} • ${matchState.stage} • ${matchState.totalOvers} Overs` : 'Game About to Start'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex">
            {[
              { id: 'scorer', label: 'Scorer' },
              { id: 'scorecard', label: 'Scorecard' },
              { id: 'points', label: 'Points Table' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                  activeTab === tab.id ? 'bg-emerald-500 text-slate-950' : 'text-slate-300'
                }`}
              >
                {tab.label}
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
            disabled={!tournament.lotteryConfirmed}
            onClick={() => setIsSetupOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white font-semibold text-xs border border-slate-700 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            Setup Match
          </button>

          <button
            onClick={performCurrentMatchReset}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-bold text-xs border border-amber-500/40 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Match
          </button>

          <button
            onClick={() => performHardResetAndSetup(null, false)}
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
        <ScorerDeskView
          matchState={matchState}
          history={history}
          isLeagueStage={isLeagueStageFlag}
          isPowerPlay={isPowerPlay}
          currentOverNumber={currentOverNumber}
          maxBowlerOvers={maxBowlerOvers}
          onRetireStarPlayer={retireStarPlayer}
          onOpenChangeBowler={() => {
            setNextBowlerInput(matchState.bowler.name);
            setPendingActionModal({ type: 'over_complete' });
          }}
          onSwapStrike={() => commitMatchUpdate((p) => ({ ...p, striker: p.nonStriker, nonStriker: p.striker }))}
          onUndo={() => {
            if (history.length === 0) return;
            const prev = history[history.length - 1];
            setHistory((h) => h.slice(0, -1));
            commitMatchUpdate({ ...prev, activeBanner: null }, false);
            showToast('Last ball undone');
          }}
          onRunClick={(runs) => {
            if (runs === 6) {
              recordBall({ runsScored: 6, isWicket: true, wicketKind: 'SIX_OUT', outBatterRole: 'striker' });
              return;
            }
            if (isLeagueStageFlag && matchState.starPlayer && matchState.striker.name === matchState.starPlayer && !matchState.starPlayerRetired && runs > 0) {
              setPendingActionModal({ type: 'star_overthrow', runsScored: runs });
              setOverthrowRunsInput(0);
            } else {
              recordBall({ runsScored: runs });
            }
          }}
          onOpenExtra={(extraType, initialVal) => {
            setExtraRunsInput(initialVal);
            setExtraDismissalType('NONE');
            setExtraOutTarget('striker');
            setExtraFielder(bowlingSquad[0]?.name || '');
            setPendingActionModal({ type: 'extra_runs', extraType });
          }}
          tournament={tournament}
          onOpenTeamOrder={() => setIsLotteryOpen(true)}
          onOpenPlayoffOrder={openPlayoffOrderModal}
          onOpenSetup={() => setIsSetupOpen(true)}
          onStartNextInnings={openStartNextInningsModal}
          onOpenNextScheduledMatch={openNextScheduledMatch}
          onOpenWicket={() => {
            setWicketMode('BOWLED');
            setWicketFielder(bowlingSquad[0]?.name || '');
            setRunOutRuns(0);
            setRunOutTarget('striker');
            setPendingActionModal({ type: 'wicket_options' });
          }}
        />
      )}

      {activeTab === 'scorecard' && (
        <ScorecardView
          matchState={matchState}
          isLeagueStage={isLeagueStageFlag}
          scorecardInningsView={scorecardInningsView}
          onChangeInningsView={setScorecardInningsView}
        />
      )}

      {activeTab === 'points' && (
        <PointsTableView
          tournament={tournament}
          onUpdateRankOverride={(code, val) =>
            persistTournament({
              ...tournament,
              standings: {
                ...tournament.standings,
                [code]: { ...tournament.standings[code], manualRankOverride: val },
              },
            })
          }
        />
      )}


      {/* Star Player Overthrow Prompt */}
      {pendingActionModal?.type === 'star_overthrow' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <h3 className="text-lg font-black text-amber-400">
              Star Player Hit {pendingActionModal.runsScored} (Doubled to {Math.min(4, pendingActionModal.runsScored * 2)})
            </h3>
            <p className="text-xs text-slate-400">Add optional overthrow runs (not doubled):</p>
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
                  recordBall({ runsScored: pendingActionModal.runsScored, overthrowRuns: overthrowRunsInput });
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

      {/* Extra Combos Modal: Wide, No Ball, Bye + Optional Wicket (Run Out / Stumped) */}
      {pendingActionModal?.type === 'extra_runs' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const minVal = pendingActionModal.extraType === 'bye' ? 1 : 0;
              const safeRuns = Math.max(minVal, Math.min(4, parseInt(extraRunsInput, 10) || 0));
              const hasWicket = extraDismissalType !== 'NONE';
              recordBall({
                runsScored: safeRuns,
                extraType: pendingActionModal.extraType,
                isWicket: hasWicket,
                wicketKind: hasWicket ? extraDismissalType : 'BOWLED',
                outBatterRole: extraOutTarget,
                fielderName: extraFielder,
              });
              setPendingActionModal(null);
            }}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white uppercase">
                {pendingActionModal.extraType === 'wide'
                  ? 'Wide Ball'
                  : pendingActionModal.extraType === 'noball'
                  ? 'No Ball'
                  : 'Bye'}
              </h3>
              <button type="button" onClick={() => setPendingActionModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 block mb-1">
                {pendingActionModal.extraType === 'bye' ? 'Bye Runs (1–4)' : 'Additional Runs (0–4)'}
              </label>
              <input
                type="number"
                autoFocus
                min={pendingActionModal.extraType === 'bye' ? 1 : 0}
                max="4"
                value={extraRunsInput}
                onChange={(e) => setExtraRunsInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-2xl font-black text-white text-center"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-800">
              <label className="text-xs font-bold text-rose-400 block">
                Dismissal on this {pendingActionModal.extraType === 'wide' ? 'Wide' : pendingActionModal.extraType === 'noball' ? 'No Ball' : 'Bye'}?
              </label>
              <select
                value={extraDismissalType}
                onChange={(e) => setExtraDismissalType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
              >
                <option value="NONE">No Wicket</option>
                <option value="RUN_OUT">Run Out</option>
                {pendingActionModal.extraType === 'wide' && <option value="STUMPED">Stumped</option>}
              </select>

              {extraDismissalType !== 'NONE' && (
                <>
                  <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setExtraOutTarget('striker')}
                      className={`p-2 rounded-xl border cursor-pointer ${
                        extraOutTarget === 'striker'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      Striker ({matchState.striker.name})
                    </button>
                    <button
                      type="button"
                      onClick={() => setExtraOutTarget('nonStriker')}
                      className={`p-2 rounded-xl border cursor-pointer ${
                        extraOutTarget === 'nonStriker'
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                          : 'bg-slate-950 border-slate-800 text-slate-300'
                      }`}
                    >
                      Non-Striker ({matchState.nonStriker.name})
                    </button>
                  </div>

                  {extraDismissalType === 'RUN_OUT' && (
                    <select
                      value={extraFielder}
                      onChange={(e) => setExtraFielder(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      {bowlingSquad.map((p) => (
                        <option key={p.name} value={p.name}>
                          Run Out By: {p.name}
                        </option>
                      ))}
                    </select>
                  )}

                  {extraDismissalType === 'STUMPED' && (
                    <select
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                    >
                      {bowlingSquad.map((p) => (
                        <option key={p.name} value={p.name}>
                          Wicket Keeper: {p.name}
                        </option>
                      ))}
                    </select>
                  )}
                </>
              )}
            </div>

            <div className="flex gap-2">
              <button type="submit" className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer">
                Confirm {pendingActionModal.extraType.toUpperCase()}
              </button>
              <button type="button" onClick={() => setPendingActionModal(null)} className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Wicket Modal: Bowled, Caught, Run Out, Stumped, Retired Hurt */}
      {pendingActionModal?.type === 'wicket_options' && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-rose-400 uppercase">Dismissal / Retired Hurt</h3>
              <button onClick={() => setPendingActionModal(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              {[
                { id: 'BOWLED', label: '1. Bowled' },
                { id: 'CAUGHT', label: '2. Caught' },
                { id: 'RUN_OUT', label: '3. Run Out' },
                { id: 'STUMPED', label: '4. Stumped' },
                { id: 'SIX_OUT', label: '5. Six Out (6 & OUT)' },
                { id: 'RETIRED_HURT', label: '6. Retired Hurt' },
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

            {wicketMode === 'BOWLED' && (
              <div className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                Bowled by: <b className="text-amber-400">{matchState.bowler.name}</b>
              </div>
            )}

            {wicketMode === 'CAUGHT' && (
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <label className="text-xs font-bold text-slate-400 block">
                  Caught By (Bowler: {matchState.bowler.name})
                </label>
                <select
                  value={wicketFielder}
                  onChange={(e) => setWicketFielder(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                >
                  {bowlingSquad.map((p) => (
                    <option key={p.name} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {wicketMode === 'STUMPED' && (
              <div className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                Stumped off bowler: <b className="text-amber-400">{matchState.bowler.name}</b>
              </div>
            )}

            {wicketMode === 'SIX_OUT' && (
              <div className="text-xs text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                6 &amp; OUT credited to bowler: <b className="text-amber-400">{matchState.bowler.name}</b>
              </div>
            )}

            {wicketMode === 'RUN_OUT' && (
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">Run Out By</label>
                  <select
                    value={wicketFielder}
                    onChange={(e) => setWicketFielder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    {bowlingSquad.map((p) => (
                      <option key={p.name} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-400 block mb-1">
                    Completed Runs Before Run Out (0–3)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRunOutRuns(r)}
                        className={`py-2 rounded-xl font-black text-sm border cursor-pointer ${
                          runOutRuns === r
                            ? 'bg-amber-400 text-slate-950 border-amber-300'
                            : 'bg-slate-950 border-slate-800 text-slate-300'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    type="button"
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
                    type="button"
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
            )}

            <button
              onClick={() => {
                recordBall({
                  runsScored: wicketMode === 'RUN_OUT' ? runOutRuns : 0,
                  isWicket: true,
                  wicketKind: wicketMode,
                  outBatterRole: wicketMode === 'RUN_OUT' ? runOutTarget : 'striker',
                  fielderName: wicketFielder,
                });
                setPendingActionModal(null);
              }}
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm cursor-pointer"
            >
              Confirm & Select New Batter
            </button>
          </div>
        </div>
      )}

      {/* Select New Batter Modal (includes Retired Star Player when 9 wickets down) */}
      {pendingActionModal?.type === 'select_new_batter' && (() => {
        const survivingBatterName =
          pendingActionModal.replacedSlot === 'nonStriker' ? matchState.striker.name : matchState.nonStriker.name;
        const squad = TOURNAMENT_TEAMS[matchState.battingTeam]?.players || [];
        const availableSquad = squad.filter(
          (p) =>
            !matchState.dismissedBatters.includes(p.name) &&
            p.name !== matchState.striker.name &&
            p.name !== matchState.nonStriker.name
        );
        const returningStars =
          matchState.wickets >= 9
            ? (matchState.retiredStarPlayers || []).filter(
                (name) =>
                  name !== matchState.striker.name && name !== matchState.nonStriker.name
              )
            : [];

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
              <h3 className="text-lg font-black text-emerald-400">
                Select Incoming Batter ({matchState.battingTeam})
              </h3>
              <p className="text-xs text-slate-400">Reason: {pendingActionModal.reason}</p>
              <select
                value={nextPlayerInput}
                onChange={(e) => setNextPlayerInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white font-bold"
              >
                {availableSquad.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name} ({p.role})
                  </option>
                ))}
                {returningStars.map((name) => (
                  <option key={`ret-${name}`} value={name}>
                    {name} (Returning Retired Star Player — 9 Wkts)
                  </option>
                ))}
              </select>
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
                  New Batter ({nextPlayerInput || 'Incoming'}) *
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
                  Existing ({survivingBatterName}) *
                </button>
              </div>
              {pendingActionModal.isOverComplete && (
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
              )}
              <button
                onClick={() => {
                  if (!nextPlayerInput) return;
                  commitMatchUpdate((prev) => {
                    const newBatterObj = { name: nextPlayerInput, runs: 0, balls: 0, fours: 0, sixes: 0 };
                    const survivingBatterObj =
                      pendingActionModal.replacedSlot === 'nonStriker' ? prev.striker : prev.nonStriker;
                    const finalStriker = incomingStrikeChoice === 'incoming' ? newBatterObj : survivingBatterObj;
                    const finalNonStriker = incomingStrikeChoice === 'incoming' ? survivingBatterObj : newBatterObj;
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
                      ? existingCard.map((e) => (e.name === nextPlayerInput ? { ...e, status: 'not out' } : e))
                      : [...existingCard, { name: nextPlayerInput, runs: 0, balls: 0, fours: 0, status: 'not out' }];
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

      {/* 1st Innings Break -> 2nd Innings Modal */}
      {pendingActionModal?.type === 'innings_break' && (() => {
        const nextBatTeam = pendingActionModal.nextBattingTeam;
        const nextBowlTeam = pendingActionModal.nextBowlingTeam;
        const nextBatSquad = TOURNAMENT_TEAMS[nextBatTeam]?.players || [];
        const nextBowlAllowed = getAllowedBowlers(nextBowlTeam);
        const usedStarsForBatTeam = tournament.usedStarPlayers[nextBatTeam] || [];
        const usedRotForBatTeam = tournament.usedRotatingOpeners[nextBatTeam] || [];

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-amber-400/50 rounded-2xl max-w-3xl w-full p-6 space-y-4">
              <div className="border-b border-slate-800 pb-3">
                <div className="text-xs font-black uppercase text-amber-400">
                  1st Innings Complete ({pendingActionModal.firstInningsTeam}: {pendingActionModal.firstInningsScore})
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
                  <select
                    value={innings2StarPlayer}
                    onChange={(e) => {
                      setInnings2StarPlayer(e.target.value);
                      if (e.target.value) setInnings2Striker(e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="">Select Star Player ({nextBatTeam})</option>
                    {nextBatSquad.map((p) => (
                      <option key={p.name} value={p.name} disabled={usedStarsForBatTeam.includes(p.name)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={innings2RotatingOpener}
                    onChange={(e) => {
                      setInnings2RotatingOpener(e.target.value);
                      if (e.target.value) setInnings2NonStriker(e.target.value);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white"
                  >
                    <option value="">Select Rotating Opener</option>
                    {nextBatSquad.map((p) => (
                      <option key={p.name} value={p.name} disabled={usedRotForBatTeam.includes(p.name)}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <div>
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
                      nextT.usedStarPlayers = {
                        ...nextT.usedStarPlayers,
                        [nextBatTeam]: [...new Set([...(nextT.usedStarPlayers[nextBatTeam] || []), innings2StarPlayer])],
                      };
                    }
                    if (innings2RotatingOpener) {
                      nextT.usedRotatingOpeners = {
                        ...nextT.usedRotatingOpeners,
                        [nextBatTeam]: [...new Set([...(nextT.usedRotatingOpeners[nextBatTeam] || []), innings2RotatingOpener])],
                      };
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
                      striker: { name: innings2Striker, runs: 0, balls: 0, fours: 0, sixes: 0 },
                      nonStriker: { name: innings2NonStriker, runs: 0, balls: 0, fours: 0, sixes: 0 },
                      battingScorecard: [
                        { name: innings2Striker, runs: 0, balls: 0, fours: 0, status: 'not out' },
                        { name: innings2NonStriker, runs: 0, balls: 0, fours: 0, status: 'not out' },
                      ],
                      bowlingScorecard: { [innings2Bowler]: { name: innings2Bowler, legalBalls: 0, runs: 0, wickets: 0 } },
                      inningsBreakReady: null,
                      dismissedBatters: [],
                      retiredHurtBatters: [],
                      retiredStarPlayers: [],
                      starPlayer: prev.stage === 'LEAGUE' ? innings2StarPlayer || null : null,
                      starPlayerRetired: false,
                      starPlayerEverBatted: false,
                      rotatingOpener: prev.stage === 'LEAGUE' ? innings2RotatingOpener || null : null,
                      bowler: { name: innings2Bowler, legalBalls: 0, runs: 0, wickets: 0 },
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
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Start 2nd Innings & Sync LED
              </button>
            </div>
          </div>
        );
      })()}

      {pendingActionModal?.type === 'over_complete' && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-amber-400">Over Complete — Select Next Bowler</h3>
              <button
                type="button"
                onClick={() => setPendingActionModal(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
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
              type="button"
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

      {isLotteryOpen && (
        <TeamOrderModal
          mode="league"
          seedOrder={tournament.seedOrder}
          locked={Boolean(tournament.lotteryConfirmed)}
          onClose={() => setIsLotteryOpen(false)}
          onSave={(newOrder) => {
            const m1 = LEAGUE_SCHEDULE[0];
            const firstBat = newOrder[m1.slotA - 1];
            const firstBowl = newOrder[m1.slotB - 1];
            persistTournament({
              ...tournament,
              seedOrder: newOrder,
              lotteryConfirmed: true,
              nextScheduledMatch: {
                matchNumber: 1,
                time: m1.time,
                battingTeam: firstBat,
                bowlingTeam: firstBowl,
              },
            });
            setIsLotteryOpen(false);
            showToast(`Team order locked! Match 1 ready (${firstBat} vs ${firstBowl}).`);
          }}
        />
      )}

      {isPlayoffOrderOpen && (() => {
        const info = computePlayoffFromStandings(tournament);
        return (
          <TeamOrderModal
            mode="playoff"
            seedOrder={tournament.seedOrder}
            playoffOrder={tournament.playoffOrder || info.order}
            bracketType={tournament.playoffBracket || info.bracketType}
            standingsSummary={info.summary}
            locked={Boolean(tournament.playoffOrderLocked)}
            onClose={() => setIsPlayoffOrderOpen(false)}
            onSave={(chosenOrder) => {
              persistTournament({
                ...tournament,
                playoffBracket: info.bracketType,
                playoffOrder: chosenOrder,
                playoffOrderLocked: true,
              });
              setIsPlayoffOrderOpen(false);
              setIsSetupOpen(true);
              showToast('Playoff team order set & locked!');
            }}
          />
        );
      })()}
 setPendingActionModal(null);
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
            >
              Start Next Over
            </button>
          </div>
        </div>
      )}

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
            persistTournament({ ...tournament, seedOrder: newOrder, lotteryConfirmed: true });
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

      {isSetupOpen && (
        <SetupNextMatchModal
          match={matchState}
          tournament={tournament}
          onClose={() => setIsSetupOpen(false)}
          onStartMatch={(cfg) => {
            const nextT = { ...tournament };
            if (cfg.stage === 'LEAGUE') {
              if (cfg.starPlayer) {
                nextT.usedStarPlayers = {
                  ...nextT.usedStarPlayers,
                  [cfg.battingTeam]: [...new Set([...(nextT.usedStarPlayers[cfg.battingTeam] || []), cfg.starPlayer])],
                };
              }
              const openersToRecord = [cfg.strikerName, cfg.nonStrikerName, cfg.rotatingOpener].filter(Boolean);
              if (openersToRecord.length > 0) {
                nextT.usedRotatingOpeners = {
                  ...nextT.usedRotatingOpeners,
                  [cfg.battingTeam]: [...new Set([...(nextT.usedRotatingOpeners[cfg.battingTeam] || []), ...openersToRecord])],
                };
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
