import React from 'react';
import { MapPin, ShieldCheck, ChevronRight } from 'lucide-react';
import type { Trial, MatchResult } from '../types';

interface TrialCardProps {
  trial: Trial;
  matchResult: MatchResult;
  onSelect: (trial: Trial, matchResult: MatchResult) => void;
}

export const TrialCard: React.FC<TrialCardProps> = ({ trial, matchResult, onSelect }) => {
  const score = matchResult.score;

  const getScoreTheme = (scoreVal: number) => {
    if (scoreVal >= 80) {
      return { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30', bar: 'bg-emerald-500' };
    }
    if (scoreVal >= 50) {
      return { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30', bar: 'bg-amber-500' };
    }
    return { text: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/30', bar: 'bg-rose-500' };
  };

  const theme = getScoreTheme(score);
  const isRecruiting = trial.status.toUpperCase() === 'RECRUITING';

  return (
    <div 
      onClick={() => onSelect(trial, matchResult)}
      className="glass-panel p-6 hover:border-slate-700 hover:bg-slate-900/90 transition-all duration-300 cursor-pointer group flex flex-col justify-between space-y-5 relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${theme.bar}`} />

      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono text-xs font-semibold tracking-wider border border-slate-700">
              {trial.id}
            </span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              isRecruiting 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isRecruiting ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
              {trial.status}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/10 text-cyan-400 text-xs font-semibold border border-cyan-500/20 capitalize">
              {trial.condition}
            </span>
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition-colors line-clamp-2 leading-snug">
            {trial.title}
          </h3>
        </div>

        <div className={`flex flex-col items-center justify-center w-16 h-16 rounded-2xl ${theme.bg} ${theme.border} border p-2 shrink-0 group-hover:scale-105 transition-transform`}>
          <span className={`text-2xl font-black ${theme.text} leading-none`}>
            {score}<span className="text-xs font-normal text-slate-400">%</span>
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Score</span>
        </div>
      </div>

      <div className="space-y-2 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="truncate">{trial.location}</span>
        </div>
        <p className="line-clamp-2 text-slate-400 text-xs leading-relaxed bg-slate-950/40 p-2.5 rounded-lg border border-slate-800/60">
          <strong className="text-slate-300">Eligibility:</strong> {trial.eligibility}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-slate-500" />
          <span>{matchResult.criteria.length} Criteria Analyzed</span>
        </div>
        <button type="button" className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-400 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all">
          <span>Analyze Match</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
