import React from 'react';

export default function PointsTableView({ tournament, onUpdateRankOverride }) {
  const sortedStandings = Object.values(tournament.standings).sort((a, b) => {
    if (a.manualRankOverride && b.manualRankOverride) return a.manualRankOverride - b.manualRankOverride;
    if (b.points !== a.points) return b.points - a.points;
    return b.runsFor - a.runsFor;
  });

  const matches = tournament.completedMatches || [];

  return (
    <main className="flex-1 max-w-5xl w-full mx-auto p-6 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-black text-white mb-4">
          League Standings (2 Pts Win • Tie-Breaker / Lot Override)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
              <tr>
                <th className="py-2">Pos</th>
                <th className="py-2">Team</th>
                <th className="py-2">P</th>
                <th className="py-2">W</th>
                <th className="py-2">L</th>
                <th className="py-2">Pts</th>
                <th className="py-2">RF/RA</th>
                <th className="py-2">Tie/Lot Rank</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sortedStandings.map((row, idx) => (
                <tr key={row.code}>
                  <td className="py-3 font-black text-amber-400">{idx + 1}</td>
                  <td className="py-3 font-bold text-white">{row.code}</td>
                  <td className="py-3">{row.played}</td>
                  <td className="py-3 text-emerald-400 font-bold">{row.won}</td>
                  <td className="py-3 text-rose-400">{row.lost}</td>
                  <td className="py-3 font-black text-white">{row.points}</td>
                  <td className="py-3 text-slate-400">
                    {row.runsFor}/{row.runsAgainst}
                  </td>
                  <td className="py-3">
                    <input
                      type="number"
                      min="1"
                      max="5"
                      placeholder="Lot #"
                      value={row.manualRankOverride || ''}
                      onChange={(e) => {
                        const val = e.target.value ? parseInt(e.target.value, 10) : null;
                        onUpdateRankOverride(row.code, val);
                      }}
                      className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3">
        <h3 className="text-base font-black text-emerald-400 uppercase">
          Match History ({matches.length})
        </h3>
        {matches.length === 0 ? (
          <p className="text-xs text-slate-500">No completed matches recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {[...matches].reverse().map((m, i) => (
              <div
                key={`${m.matchNo}-${i}`}
                className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                <div>
                  <span className="text-xs font-black text-amber-400 uppercase mr-2">
                    {m.stage || 'LEAGUE'} #{m.matchNo}
                  </span>
                  <span className="font-bold text-white">
                    {m.battingTeam} vs {m.bowlingTeam}
                  </span>
                  <span className="ml-2 text-xs text-slate-400">({m.score})</span>
                </div>
                <div className="font-black text-emerald-400">{m.resultSummary}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
