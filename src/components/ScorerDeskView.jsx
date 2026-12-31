import React from 'react';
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

  const retiredStarAvailable =
    matchState.wickets >= 9 && (matchState.retiredStarPlayers || []).length > 0;

  return (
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

              {matchState.innings === 2 && matchState.targetScore && !matchState.matchResult && (
                <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs sm:text-sm font-black text-amber-300 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    NEED {Math.max(0, matchState.targetScore - matchState.runs)} RUNS IN{' '}
                    {Math.max(0, matchState.totalOvers * 6 - matchState.legalBalls)} BALLS
                  </span>
                  <span className="text-emerald-300">TARGET: {matchState.targetScore}</span>
                </div>
              )}
          </div>

          {retiredStarAvailable && (
            <div className="mt-3 p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-xs font-bold text-amber-200">
              9 wickets down — Retired Star Player ({matchState.retiredStarPlayers.join(', ')}) is eligible to bat again!
            </div>
          )}

          {matchState.innings === 1 && matchState.inningsBreakReady && (
            <div className="mt-4 p-4 rounded-xl bg-amber-500/15 border border-amber-400/60 space-y-3">
              <div className="text-sm font-black text-amber-300">
                1st Innings Complete ({matchState.inningsBreakReady.firstInningsScore}) • Target:{' '}
                {matchState.inningsBreakReady.target}
              </div>
              <div className="text-xs text-slate-300">
                Need to fix the last ball? Use <b>Undo (Z)</b> before starting the next innings.
              </div>
              <button
                type="button"
                onClick={onStartNextInnings}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm cursor-pointer shadow-lg"
              >
                Start 2nd Innings ({matchState.inningsBreakReady.nextBattingTeam} Batting)
              </button>
            </div>
          )}

          {matchState.matchResult && (
            <div className="mt-4 p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 space-y-3">
              <div className="text-sm font-black text-emerald-300">
                🏆 {matchState.matchResult.summary}
                {isLeagueStage && matchState.matchResult.winner !== 'TIE'
                  ? ' • +2 Points Added'
                  : ''}
              </div>
              {isLeagueStage && matchState.matchNumber < 10 && (
                <button
                  type="button"
                  onClick={onOpenNextScheduledMatch}
                  className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Setup Next Scheduled Match (Match {matchState.matchNumber + 1})
                </button>
              )}
              {isLeagueStage && matchState.matchNumber >= 10 && (
                <button
                  type="button"
                  onClick={onOpenPlayoffOrder}
                  className="w-full py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-black text-xs cursor-pointer"
                >
                  Group Stage Complete — Set Playoff Team Order
                </button>
              )}
            </div>
          )}
        </div>

        {/* Star Player & Crease */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase text-slate-400">
              {isLeagueStage
                ? `Star Player: ${matchState.starPlayer || 'None'} ${matchState.starPlayerRetired ? '(Retired)' : ''}`
                : 'Star Player Disabled (Knockout/Super Over)'}
            </span>
            {isLeagueStage && matchState.starPlayer && !matchState.starPlayerRetired && (
              <button
                onClick={onRetireStarPlayer}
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
              disabled={isMatchOver}
                onClick={onOpenChangeBowler}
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
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-black uppercase text-rose-400">
              Runs (6 &amp; OUT in Wicket / OUT)
            </span>
            <div className="flex gap-2">
              <button
                disabled={isMatchOver}
                onClick={onSwapStrike}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Swap Strike (S)
              </button>
              <button
                disabled={history.length === 0}
                disabled={isMatchOver || history.length === 0}
                onClick={onUndo}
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
                disabled={isMatchOver}
                onClick={() => onRunClick(runs)}
                className={`h-20 rounded-2xl font-black text-3xl border transition-transform active:scale-95 cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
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
              onClick={() => onOpenExtra('wide', 0)}
              className="py-4 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-black text-sm cursor-pointer"
            >
              WIDE
            </button>
            <button
              onClick={() => onOpenExtra('noball', 0)}
              className="py-4 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-200 font-black text-sm cursor-pointer"
            >
              NO BALL
            </button>
            <button
              onClick={() => onOpenExtra('bye', 1)}
              className="py-4 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 font-black text-sm cursor-pointer"
            >
              BYE
            </button>
            <button
              disabled={isMatchOver}
              onClick={onOpenWicket}
              className="py-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm cursor-pointer"
            >
              WICKET / OUT (W)
            </button>
          </div>
        </div>

        {/* This Over Timeline (hidden once max overs are completed) */}
        {matchState.legalBalls < matchState.totalOvers * 6 && (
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
        )}
      </div>
    </main>
  );
}
