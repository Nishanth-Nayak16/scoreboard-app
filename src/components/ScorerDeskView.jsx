import React, { useState } from 'react';
import BallPill from './BallPill';
import { calculateRunRate, calculateStrikeRate, formatOvers } from '../data/tournamentData';

export default function ScorerDeskView({
  matchState,
  history,
  isLeagueStage,
  isPowerPlay,
  currentOverNumber,
  maxBowlerOvers,
  onRetireStarPlayer,
  onOpenChangeBowler,
  onSwapStrike,
  onUndo,
  onRunClick,
  onOpenExtra,
  onOpenWicket,
  tournament,
  onOpenTeamOrder,
  onOpenPlayoffOrder,
  onOpenSetup,
  onStartNextInnings,
  onOpenNextScheduledMatch,
}) {
  const [selectedRuns, setSelectedRuns] = useState(0);

  if (!matchState.matchStarted) {
    const orderLocked = Boolean(tournament?.lotteryConfirmed);
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto p-6 flex items-center justify-center">
        <div className="w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center space-y-5">
          <span className="inline-block px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 font-black text-xs uppercase tracking-widest">
            {orderLocked ? 'Step 2: Setup Match in Locked Order' : 'Step 1: Set Team Order First'}
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-white uppercase">
            Game About to Start
          </h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {orderLocked
              ? `Team order is locked (${(tournament.seedOrder || []).join(' → ')}). Setup Match to begin.`
              : 'Enter and lock the 1–5 Team Order first. Match setup unlocks immediately after.'}
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            {!orderLocked ? (
              <button
                type="button"
                onClick={onOpenTeamOrder}
                className="px-7 py-3.5 rounded-2xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-sm cursor-pointer shadow-lg"
              >
                Set Team Order (1–5)
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSetup}
                className="px-7 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
              >
                Setup Match
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  const isMatchOver = Boolean(matchState.matchResult);

  const handleDeliveryAction = (type) => {
    if (isMatchOver) return;
    if (type === 'WIDE') {
      onOpenExtra('wide', selectedRuns);
    } else if (type === 'BYE') {
      if (selectedRuns === 0) return;
      onOpenExtra('bye', selectedRuns);
    } else if (type === 'NO_BALL') {
      onOpenExtra('noball', selectedRuns);
    } else if (type === 'OUT') {
      onOpenWicket('OUT', selectedRuns);
    } else {
      onRunClick(selectedRuns);
    }
    setSelectedRuns(0);
  };

  const starIsDismissed = (matchState.dismissedBatters || []).includes(matchState.starPlayer);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Score & Batters */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-emerald-400">
              {matchState.battingTeam} vs {matchState.bowlingTeam}
            </span>
            {isPowerPlay && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-400 text-slate-950">
                OVER 3 POWER PLAY
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="text-5xl font-black text-white">
              {matchState.runs}
              <span className="text-slate-500 mx-1">/</span>
              <span className="text-amber-400">{matchState.wickets}</span>
            </div>
            <div className="text-right">
              <div className="text-2xl font-extrabold text-slate-100">
                {formatOvers(matchState.legalBalls)} / {matchState.totalOvers} ov
              </div>
              <div className="text-xs text-emerald-400 font-bold">
                CRR: {calculateRunRate(matchState.runs, matchState.legalBalls)}
              </div>
            </div>
          </div>

          {matchState.innings === 2 && matchState.targetScore && !matchState.matchResult && (
            <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs sm:text-sm font-black text-amber-300 flex flex-wrap items-center justify-between gap-2">
              <span>
                NEED {Math.max(0, matchState.targetScore - matchState.runs)} RUNS IN{' '}
                {Math.max(0, matchState.totalOvers * 6 - matchState.legalBalls)} BALLS
              </span>
              <span className="text-emerald-300">TARGET: {matchState.targetScore}</span>
            </div>
          )}

          {matchState.innings === 1 && matchState.inningsBreakReady && (
            <div className="p-4 rounded-xl bg-amber-500/15 border border-amber-400/60 space-y-3">
              <div className="text-sm font-black text-amber-300">
                1st Innings Complete ({matchState.inningsBreakReady.firstInningsScore}) • Target:{' '}
                {matchState.inningsBreakReady.target}
              </div>
              <button
                type="button"
                onClick={onStartNextInnings}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
              >
                Start 2nd Innings ({matchState.inningsBreakReady.nextBattingTeam} Batting)
              </button>
            </div>
          )}

          {matchState.matchResult && (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/60 space-y-3">
              <div className="text-base font-black text-emerald-300">{matchState.matchResult.summary}</div>
              {matchState.matchResult.winner === 'TIE' ? (
                <button
                  type="button"
                  onClick={onOpenSetup}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm cursor-pointer"
                >
                  Setup Super Over
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenNextScheduledMatch || onOpenSetup}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer"
                >
                  Setup Next Match
                </button>
              )}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase text-slate-400">
              {isLeagueStage && matchState.starPlayer
                ? `Star Player: ${matchState.starPlayer}${matchState.starPlayerRetired ? ' (Retired)' : ''}`
                : 'Active Batters'}
            </span>
            {isLeagueStage &&
              matchState.starPlayer &&
              !matchState.starPlayerRetired &&
              !starIsDismissed && (
                <button
                  type="button"
                  onClick={onRetireStarPlayer}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-black border border-amber-400/50 cursor-pointer"
                >
                  Retire Star Player
                </button>
              )}
          </div>

          {[matchState.striker, matchState.nonStriker].map((b, idx) => {
            const isStriker = idx === 0;
            return (
              <div
                key={`${b.name}-${idx}`}
                className={`p-3.5 rounded-xl border flex items-center justify-between ${
                  isStriker ? 'bg-slate-950 border-emerald-500/50' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div>
                  <div className="font-black text-white flex items-center gap-2">
                    <span>{b.name}</span>
                    {isStriker && <span className="text-emerald-400">*</span>}
                  </div>
                  <div className="text-xs text-slate-400">
                    4s: {b.fours || 0} • SR: {calculateStrikeRate(b.runs, b.balls)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-black text-white">{b.runs}</div>
                  <div className="text-xs text-slate-400">({b.balls})</div>
                </div>
              </div>
            );
          })}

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
              type="button"
              disabled={isMatchOver}
              onClick={onOpenChangeBowler}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
            >
              Change Bowler
            </button>
          </div>
        </div>
      </div>

      {/* Right: 1–10 Run Buttons + Delivery Type + Out Controls */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-black uppercase text-emerald-400">
              1. Select Runs (Selected: {selectedRuns}) → 2. Click Delivery Type
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={isMatchOver}
                onClick={onSwapStrike}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Swap Strike (S)
              </button>
              <button
                type="button"
                disabled={isMatchOver || history.length === 0}
                onClick={onUndo}
                className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 text-xs font-bold text-amber-300 border border-amber-500/40 cursor-pointer"
              >
                Undo (Z)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 gap-2.5">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((runs) => (
              <button
                key={runs}
                type="button"
                disabled={isMatchOver}
                onClick={() => setSelectedRuns(runs)}
                className={`h-16 rounded-2xl font-black text-2xl border transition-transform active:scale-95 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                  selectedRuns === runs
                    ? 'bg-amber-400 text-slate-950 border-amber-300'
                    : 'bg-slate-950 hover:bg-slate-800 text-white border-slate-800'
                }`}
              >
                {runs}
              </button>
            ))}
          </div>

          {/* Legal Deliveries */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isMatchOver}
              onClick={() => handleDeliveryAction('NORMAL')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-500/40"
            >
              Normal Run
            </button>
            <button
              type="button"
              disabled={isMatchOver || selectedRuns === 0}
              onClick={() => handleDeliveryAction('BYE')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-200 border-indigo-400/40"
            >
              Bye
            </button>
          </div>

          {/* Separate Extras: Wide & No Ball */}
          <div className="pt-2 border-t border-slate-800 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isMatchOver}
              onClick={() => handleDeliveryAction('WIDE')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/40"
            >
              Wide
            </button>
            <button
              type="button"
              disabled={isMatchOver}
              onClick={() => handleDeliveryAction('NO_BALL')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/40"
            >
              No Ball
            </button>
          </div>

          {/* Separate Single OUT Button */}
          <div className="pt-2 border-t border-slate-800">
            <button
              type="button"
              disabled={isMatchOver}
              onClick={() => handleDeliveryAction('OUT')}
              className="w-full py-4 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-black text-base uppercase tracking-wider cursor-pointer"
            >
              OUT{selectedRuns > 0 ? ` (+${selectedRuns} run${selectedRuns === 1 ? '' : 's'})` : ''}
            </button>
          </div>
        </div>

        {/* This Over Timeline */}
        {matchState.legalBalls < matchState.totalOvers * 6 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-black uppercase text-slate-400">
              Current Over ({currentOverNumber} of {matchState.totalOvers})
            </div>
            <div className="flex items-center gap-2 flex-wrap min-h-[2.5rem]">
              {matchState.currentOverBalls.length === 0 ? (
                <span className="text-xs text-slate-500">Ready for first delivery...</span>
              ) : (
                matchState.currentOverBalls.map((ball, idx) => <BallPill key={idx} ball={ball} />)
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
