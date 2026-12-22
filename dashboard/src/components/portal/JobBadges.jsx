import React from 'react';
import { CheckCircle2, ShieldCheck, Zap, Briefcase } from 'lucide-react';

export function JobBadges({ job }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold border border-emerald-500/20">
        <CheckCircle2 size={12} /> Freshers Welcome
      </span>
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-400 text-[11px] font-bold border border-sky-500/20">
        <ShieldCheck size={12} /> Visa Provided
      </span>
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px] font-bold border border-amber-500/20">
        <Zap size={12} /> Walk-in
      </span>
    </div>
  );
}
