import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import {
  LEAGUE_SCHEDULE,
  TEAM_CODES,
  TOURNAMENT_TEAMS,
  getAllowedBowlers,
} from '../data/tournamentData';

const getMatchupTeams = (tournament, stage, matchNumber) => {
  const seed =
    Array.isArray(tournament?.seedOrder) && tournament.seedOrder.length === 5
      ? tournament.seedOrder
      : TEAM_CODES;

  if (stage === 'LEAGUE') {
    const sched = LEAGUE_SCHEDULE[(Math.max(1, matchNumber) - 1) % LEAGUE_SCHEDULE.length];
    return {
      teams: [seed[sched.slotA - 1], seed[sched.slotB - 1]],
      time: sched.time,
    };
  }

  const pOrder =
    Array.isArray(tournament?.playoffOrder) && tournament.playoffOrder.length >= 4
      ? tournament.playoffOrder
      : seed.slice(0, 4);

  if (tournament?.playoffBracket === 'A') {
    if (stage === 'ELIMINATOR') return { teams: [pOrder[2], pOrder[3]], time: 'Playoff' };
    if (stage === 'QUALIFIER_1' || stage === 'QUALIFIER_2') return { teams: [pOrder[1], pOrder[2]], time: 'Playoff' };
    if (stage === 'FINAL') return { teams: [pOrder[0], pOrder[1]], time: 'Final' };
  } else {
    if (stage === 'QUALIFIER_1') return { teams: [pOrder[0], pOrder[1]], time: 'Playoff' };
    if (stage === 'ELIMINATOR') return { teams: [pOrder[2], pOrder[3]], time: 'Playoff' };
    if (stage === 'QUALIFIER_2') return { teams: [pOrder[1], pOrder[2]], time: 'Playoff' };
    if (stage === 'FINAL') return { teams: [pOrder[0], pOrder[2]], time: 'Final' };
  }

  return { teams: [pOrder[0], pOrder[1]], time: stage };
};

export default function SetupNextMatchModal({ match, tournament, onClose, onStartMatch }) {
  const leagueDone =
    (tournament?.completedMatches || []).filter((m) => (m.stage || 'LEAGUE') === 'LEAGUE').length >= 10;

  const defaultStage =
    match.matchStarted && match.stage && match.stage !== 'LEAGUE'
      ? match.stage
      : leagueDone && !match.matchStarted
      ? tournament?.playoffBracket === 'A'
        ? 'ELIMINATOR'
        : 'QUALIFIER_1'
      : match.stage || 'LEAGUE';

  const defaultMatchNo = match.matchNumber || tournament?.nextScheduledMatch?.matchNumber || 1;

  const initialMatchup = getMatchupTeams(tournament, defaultStage, defaultMatchNo);

  const [stage, setStage] = useState(defaultStage);
  const [matchNumber, setMatchNumber] = useState(defaultMatchNo);
  const [battingTeam, setBattingTeam] = useState('');
  const [bowlingTeam, setBowlingTeam] = useState('');
  const [totalOvers, setTotalOvers] = useState(match.totalOvers || 5);
  const [strikerName, setStrikerName] = useState('');
  const [nonStrikerName, setNonStrikerName] = useState('');
  const [bowlerName, setBowlerName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const matchup = getMatchupTeams(tournament, stage, matchNumber);
  const pairTeams = tournament?.lotteryConfirmed ? matchup.teams : [];

  useEffect(() => {
    // Reset toss selection whenever match/stage changes so scorer picks Batting & Bowling after toss
    setBattingTeam('');
    setBowlingTeam('');
    setBowlerName('');
    setStrikerName('');
    setNonStrikerName('');
    setErrorMsg('');
  }, [stage, matchNumber, tournament?.lotteryConfirmed]);

  const battingSquad = battingTeam ? TOURNAMENT_TEAMS[battingTeam]?.players || [] : [];
  const allowedBowlers = bowlingTeam ? getAllowedBowlers(bowlingTeam) : [];

  const usedStarsForBatTeam = battingTeam ? tournament.usedStarPlayers[battingTeam] || [] : [];
  const usedRotForBatTeam = battingTeam ? tournament.usedRotatingOpeners[battingTeam] || [] : [];

  const isLeague = stage === 'LEAGUE';

  const handleSelectBatting = (nextBat) => {
    setBattingTeam(nextBat);
    const nextSquad = nextBat ? TOURNAMENT_TEAMS[nextBat]?.players || [] : [];
    setStrikerName(nextSquad[0]?.name || '');
    setNonStrikerName(nextSquad[1]?.name || '');
    setErrorMsg('');
    if (nextBat && pairTeams.length === 2) {
      const other = pairTeams.find((t) => t !== nextBat) || '';
      setBowlingTeam(other);
      setBowlerName(other ? getAllowedBowlers(other)[0]?.name || '' : '');
    }
  };

  const handleSelectBowling = (nextBowl) => {
    setBowlingTeam(nextBowl);
    setBowlerName(nextBowl ? getAllowedBowlers(nextBowl)[0]?.name || '' : '');
    setErrorMsg('');
    if (nextBowl && pairTeams.length === 2) {
      const other = pairTeams.find((t) => t !== nextBowl) || '';
      setBattingTeam(other);
      const otherSquad = other ? TOURNAMENT_TEAMS[other]?.players || [] : [];
      setStrikerName(otherSquad[0]?.name || '');
      setNonStrikerName(otherSquad[1]?.name || '');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-black text-white">Setup Match (Toss &amp; Lineup)</h2>
            {tournament?.lotteryConfirmed && pairTeams.length === 2 && (
              <p className="text-xs text-emerald-400 font-semibold">
                Scheduled Teams: {pairTeams[0]} &amp; {pairTeams[1]} ({matchup.time}) — select who bats &amp; bowls first
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {!tournament?.lotteryConfirmed && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs font-bold text-amber-200">
            Step 1 required: Set and lock Team Order (1–5) first before setting up a match.
          </div>
        )}

        {errorMsg && (
          <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/50 text-xs font-bold text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">Match #</label>
            <input
              type="number"
              min="1"
              max="10"
              value={matchNumber}
              onChange={(e) => {
                const nextNo = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1));
                setMatchNumber(nextNo);
              }}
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
            <label className="text-xs font-bold text-emerald-400 block mb-1">Batting Team (1st Inn)</label>
            <select
              value={battingTeam}
              disabled={!tournament?.lotteryConfirmed}
              onChange={(e) => handleSelectBatting(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white disabled:opacity-50"
            >
              <option value="">Select Batting Team</option>
              {pairTeams.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-amber-400 block mb-1">Bowling Team (1st Inn)</label>
            <select
              value={bowlingTeam}
              disabled={!tournament?.lotteryConfirmed}
              onChange={(e) => handleSelectBowling(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white disabled:opacity-50"
            >
              <option value="">Select Bowling Team</option>
              {pairTeams.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-slate-400 block mb-1">
              Overs (Default 5)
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
              Opening Bowler {bowlingTeam ? `(${bowlingTeam})` : ''}
            </label>
            <select
              value={bowlerName}
              disabled={!bowlingTeam}
              onChange={(e) => setBowlerName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm disabled:opacity-50"
            >
              <option value="">Select Opening Bowler</option>
              {allowedBowlers.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.role})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800">
          <div>
            <label className="text-xs font-bold text-amber-400 block mb-1">
              Opening Striker {battingTeam ? `(${battingTeam})` : ''}
            </label>
            <select
              value={strikerName}
              disabled={!battingTeam}
              onChange={(e) => setStrikerName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm disabled:opacity-50"
            >
              <option value="">Select Opening Striker</option>
              {battingSquad.map((p) => {
                const used = isLeague && usedStarsForBatTeam.includes(p.name);
                return (
                  <option key={p.name} value={p.name}>
                    {p.name} {used ? '(Used)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-emerald-400 block mb-1">
              Opening Non-Striker {battingTeam ? `(${battingTeam})` : ''}
            </label>
            <select
              value={nonStrikerName}
              disabled={!battingTeam}
              onChange={(e) => setNonStrikerName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm disabled:opacity-50"
            >
              <option value="">Select Opening Non-Striker</option>
              {battingSquad.map((p) => {
                const used = isLeague && usedRotForBatTeam.includes(p.name);
                return (
                  <option key={p.name} value={p.name}>
                    {p.name} {used ? '(Used)' : ''}
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (!tournament?.lotteryConfirmed) {
                setErrorMsg('Set and lock Team Order (1–5) first.');
                return;
              }
              if (!battingTeam || !bowlingTeam) {
                setErrorMsg('Select Batting Team and Bowling Team after the toss.');
                return;
              }
              if (battingTeam === bowlingTeam) {
                setErrorMsg('Batting Team and Bowling Team must be different.');
                return;
              }
              if (!bowlerName) {
                setErrorMsg('Please select an Opening Bowler.');
                return;
              }
              if (!strikerName || !nonStrikerName) {
                setErrorMsg('Please select both Opening Striker and Opening Non-Striker.');
                return;
              }
              if (strikerName === nonStrikerName) {
                setErrorMsg('Opening Striker and Opening Non-Striker must be different players.');
                return;
              }
              onStartMatch({
                matchStarted: true,
                stage,
                matchNumber,
                matchTitle:
                  isLeague
                    ? `LEAGUE MATCH ${matchNumber} • ${battingTeam} vs ${bowlingTeam}`
                    : `${stage} • ${battingTeam} vs ${bowlingTeam}`,
                battingTeam,
                bowlingTeam,
                totalOvers,
                bowlerName,
                starPlayer: isLeague ? strikerName : null,
                rotatingOpener: isLeague ? nonStrikerName : null,
                strikerName,
                nonStrikerName,
              });
            }}
            className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            Start Match &amp; Sync LED
          </button>
        </div>
      </div>
    </div>
  );
}
