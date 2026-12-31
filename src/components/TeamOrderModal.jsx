import React, { useState } from 'react';
import { X, Lock } from 'lucide-react';
import { LEAGUE_SCHEDULE, TEAM_CODES } from '../data/tournamentData';

export default function TeamOrderModal({
  mode = 'league',
  seedOrder,
  locked = false,
  playoffOrder = null,
  bracketType = null,
  standingsSummary = [],
  onClose,
  onSave,
}) {
  const initialOrder =
    mode === 'playoff' && Array.isArray(playoffOrder) && playoffOrder.length >= 4
      ? [...playoffOrder]
      : [...seedOrder];

  const [order, setOrder] = useState(initialOrder);

  const updateSlot = (slotIdx, teamCode) => {
    if (locked) return;
    const next = [...order];
    const existingIdx = next.indexOf(teamCode);
    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      next[existingIdx] = next[slotIdx];
    }
    next[slotIdx] = teamCode;
    setOrder(next);
  };

  const isPlayoff = mode === 'playoff';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-black text-white">
              {isPlayoff
                ? `Playoff Team Order (${bracketType === 'A' ? 'Bracket A — Unbeaten Leader' : 'Bracket B — Standard 4-Team'})`
                : 'Assign Team Order (1 to 5)'}
            </h2>
            {locked && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-black border border-emerald-500/40">
                <Lock className="w-3 h-3" /> Locked
              </span>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isPlayoff ? (
          <div className="space-y-3">
            <p className="text-xs text-slate-400">
              Group stage completed. Based on Points Table standings and tournament rules, confirm the playoff seed order below (locked once saved):
            </p>
            {standingsSummary.length > 0 && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap gap-2 text-xs">
                {standingsSummary.map((s, i) => (
                  <span
                    key={s.code}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      i === 4
                        ? 'bg-rose-950/60 text-rose-300 border border-rose-500/40'
                        : 'bg-slate-900 text-slate-200 border border-slate-700'
                    }`}
                  >
                    #{i + 1} {s.code} ({s.pts} pts, {s.won}W)
                  </span>
                ))}
              </div>
            )}
            <div className="space-y-2">
              {['Rank 1 (Top Seed)', 'Rank 2', 'Rank 3', 'Rank 4'].map((label, idx) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800"
                >
                  <span className="text-sm font-black text-amber-400">{label}</span>
                  <select
                    disabled={locked}
                    value={order[idx] || TEAM_CODES[idx]}
                    onChange={(e) => updateSlot(idx, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold text-white disabled:opacity-70"
                  >
                    {TEAM_CODES.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1 text-xs text-slate-300">
              <div className="text-[11px] font-black uppercase text-emerald-400 mb-1">
                Playoff Matches Order
              </div>
              {bracketType === 'A' ? (
                <>
                  <div className="flex justify-between">
                    <span>Eliminator</span>
                    <span className="font-bold text-white">{order[2]} vs {order[3]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Qualifier</span>
                    <span className="font-bold text-white">{order[1]} vs Eliminator Winner</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Final (Direct Entry for #1)</span>
                    <span className="font-bold text-amber-300">{order[0]} vs Qualifier Winner</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span>Qualifier 1</span>
                    <span className="font-bold text-white">{order[0]} vs {order[1]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Eliminator 1</span>
                    <span className="font-bold text-white">{order[2]} vs {order[3]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Qualifier 2</span>
                    <span className="font-bold text-white">Q1 Loser vs Elim 1 Winner</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Final</span>
                    <span className="font-bold text-amber-300">Q1 Winner vs Q2 Winner</span>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <>
            <p className="text-xs text-slate-400">
              {locked
                ? 'Team order is set and locked for the league stage. Use Hard Reset to change it.'
                : 'Assign Teams 1–5 from the opening draw. Once saved, the order is locked and all 10 matches follow it.'}
            </p>

            <div className="space-y-2">
              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800"
                >
                  <span className="text-sm font-black text-amber-400">Team {idx + 1}</span>
                  <select
                    disabled={locked}
                    value={order[idx]}
                    onChange={(e) => updateSlot(idx, e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold text-white disabled:opacity-70"
                  >
                    {TEAM_CODES.map((code) => (
                      <option key={code} value={code}>
                        {code}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-1">
              <div className="text-[11px] font-black uppercase text-emerald-400 mb-1">
                Resulting 10-Match Round-Robin Order
              </div>
              {LEAGUE_SCHEDULE.map((m) => (
                <div key={m.matchNo} className="flex justify-between text-xs text-slate-300">
                  <span>
                    Match {m.matchNo} ({m.time})
                  </span>
                  <span className="font-bold text-white">
                    {order[m.slotA - 1]} vs {order[m.slotB - 1]}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="flex justify-between gap-2 pt-3 border-t border-slate-800">
          {!locked && !isPlayoff ? (
            <button
              type="button"
              onClick={() => setOrder([...TEAM_CODES].sort(() => Math.random() - 0.5))}
              className="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer"
            >
              Random Draw
            </button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
            >
              Close
            </button>
            {!locked && (
              <button
                type="button"
                onClick={() => onSave(order)}
                className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                {isPlayoff ? 'Confirm & Lock Playoff Order' : 'Set & Lock Team Order'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
