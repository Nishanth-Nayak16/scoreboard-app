import React, { useState } from 'react';
import { X } from 'lucide-react';
import { TEAM_CODES, TOURNAMENT_TEAMS, getAllowedBowlers } from '../data/tournamentData';

export default function SetupNextMatchModal({ match, tournament, onClose, onStartMatch }) {
  const [stage, setStage] = useState(match.stage || 'LEAGUE');
  const [matchNumber, setMatchNumber] = useState((match.matchNumber || 0) + 1);
  const [battingTeam, setBattingTeam] = useState(match.battingTeam);
  const [bowlingTeam, setBowlingTeam] = useState(match.bowlingTeam);
  const [totalOvers, setTotalOvers] = useState(match.totalOvers || 5);
  const [starPlayer, setStarPlayer] = useState('');
  const [rotatingOpener, setRotatingOpener] = useState('');

  const battingSquad = TOURNAMENT_TEAMS[battingTeam]?.players || [];
  const bowlingSquad = TOURNAMENT_TEAMS[bowlingTeam]?.players || [];
  const allowedBowlers = getAllowedBowlers(bowlingTeam);
  const [bowlerName, setBowlerName] = useState(allowedBowlers[0]?.name || '');
  const [wicketKeeper, setWicketKeeper] = useState(
    bowlingSquad.find((p) => p.name !== (allowedBowlers[0]?.name || ''))?.name ||
      bowlingSquad[0]?.name ||
      ''
  );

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
                const squad = TOURNAMENT_TEAMS[nextBowl]?.players || [];
                setWicketKeeper(squad.find((p) => p.name !== firstAllowed)?.name || squad[0]?.name || '');
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {TEAM_CODES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
              Opening Bowler ({bowlingTeam})
            </label>
            <select
              value={bowlerName}
              onChange={(e) => setBowlerName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {allowedBowlers.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name} ({b.role})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-emerald-400 block mb-1">
              Wicket Keeper ({bowlingTeam})
            </label>
            <select
              value={wicketKeeper}
              onChange={(e) => setWicketKeeper(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm"
            >
              {bowlingSquad.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name}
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
                wicketKeeper,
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
