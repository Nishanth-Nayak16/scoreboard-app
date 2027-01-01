import React, { useState } from 'react';
import BallPill from './BallPill';
import { calculateRunRate, calculateStrikeRate, formatOvers } from '../data/tournamentData';

const QUICK_LED_MESSAGES = [
  "That's smashed away!",
  'Cracking shot!',
  'Clean bowled!',
  'Knocked him over!',
  'What a catch!',
  'Absolute stunner!',
  'Excellent running!',
  'Game on!',
  "Oops! That's gone!",
];

export default function ScorerDeskView({
  matchState,
  history,
  isLeagueStage,
  isPowerPlay,
  currentOverNumber,
  maxBowlerOvers,
  onRetireStarPlayer,
  onOpenChangeBatter,
  onRetireBatter,
  onShowBanner,
  onClearBanner,
  onOpenChangeBowler,
  onSwapStrike,
  onUndo,
  onRunClick,
  onOpenExtra,
  onOpenWicket,
  onOpenSpecialOut,
  pendingNewBatter,
  availableNextBatters = [],
  nextPlayerInput,
  onChangeNextPlayer,
  onConfirmNewBatter,
  tournament,
  onOpenTeamOrder,
  onOpenPlayoffOrder,
  onOpenSetup,
  onStartNextInnings,
  onOpenNextScheduledMatch,
}) {
  const [selectedRuns, setSelectedRuns] = useState(0);
  const [bannerInput, setBannerInput] = useState('');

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
  const isWaitingForBatter = Boolean(pendingNewBatter);
  const isScoringDisabled = isMatchOver || isWaitingForBatter;

  const handleDeliveryAction = (type) => {
    if (isScoringDisabled) return;
    if (type === 'WIDE') {
      onOpenExtra('wide', selectedRuns);
    } else if (type === 'BYE') {
      if (selectedRuns === 0) return;
      onOpenExtra('bye', selectedRuns);
    } else if (type === 'NO_BALL') {
      onOpenExtra('noball', selectedRuns);
    } else if (type === 'OUT') {
      onOpenWicket('OUT', selectedRuns);
    } else if (type === 'RUN_OUT') {
      onOpenWicket('RUN_OUT', selectedRuns);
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
            const slot = isStriker ? 'striker' : 'nonStriker';
            const isReplacingThisSlot = pendingNewBatter && pendingNewBatter.replacedSlot === slot;
            if (isReplacingThisSlot) {
              return (
                <div
                  key={`replace-${slot}`}
                  className="p-3.5 rounded-xl border-2 border-amber-400 bg-slate-950 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black uppercase text-amber-400">
                      Select Next {isStriker ? 'Striker *' : 'Non-Striker'}
                    </span>
                    <span className="text-[11px] font-bold text-rose-400">
                      {pendingNewBatter.outBatterName} — Out / Retired
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={nextPlayerInput}
                      onChange={(e) => onChangeNextPlayer(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-bold"
                    >
                      {availableNextBatters.length === 0 ? (
                        <option value="">No batters available</option>
                      ) : (
                        availableNextBatters.map((p) => (
                          <option key={p.name} value={p.name}>
                            {p.label}
                          </option>
                        ))
                      )}
                    </select>
                    <button
                      type="button"
                      disabled={!nextPlayerInput}
                      onClick={onConfirmNewBatter}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-black text-xs uppercase cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              );
            }
            return (
              <div
                key={`${b.name}-${idx}`}
                className={`p-3.5 rounded-xl border space-y-2.5 ${
                  isStriker ? 'bg-slate-950 border-emerald-500/50' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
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
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    disabled={isMatchOver}
                    onClick={() => onOpenChangeBatter(slot)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-[11px] font-bold text-slate-200 cursor-pointer"
                  >
                    Change Batter
                  </button>
                  <button
                    type="button"
                    disabled={isMatchOver}
                    onClick={() => onRetireBatter(slot)}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 disabled:opacity-40 text-[11px] font-bold text-amber-300 border border-amber-400/40 cursor-pointer"
                  >
                    Retire
                  </button>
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
                disabled={isScoringDisabled}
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
              disabled={isScoringDisabled}
              onClick={() => handleDeliveryAction('NORMAL')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border-emerald-500/40"
            >
              Normal Run
            </button>
            <button
              type="button"
              disabled={isScoringDisabled || selectedRuns === 0}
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
              disabled={isScoringDisabled}
              onClick={() => handleDeliveryAction('WIDE')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 border-sky-400/40"
            >
              Wide
            </button>
            <button
              type="button"
              disabled={isScoringDisabled}
              onClick={() => handleDeliveryAction('NO_BALL')}
              className="py-3.5 px-3 rounded-xl border text-sm font-black cursor-pointer disabled:opacity-40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 border-amber-400/40"
            >
              No Ball
            </button>
          </div>

          {/* OUT Controls: 1. Bowler OUT, 2. RUN OUT (not credited to bowler), 3. SPECIAL OUT */}
          <div className="pt-2 border-t border-slate-800 space-y-2.5">
            <button
              type="button"
              disabled={isScoringDisabled}
              onClick={() => handleDeliveryAction('OUT')}
              className="w-full py-3.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-40 text-white font-black text-sm uppercase tracking-wide cursor-pointer"
            >
              OUT (Bowled | Caught | Stumped | 6 out | Other)
              {selectedRuns > 0 ? ` (+${selectedRuns} run${selectedRuns === 1 ? '' : 's'})` : ''}
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isScoringDisabled}
                onClick={() => handleDeliveryAction('RUN_OUT')}
                className="w-full py-3 px-3 rounded-xl bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                RUN OUT{selectedRuns > 0 ? ` (+${selectedRuns} run${selectedRuns === 1 ? '' : 's'})` : ''}
              </button>
              <button
                type="button"
                disabled={isScoringDisabled}
                onClick={() => {
                  onOpenSpecialOut(selectedRuns);
                  setSelectedRuns(0);
                }}
                className="w-full py-3 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-amber-300 border border-amber-400/40 font-black text-xs uppercase tracking-wider cursor-pointer"
              >
                SPECIAL OUT (NO BALL / BYE + OUT)
              </button>
            </div>
          </div>
        </div>

        {/* This Over Timeline */}
        {matchState.legalBalls < matchState.totalOvers * 6 && (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="text-xs font-black uppercase text-slate-400">
              Current Over ({currentOverNumber} of {matchState.totalOvers})
            </div>
            <div className="flex items-center gap-2 flex-nowrap overflow-x-auto pb-1 min-h-[2.75rem]">
              {matchState.currentOverBalls.length === 0 ? (
                <span className="text-xs text-slate-500 whitespace-nowrap">Ready for first delivery...</span>
              ) : (
                matchState.currentOverBalls.map((ball, idx) => (
                  <div key={idx} className="shrink-0">
                    <BallPill ball={ball} />
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Custom LED Banner */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase text-amber-400">
              LED Screen Message Banner ({bannerInput.length}/20)
            </span>
            {matchState.activeBanner && (
              <button
                type="button"
                onClick={onClearBanner}
                className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 cursor-pointer"
              >
                Hide Banner
              </button>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = bannerInput.trim().slice(0, 20);
              if (!trimmed) return;
              onShowBanner(trimmed);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              maxLength={20}
              value={bannerInput}
              onChange={(e) => setBannerInput(e.target.value.slice(0, 20))}
              placeholder="Type message (max 20 chars)..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white placeholder-slate-500"
            />
            <button
              type="submit"
              disabled={!bannerInput.trim()}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black text-xs uppercase cursor-pointer"
            >
              Show
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {QUICK_LED_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                onClick={() => {
                  setBannerInput(msg);
                  onShowBanner(msg);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-slate-200 cursor-pointer"
              >
                {msg}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
