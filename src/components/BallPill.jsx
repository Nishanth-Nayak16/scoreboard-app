import React from 'react';

export default function BallPill({ ball, size = 'md', onClick = null }) {
  const sizeClasses =
    size === 'lg'
      ? 'min-w-[3.75rem] h-14 px-3 text-2xl rounded-2xl border-2'
      : 'min-w-[2.4rem] h-9 px-2 text-xs rounded-xl border';

  let colorClasses = 'bg-slate-800 border-slate-700 text-slate-200';
  if (ball.type === 'four') {
    colorClasses =
      'bg-emerald-500 border-emerald-300 text-slate-950 shadow-lg shadow-emerald-500/30';
  } else if (ball.type === 'six') {
    colorClasses =
      'bg-amber-400 border-amber-200 text-slate-950 shadow-lg shadow-amber-400/30';
  } else if (ball.type === 'wicket') {
    colorClasses =
      'bg-rose-600 border-rose-400 text-white shadow-lg shadow-rose-600/40';
  } else if (ball.type === 'wide' || ball.type === 'noball') {
    colorClasses = 'bg-sky-500/25 border-sky-400/60 text-sky-200';
  } else if (ball.type === 'dot') {
    colorClasses = 'bg-slate-900 border-slate-700 text-slate-400';
  }

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick || undefined}
      className={`inline-flex items-center justify-center font-black tracking-tight ${sizeClasses} ${colorClasses} ${
        onClick ? 'cursor-pointer hover:scale-105 transition-transform' : ''
      }`}
    >
      {ball.label}
    </Tag>
  );
}
