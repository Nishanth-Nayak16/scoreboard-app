import React from 'react';

export default function RulesBracketView() {
  return (
    <main className="flex-1 max-w-5xl w-full mx-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 text-sm text-slate-300">
        <h3 className="text-base font-black text-emerald-400 mb-2">
          Playoff Bracket A: Unbeaten League Leader (Rule 7.3)
        </h3>
        <p>• 1st Place (Unbeaten): Direct entry to Final</p>
        <p>• Eliminator: 3rd vs 4th → Qualifier: 2nd vs Eliminator Winner</p>
        <p>• Final: 1st Place vs Qualifier Winner</p>
      </div>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-2 text-sm text-slate-300">
        <h3 className="text-base font-black text-amber-400 mb-2">
          Playoff Bracket B: Standard 4-Team Qualifier (Rule 7.4)
        </h3>
        <p>• Qualifier 1: 1st vs 2nd (Winner → Final; Loser → Qualifier 2)</p>
        <p>• Eliminator 1: 3rd vs 4th (Winner → Qualifier 2)</p>
        <p>• Qualifier 2 → Final vs Qualifier 1 Winner</p>
      </div>
    </main>
  );
}
