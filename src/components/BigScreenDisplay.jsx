import React from 'react';
import BallPill from './BallPill';
import { calculateEconomy, calculateRunRate, calculateStrikeRate, formatOvers } from '../data/tournamentData';

const SPONSOR_SLIDES = [
  '/sponsors/sponsor-1.jpg',
  '/sponsors/sponsor-2.jpg',
  '/sponsors/sponsor-3.jpg',
  '/sponsors/sponsor-4.jpg',
];

export default function BigScreenDisplay({ match, isPowerPlay, sponsorState, onExitToScorer }) {
  const showSponsorOverlay = Boolean(sponsorState?.visible);
  const sponsorIdx = ((sponsorState?.index || 0) % SPONSOR_SLIDES.length + SPONSOR_SLIDES.length) % SPONSOR_SLIDES.length;
  const activeSponsorSrc = SPONSOR_SLIDES[sponsorIdx];

  const sponsorOverlay = showSponsorOverlay ? (
    <div className="fixed inset-0 z-40 bg-[#050811] flex flex-col items-center justify-center p-4 sm:p-6">
      <img
        src={activeSponsorSrc}
        alt={`Sponsor ${sponsorIdx + 1}`}
        className="max-h-[90vh] max-w-[96vw] w-auto h-auto object-contain rounded-2xl shadow-2xl border border-amber-400/30"
      />
      <div className="mt-3 flex items-center gap-2">
        {SPONSOR_SLIDES.map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === sponsorIdx ? 'w-8 bg-amber-400' : 'w-2 bg-slate-600'
            }`}
          />
        ))}
      </div>
    </div>
  ) : null;

  if (!match.matchStarted) {
    return (
      <div className="min-h-screen w-full bg-[#050811] text-white flex flex-col justify-between p-8 sm:p-12 select-none relative overflow-hidden group">
        <div className="fixed top-4 right-4 z-50 opacity-30 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onExitToScorer}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer shadow-lg"
          >
            Back to Scorer
          </button>
        </div>

        {sponsorOverlay}

        <header className="border-b-2 border-slate-800 pb-5 text-center px-28">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-wide text-white leading-tight">
            {(match.tournamentName || '').replace('2026-27', '2026\u201127')}
          </h1>
        </header>

        <main className="my-auto flex flex-col items-center justify-center text-center space-y-6 py-12">
          <span className="px-5 py-2 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 font-black text-lg uppercase tracking-widest animate-pulse">
            Live Broadcast Standby
          </span>
          <div className="text-5xl sm:text-8xl font-black uppercase tracking-tight text-white">
            GAME ABOUT TO START
          </div>
          {match.battingTeam && match.bowlingTeam ? (
            <div className="text-3xl sm:text-5xl font-black text-emerald-400 uppercase">
              {match.battingTeam} <span className="text-slate-500 mx-2">vs</span> {match.bowlingTeam}
            </div>
          ) : (
            <p className="text-xl sm:text-2xl text-slate-400 font-bold">
              Waiting for toss &amp; team selection...
            </p>
          )}
        </main>

        <footer className="border-t-2 border-slate-800 pt-4 text-center text-sm font-bold uppercase tracking-widest text-slate-500">
          GSB Premier League Thekkatte Kumbhashi (2026-27)
        </footer>
      </div>
    );
  }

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

      {sponsorOverlay}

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
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-slate-800 pb-4 pr-36 sm:pr-40">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-black uppercase tracking-wide leading-tight">
            {(match.tournamentName || '').replace('2026-27', '2026\u201127')}
          </h1>
          <p className="text-base sm:text-lg font-bold text-amber-400 uppercase">
            {match.matchTitle} • {match.battingTeam} vs {match.bowlingTeam}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isPowerPlay && (
            <span className="px-4 py-2 rounded-2xl bg-amber-400 text-slate-950 font-black text-lg sm:text-xl animate-pulse whitespace-nowrap">
              POWER PLAY (OVER 3)
            </span>
          )}
        </div>
      </header>

      {/* Main Score Banner */}
      <section className="my-5 bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-6">
        <div>
          <div className="text-xl font-black text-emerald-400 uppercase">
            {match.battingTeam} ({match.stage})
          </div>
          <div className="flex items-baseline gap-5 flex-wrap mt-1">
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
        </div>

        <div className="text-right">
          {match.matchResult ? (
            <div className="text-3xl font-black text-emerald-400">
              🏆 {match.matchResult.summary}
            </div>
          ) : runsNeeded !== null ? (
            <div className="text-3xl font-black text-amber-400">
              NEED {runsNeeded} IN {ballsLeft} BALLS (TARGET {match.targetScore})
            </div>
          ) : (
            <div className="text-xl font-bold text-slate-400">1st Innings</div>
          )}
        </div>
      </section>

      {/* Scorecard Tables: Batting & Bowling Only */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-5">
        <div className="lg:col-span-7 bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-5">
          <div className="text-sm font-black uppercase text-emerald-400 mb-3">
            Batting — {match.battingTeam}
          </div>
          <table className="w-full text-left text-base">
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
              {(match.battingScorecard || []).map((b, i) => {
                const isCrease =
                  (b.name === match.striker?.name || b.name === match.nonStriker?.name) &&
                  b.status === 'not out';
                return (
                  <tr key={`${b.name}-${i}`} className={isCrease ? 'bg-emerald-500/10' : ''}>
                    <td className="py-2.5 font-black text-white">
                      {b.name}
                      {b.name === match.striker?.name && b.status === 'not out' && (
                        <span className="ml-1.5 text-emerald-400">*</span>
                      )}
                    </td>
                    <td className="py-2.5 text-sm text-slate-400">{b.status}</td>
                    <td className="py-2.5 text-right font-black text-white">{b.runs}</td>
                    <td className="py-2.5 text-right text-slate-300">{b.balls}</td>
                    <td className="py-2.5 text-right text-slate-300">{b.fours}</td>
                    <td className="py-2.5 text-right text-slate-400">
                      {calculateStrikeRate(b.runs, b.balls)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-5">
          <div className="text-sm font-black uppercase text-amber-400 mb-3">
            Bowling — {match.bowlingTeam}
          </div>
          <table className="w-full text-left text-base">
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
              {bowlersArray.map((bw) => (
                <tr
                  key={bw.name}
                  className={bw.name === match.bowler?.name ? 'bg-amber-500/10' : ''}
                >
                  <td className="py-2.5 font-black text-white">{bw.name}</td>
                  <td className="py-2.5 text-right text-slate-300">
                    {formatOvers(bw.legalBalls)}
                  </td>
                  <td className="py-2.5 text-right text-slate-300">{bw.runs}</td>
                  <td className="py-2.5 text-right font-black text-amber-400">{bw.wickets}</td>
                  <td className="py-2.5 text-right text-slate-400">
                    {calculateEconomy(bw.runs, bw.legalBalls)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Current Over Strip */}
      <footer className="bg-slate-900/95 border-2 border-slate-800 rounded-3xl px-6 py-4 flex items-center gap-3 flex-wrap">
        <span className="text-xl font-black text-slate-300">THIS OVER:</span>
        {match.currentOverBalls.length === 0 ? (
          <span className="text-lg text-slate-500 font-bold">Ready for next over...</span>
        ) : (
          match.currentOverBalls.map((b, i) => <BallPill key={i} ball={b} size="lg" />)
        )}
      </footer>
    </div>
  );
}
