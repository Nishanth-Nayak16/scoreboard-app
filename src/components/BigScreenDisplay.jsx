import React, { useState, useEffect } from 'react';
import BallPill from './BallPill';
import { calculateRunRate, formatOvers } from '../data/tournamentData';

export default function BigScreenDisplay({ match, isPowerPlay, onExitToScorer }) {
  const [selectedOverIdx, setSelectedOverIdx] = useState(null);

  const oversList = [
    ...(match.recentOversSummary || []),
    ...(match.currentOverBalls?.length > 0
      ? [
          {
            overNum: (match.recentOversSummary?.length || 0) + 1,
            bowler: match.bowler?.name,
            runs: match.currentOverBalls.reduce((s, b) => s + b.runs, 0),
            wickets: match.currentOverBalls.filter((b) => b.type === 'wicket').length,
            balls: match.currentOverBalls,
            inProgress: true,
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (oversList.length === 0) {
      setSelectedOverIdx(null);
      return;
    }
    setSelectedOverIdx((prev) => {
      if (prev === null || prev >= oversList.length) return oversList.length - 1;
      return prev;
    });
  }, [oversList.length]);

  const activeOver =
    selectedOverIdx !== null && oversList[selectedOverIdx]
      ? oversList[selectedOverIdx]
      : null;

  const totalBalls = match.totalOvers * 6;
  const ballsLeft = Math.max(0, totalBalls - match.legalBalls);
  const runsNeeded =
    match.innings === 2 && match.targetScore
      ? Math.max(0, match.targetScore - match.runs)
      : null;

  const bowlersArray = Object.values(match.bowlingScorecard || {});

  return (
    <div className="min-h-screen w-full bg-[#050811] text-white flex flex-col justify-between p-5 sm:p-8 select-none relative overflow-x-hidden group">
      <div className="fixed top-4 right-4 z-50 opacity-30 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onExitToScorer}
          className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer shadow-lg"
        >
          Back to Scorer
        </button>
      </div>

      {match.activeBanner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-10 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-5xl rounded-3xl p-12 text-center border-4 border-amber-300 bg-gradient-to-br from-emerald-700 via-slate-900 to-slate-950 shadow-2xl">
            <div className="text-6xl sm:text-8xl font-black uppercase">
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

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-wide">
            {match.tournamentName}
          </h1>
          <p className="text-base sm:text-lg font-bold text-amber-400 uppercase">
            {match.matchTitle} • {match.battingTeam} vs {match.bowlingTeam} • WK: {match.wicketKeeper || '—'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isPowerPlay && (
            <span className="px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-xl animate-pulse">
              POWER PLAY (OVER 3)
            </span>
          )}
          <span className="px-4 py-2 rounded-xl bg-rose-600 text-white font-black text-lg">
            6 = OUT
          </span>
        </div>
      </header>

      {/* Main Score & Players */}
      <section className="my-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 sm:p-8">
            <div className="text-2xl font-black text-emerald-400 uppercase mb-2">
              {match.battingTeam} ({match.stage})
            </div>
            <div className="flex items-baseline gap-6 flex-wrap">
              <div className="text-7xl sm:text-8xl font-black leading-none">
                {match.runs}
                <span className="text-slate-600 mx-2">/</span>
                <span className="text-amber-400">{match.wickets}</span>
              </div>
              <div>
                <div className="text-3xl font-black">
                  {formatOvers(match.legalBalls)} / {match.totalOvers} OV
                </div>
                <div className="text-xl font-bold text-emerald-400">
                  CRR: {calculateRunRate(match.runs, match.legalBalls)}
                </div>
              </div>
            </div>

            {match.matchResult ? (
              <div className="mt-5 pt-4 border-t-2 border-slate-800 text-2xl sm:text-3xl font-black text-emerald-400">
                🏆 {match.matchResult.summary}
              </div>
            ) : (
              runsNeeded !== null && (
                <div className="mt-5 pt-4 border-t-2 border-slate-800 text-2xl font-black text-amber-400">
                  NEED {runsNeeded} IN {ballsLeft} BALLS (TARGET {match.targetScore})
                </div>
              )
            )}
          </div>

          {/* Batting Scorecard (Each Player Name) */}
          <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-5">
            <div className="text-sm font-black uppercase text-emerald-400 mb-3">
              Batting Scorecard — {match.battingTeam}
            </div>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {(match.battingScorecard || []).map((b, i) => {
                const isStriker = b.name === match.striker?.name && b.status === 'not out';
                const isNonStriker = b.name === match.nonStriker?.name && b.status === 'not out';
                return (
                  <div
                    key={`${b.name}-${i}`}
                    className={`flex items-center justify-between px-4 py-2 rounded-xl text-base ${
                      isStriker
                        ? 'bg-emerald-500/20 border-l-4 border-emerald-400 font-black'
                        : isNonStriker
                        ? 'bg-slate-800/70 font-bold'
                        : 'bg-slate-950/60 text-slate-300'
                    }`}
                  >
                    <div className="truncate pr-3">
                      <span>{b.name}</span>
                      {isStriker && <span className="ml-1.5 text-emerald-400">*</span>}
                      <span className="ml-2 text-xs text-slate-400 font-semibold">
                        ({b.status})
                      </span>
                    </div>
                    <div className="whitespace-nowrap font-black">
                      {b.runs} <span className="text-xs text-slate-400">({b.balls})</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bowling Scorecard */}
          <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-5">
            <div className="text-sm font-black uppercase text-amber-400 mb-3">
              Bowling Figures — {match.bowlingTeam}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {bowlersArray.map((bw) => (
                <div
                  key={bw.name}
                  className={`flex items-center justify-between px-3.5 py-2 rounded-xl border ${
                    bw.name === match.bowler?.name
                      ? 'bg-amber-500/15 border-amber-400/50'
                      : 'bg-slate-950/60 border-slate-800'
                  }`}
                >
                  <span className="font-bold truncate pr-2">{bw.name}</span>
                  <span className="font-black text-amber-300 whitespace-nowrap">
                    {bw.wickets}-{bw.runs} ({formatOvers(bw.legalBalls)})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Over History Selector & Live Commentary */}
        <div className="lg:col-span-6 bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 space-y-5">
          <div>
            <div className="text-sm font-black uppercase text-amber-400 mb-2">
              Over History (Click an Over for Commentary)
            </div>
            <div className="flex flex-wrap gap-2">
              {oversList.length === 0 ? (
                <span className="text-slate-500 text-sm">No overs bowled yet.</span>
              ) : (
                oversList.map((ov, idx) => (
                  <button
                    key={ov.overNum}
                    type="button"
                    onClick={() => setSelectedOverIdx(idx)}
                    className={`px-4 py-2.5 rounded-2xl border font-black text-sm cursor-pointer transition-all ${
                      selectedOverIdx === idx
                        ? 'bg-amber-400 text-slate-950 border-amber-200 scale-105'
                        : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-amber-400/60'
                    }`}
                  >
                    Over {ov.overNum} • {ov.runs}r/{ov.wickets}w
                    {ov.inProgress ? ' (LIVE)' : ''}
                  </button>
                ))
              )}
            </div>
          </div>

          {activeOver && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="text-xl font-black text-emerald-400">
                    Over {activeOver.overNum} Summary
                  </div>
                  <div className="text-sm text-amber-300 font-bold">
                    Bowler: {activeOver.bowler || '—'}
                  </div>
                </div>
                <div className="text-lg font-black text-white">
                  {activeOver.runs} Runs • {activeOver.wickets} Wicket
                  {activeOver.wickets === 1 ? '' : 's'}
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {(activeOver.balls || []).map((b, i) =>
                  typeof b === 'string' ? (
                    <span key={i} className="px-3 py-1.5 rounded-xl bg-slate-800 font-black">
                      {b}
                    </span>
                  ) : (
                    <BallPill key={i} ball={b} size="md" />
                  )
                )}
              </div>

              <div className="space-y-2.5 max-h-[26rem] overflow-y-auto pr-1">
                {(activeOver.balls || []).map((b, i) =>
                  typeof b === 'string' ? (
                    <div key={i} className="p-3 rounded-xl bg-slate-900 text-sm font-bold">
                      {b}
                    </div>
                  ) : (
                    <div
                      key={i}
                      className={`p-3.5 rounded-xl border ${
                        b.type === 'wicket'
                          ? 'bg-rose-950/50 border-rose-500/50'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-black uppercase text-amber-400">
                          Ball {i + 1} • {b.label}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">
                          Bowler: {b.bowler || activeOver.bowler || '—'} • Striker:{' '}
                          <b className="text-white">{b.striker || '—'}</b> • Non-Striker:{' '}
                          {b.nonStriker || '—'}
                        </span>
                      </div>
                      <div className="text-sm text-slate-100 font-semibold mt-1">
                        {b.commentary || `${b.bowler || 'Bowler'} to ${b.striker || 'Batter'}: ${b.label}`}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom Current Over Strip */}
      <footer className="bg-slate-900/95 border-2 border-slate-800 rounded-3xl px-6 py-4 flex items-center gap-3 flex-wrap">
        <span className="text-xl font-black text-slate-300">THIS OVER:</span>
        {match.currentOverBalls.length === 0 ? (
          <span className="text-lg text-slate-500 font-bold">Ready for next over...</span>
        ) : (
          match.currentOverBalls.map((b, i) => (
            <BallPill
              key={i}
              ball={b}
              size="lg"
              onClick={() => setSelectedOverIdx(Math.max(0, oversList.length - 1))}
            />
          ))
        )}
      </footer>
    </div>
  );
}
