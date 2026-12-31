import React, { useState } from 'react';
import { Radio } from 'lucide-react';
import BallPill from './BallPill';
import { calculateEconomy, calculateStrikeRate, formatOvers } from '../data/tournamentData';

export default function ScorecardView({
  matchState,
  isLeagueStage,
  scorecardInningsView,
  onChangeInningsView,
}) {
  const [showLiveCommentary, setShowLiveCommentary] = useState(false);
  const [selectedOverFilter, setSelectedOverFilter] = useState('ALL');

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

  const flattenedBalls = [];
  allOversLog.forEach((ov) => {
    (ov.balls || []).forEach((b, idx) => {
      if (typeof b === 'string') {
        flattenedBalls.push({
          overNum: ov.overNum,
          ballInOver: idx + 1,
          label: b,
          type: 'run',
          bowler: ov.bowler || '—',
          striker: '—',
          nonStriker: '—',
          commentary: b,
        });
      } else {
        flattenedBalls.push({
          overNum: ov.overNum,
          ballInOver: idx + 1,
          ...b,
          bowler: b.bowler || ov.bowler || '—',
        });
      }
    });
  });

  const filteredCommentary =
    selectedOverFilter === 'ALL'
      ? [...flattenedBalls].reverse()
      : [...flattenedBalls].filter((b) => String(b.overNum) === String(selectedOverFilter)).reverse();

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

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowLiveCommentary((prev) => !prev)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer border ${
              showLiveCommentary
                ? 'bg-rose-600 text-white border-rose-400'
                : 'bg-slate-800 text-emerald-300 border-emerald-500/40 hover:bg-slate-700'
            }`}
          >
            <Radio className="w-4 h-4" />
            {showLiveCommentary ? 'Live Commentary: ON' : 'Live'}
          </button>

          {hasFirstInnings && (
            <>
              <button
                onClick={() => onChangeInningsView('first')}
                className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  showFirst ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                1st Innings ({matchState.firstInningsSummary.team})
              </button>
              <button
                onClick={() => onChangeInningsView('current')}
                className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  !showFirst ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                2nd Innings ({matchState.battingTeam})
              </button>
            </>
          )}
        </div>
      </div>

      {showLiveCommentary && (
        <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-black uppercase text-emerald-400">
                Live Ball-by-Ball Commentary History
              </h3>
              <p className="text-xs text-slate-400">
                Shows striker, non-striker, bowler, and dismissal details for every delivery.
              </p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedOverFilter('ALL')}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                  selectedOverFilter === 'ALL'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-950 text-slate-300 border border-slate-800'
                }`}
              >
                All Overs
              </button>
              {allOversLog.map((ov) => (
                <button
                  key={ov.overNum}
                  type="button"
                  onClick={() => setSelectedOverFilter(String(ov.overNum))}
                  className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    String(selectedOverFilter) === String(ov.overNum)
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-950 text-slate-300 border border-slate-800'
                  }`}
                >
                  Over {ov.overNum}
                </button>
              ))}
            </div>
          </div>

          {filteredCommentary.length === 0 ? (
            <p className="text-xs text-slate-500">No ball history recorded yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-[28rem] overflow-y-auto pr-1">
              {filteredCommentary.map((item, idx) => (
                <div
                  key={`${item.overNum}-${item.ballInOver}-${idx}`}
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    item.type === 'wicket'
                      ? 'bg-rose-950/40 border-rose-500/50'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-amber-400 min-w-[68px]">
                      {item.overNum}.{item.ballInOver}
                    </span>
                    <BallPill ball={item} size="md" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        {item.commentary || `${item.bowler} to ${item.striker}: ${item.label}`}
                      </div>
                      <div className="text-xs text-slate-400">
                        On Strike: <b className="text-emerald-300">{item.striker || '—'}</b> •
                        Non-Striker: {item.nonStriker || '—'} • Bowler: {item.bowler || '—'}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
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
}
