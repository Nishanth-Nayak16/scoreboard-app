import React from 'react';
import { TEAM_CODES, TOURNAMENT_TEAMS } from '../data/tournamentData';

export default function SquadsView() {
  return (
    <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h2 className="text-lg font-black text-white">Team Squads (Player Names Only)</h2>
        <p className="text-xs text-slate-400 mt-1">
          Verified rosters for all 5 GSB Premier League teams.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {TEAM_CODES.map((code) => {
          const players = TOURNAMENT_TEAMS[code]?.players || [];
          return (
            <div
              key={code}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-base font-black text-emerald-400">{code}</h3>
                <span className="text-xs font-bold text-slate-400">{players.length} players</span>
              </div>
              <ul className="space-y-1.5 text-sm text-slate-200">
                {players.map((p, idx) => (
                  <li
                    key={`${code}-${p.name}-${idx}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800/80 font-medium"
                  >
                    {p.name}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </main>
  );
}
