import React, { useState } from 'react';
import { X } from 'lucide-react';
import { LEAGUE_SCHEDULE, TEAM_CODES } from '../data/tournamentData';

export default function TeamOrderModal({ seedOrder, onClose, onSave }) {
  const [order, setOrder] = useState([...seedOrder]);

  const updateSlot = (slotIdx, teamCode) => {
    const next = [...order];
    const existingIdx = next.indexOf(teamCode);
    if (existingIdx !== -1 && existingIdx !== slotIdx) {
      next[existingIdx] = next[slotIdx];
    }
    next[slotIdx] = teamCode;
    setOrder(next);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-lg font-black text-white">
            Assign Team Order (1 to 5 — Rule 17)
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-400">
          Assign Teams 1–5 from the opening lottery draw. All 10 round-robin matches update automatically below:
        </p>

        <div className="space-y-2">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
              <span className="text-sm font-black text-amber-400">Team {idx + 1}</span>
              <select
                value={order[idx]}
                onChange={(e) => updateSlot(idx, e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold text-white"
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

        <div className="flex justify-between gap-2 pt-3 border-t border-slate-800">
          <button
            onClick={() => setOrder([...TEAM_CODES].sort(() => Math.random() - 0.5))}
            className="px-3 py-2 rounded-xl bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer"
          >
            Random Draw
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => onSave(order)}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
            >
              Save Order & Load Match 1
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
