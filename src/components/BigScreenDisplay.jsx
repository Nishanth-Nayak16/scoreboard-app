import React, { useEffect, useState } from "react";
import BallPill from "./BallPill";
import {
  calculateEconomy,
  calculateRunRate,
  calculateStrikeRate,
  formatOvers,
} from "../data/tournamentData";

const SPONSOR_SLIDES = [
  "/sponsors/sponsor-4.jpg",
  "/sponsors/sponsor-3.jpg",
  "/sponsors/sponsor-2.jpg",
  "/sponsors/sponsor-1.jpg",
];

const FOOD_SLIDES = [
  "/food/food-1.jpg",
  "/food/food-2.jpg",
  "/food/food-3.jpg",
  "/food/food-4.jpg",
];

export default function BigScreenDisplay({
  match,
  isPowerPlay,
  sponsorState,
  onExitToScorer,
}) {
  const ledMode =
    sponsorState?.mode || (sponsorState?.visible ? "sponsors" : "scoreboard");
  const activeSlides =
    ledMode === "sponsors"
      ? SPONSOR_SLIDES
      : ledMode === "food"
        ? FOOD_SLIDES
        : [];
  const showSlideshowOverlay = activeSlides.length > 0;
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!showSlideshowOverlay) {
      setSlideIdx(0);
      return;
    }
    setSlideIdx(0);
    const slidesLen = activeSlides.length;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slidesLen);
    }, 10000);
    return () => clearInterval(timer);
  }, [ledMode, showSlideshowOverlay, activeSlides.length]);

  const activeSlideSrc =
    activeSlides[slideIdx % Math.max(1, activeSlides.length)];

  const sponsorOverlay = showSlideshowOverlay ? (
    <div className="fixed inset-0 z-40 bg-[#0B162C] flex flex-col items-center justify-center p-4 sm:p-6">
      <img
        src={activeSlideSrc}
        alt={`${ledMode === "food" ? "Food Menu" : "Sponsor"} ${slideIdx + 1}`}
        className={
          ledMode === "food"
            ? "w-[96vw] h-[90vh] object-contain rounded-2xl shadow-2xl"
            : "max-h-[90vh] max-w-[96vw] w-auto h-auto object-contain rounded-2xl shadow-2xl border-2 border-[#D4AF37]/60"
        }
      />
      <div className="mt-3 flex items-center gap-2">
        {activeSlides.map((_, i) => (
          <span
            key={i}
            className={`h-2 rounded-full transition-all ${
              i === slideIdx ? "w-8 bg-[#F5C542]" : "w-2 bg-slate-600"
            }`}
          />
        ))}
      </div>
    </div>
  ) : null;

  if (!match.matchStarted) {
    return (
      <div className="min-h-screen w-full bg-gradient-to-br from-[#0B162C] via-[#102242] to-[#081021] text-white flex flex-col justify-between p-8 sm:p-12 select-none relative overflow-hidden group">
        <div className="fixed top-4 right-4 z-50 opacity-30 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onExitToScorer}
            className="px-4 py-2 rounded-xl bg-[#F5C542] text-[#0B162C] font-black text-xs cursor-pointer shadow-lg"
          >
            Back to Scorer
          </button>
        </div>

        {sponsorOverlay}

        <header className="border-b-2 border-[#D4AF37]/40 pb-5 text-center px-28">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black uppercase tracking-wide text-[#F5C542] leading-tight">
            {(match.tournamentName || "").replace("2026-27", "2026\u201127")}
          </h1>
        </header>

        <main className="my-auto flex flex-col items-center justify-center text-center space-y-6 py-12">
          <span className="px-5 py-2 rounded-full bg-[#D4AF37]/15 border border-[#F5C542]/60 text-[#F5C542] font-black text-lg uppercase tracking-widest animate-pulse">
            Live Broadcast Standby
          </span>
          <div className="text-5xl sm:text-8xl font-black uppercase tracking-tight text-white">
            GAME ABOUT TO START
          </div>
          {match.battingTeam && match.bowlingTeam ? (
            <div className="text-3xl sm:text-5xl font-black text-[#F5C542] uppercase">
              {match.battingTeam}{" "}
              <span className="text-slate-400 mx-2">vs</span>{" "}
              {match.bowlingTeam}
            </div>
          ) : (
            <p className="text-xl sm:text-2xl text-slate-300 font-bold">
              Waiting for toss &amp; team selection...
            </p>
          )}
        </main>

        <footer className="border-t-2 border-[#D4AF37]/40 pt-4 text-center text-sm font-bold uppercase tracking-widest text-[#D4AF37]/80">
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
    <div className="min-h-screen w-full bg-gradient-to-br from-[#0B162C] via-[#102242] to-[#081021] text-white flex flex-col justify-between p-5 sm:p-8 select-none relative overflow-x-hidden group">
      <div className="fixed top-4 right-4 z-50 opacity-30 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onExitToScorer}
          className="px-4 py-2 rounded-xl bg-[#F5C542] text-[#0B162C] font-black text-xs cursor-pointer shadow-lg"
        >
          Back to Scorer
        </button>
      </div>

      {sponsorOverlay}

      {match.activeBanner && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-10 bg-[#081021]/85 backdrop-blur-md">
          <div className="w-full max-w-5xl rounded-3xl p-12 text-center border-4 border-[#F5C542] bg-gradient-to-br from-[#132952] via-[#0B162C] to-[#070E1F] shadow-2xl">
            <div className="text-6xl sm:text-8xl font-black uppercase text-[#F5C542]">
              {match.activeBanner.title}
            </div>
            {match.activeBanner.subtitle && (
              <div className="text-3xl font-bold text-white mt-4">
                {match.activeBanner.subtitle}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#D4AF37]/40 pb-4 pr-36 sm:pr-40">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-black uppercase tracking-wide leading-tight text-white">
            {(match.tournamentName || "").replace("2026-27", "2026\u201127")}
          </h1>
          <p className="text-base sm:text-lg font-bold text-[#F5C542] uppercase">
            {match.matchTitle || `${match.battingTeam} vs ${match.bowlingTeam}`}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {isPowerPlay && (
            <span className="px-4 py-2 rounded-2xl bg-[#F5C542] text-[#0B162C] font-black text-lg sm:text-xl animate-pulse whitespace-nowrap shadow-lg">
              POWER PLAY (OVER 3)
            </span>
          )}
        </div>
      </header>

      {/* Main Score Banner */}
      <section className="my-5 bg-[#0F1E3D]/95 border-2 border-[#D4AF37]/50 rounded-3xl p-6 flex flex-wrap items-center justify-between gap-6 shadow-xl">
        <div>
          <div className="text-xl font-black text-[#F5C542] uppercase">
            {match.battingTeam} ({match.stage})
          </div>
          <div className="flex items-baseline gap-5 flex-wrap mt-1">
            <div className="text-7xl sm:text-8xl font-black leading-none text-white">
              {match.runs}
              <span className="text-[#D4AF37]/60 mx-2">/</span>
              <span className="text-[#F5C542]">{match.wickets}</span>
            </div>
            <div>
              <div className="text-3xl font-black text-white">
                {formatOvers(match.legalBalls)} / {match.totalOvers} OV
              </div>
              <div className="text-xl font-bold text-[#F5C542]">
                CRR: {calculateRunRate(match.runs, match.legalBalls)}
              </div>
            </div>
          </div>
        </div>

        <div className="text-right">
          {match.matchResult ? (
            <div className="text-3xl font-black text-[#F5C542]">
              🏆 {match.matchResult.summary}
            </div>
          ) : runsNeeded !== null ? (
            <div className="text-3xl font-black text-[#F5C542]">
              NEED {runsNeeded} IN {ballsLeft} BALLS (TARGET {match.targetScore}
              )
            </div>
          ) : (
            <div className="text-xl font-bold text-slate-300">1st Innings</div>
          )}
        </div>
      </section>

      {/* Scorecard Tables: Batting & Bowling Only */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-5">
        <div className="lg:col-span-7 bg-[#0F1E3D]/95 border-2 border-[#D4AF37]/40 rounded-3xl p-5 shadow-lg">
          <div className="text-sm font-black uppercase text-[#F5C542] mb-3">
            Batting — {match.battingTeam}
          </div>
          <table className="w-full text-left text-base">
            <thead className="text-xs uppercase text-[#D4AF37]/80 border-b border-[#D4AF37]/30">
              <tr>
                <th className="py-2">Batter</th>
                <th className="py-2">Status</th>
                <th className="py-2 text-right">R</th>
                <th className="py-2 text-right">B</th>
                <th className="py-2 text-right">4s</th>
                <th className="py-2 text-right">SR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4AF37]/15">
              {(match.battingScorecard || []).map((b, i) => {
                const isCrease =
                  (b.name === match.striker?.name ||
                    b.name === match.nonStriker?.name) &&
                  b.status === "not out";
                return (
                  <tr
                    key={`${b.name}-${i}`}
                    className={isCrease ? "bg-[#D4AF37]/15" : ""}
                  >
                    <td className="py-2.5 font-black text-white">
                      {b.name}
                      {b.name === match.striker?.name &&
                        b.status === "not out" && (
                          <span className="ml-1.5 text-[#F5C542]">*</span>
                        )}
                    </td>
                    <td className="py-2.5 text-sm text-slate-300">
                      {b.status}
                    </td>
                    <td className="py-2.5 text-right font-black text-white">
                      {b.runs}
                    </td>
                    <td className="py-2.5 text-right text-slate-200">
                      {b.balls}
                    </td>
                    <td className="py-2.5 text-right text-slate-200">
                      {b.fours}
                    </td>
                    <td className="py-2.5 text-right text-slate-300">
                      {calculateStrikeRate(b.runs, b.balls)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-5 bg-[#0F1E3D]/95 border-2 border-[#D4AF37]/40 rounded-3xl p-5 shadow-lg">
          <div className="text-sm font-black uppercase text-[#F5C542] mb-3">
            Bowling — {match.bowlingTeam}
          </div>
          <table className="w-full text-left text-base">
            <thead className="text-xs uppercase text-[#D4AF37]/80 border-b border-[#D4AF37]/30">
              <tr>
                <th className="py-2">Bowler</th>
                <th className="py-2 text-right">O</th>
                <th className="py-2 text-right">R</th>
                <th className="py-2 text-right">W</th>
                <th className="py-2 text-right">Econ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D4AF37]/15">
              {bowlersArray.map((bw) => (
                <tr
                  key={bw.name}
                  className={
                    bw.name === match.bowler?.name ? "bg-[#D4AF37]/15" : ""
                  }
                >
                  <td className="py-2.5 font-black text-white">{bw.name}</td>
                  <td className="py-2.5 text-right text-slate-200">
                    {formatOvers(bw.legalBalls)}
                  </td>
                  <td className="py-2.5 text-right text-slate-200">
                    {bw.runs}
                  </td>
                  <td className="py-2.5 text-right font-black text-[#F5C542]">
                    {bw.wickets}
                  </td>
                  <td className="py-2.5 text-right text-slate-300">
                    {calculateEconomy(bw.runs, bw.legalBalls)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Current Over Strip */}
      <footer className="bg-[#0F1E3D]/95 border-2 border-[#D4AF37]/40 rounded-3xl px-6 py-4 flex items-center gap-3 shadow-lg overflow-hidden">
        <span className="text-xl font-black text-[#F5C542] shrink-0 whitespace-nowrap">
          THIS OVER:
        </span>
        <div className="flex items-center gap-3 flex-nowrap overflow-x-auto pb-1 min-w-0 flex-1">
          {match.currentOverBalls.length === 0 ? (
            <span className="text-lg text-slate-300 font-bold whitespace-nowrap">
              Ready for next over...
            </span>
          ) : (
            match.currentOverBalls.map((b, i) => (
              <div key={i} className="shrink-0">
                <BallPill ball={b} size="lg" />
              </div>
            ))
          )}
        </div>
      </footer>
    </div>
  );
}
