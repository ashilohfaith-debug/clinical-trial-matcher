import React from 'react';

export const TrialCardSkeleton: React.FC = () => {
  return (
    <div className="glass-panel p-6 animate-pulse space-y-4">
      <div className="flex justify-between items-start">
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-slate-800 rounded w-1/4"></div>
          <div className="h-6 bg-slate-800 rounded w-3/4"></div>
        </div>
        <div className="w-16 h-16 rounded-full bg-slate-800"></div>
      </div>
      <div className="flex gap-4 pt-2">
        <div className="h-4 bg-slate-800 rounded w-1/3"></div>
        <div className="h-4 bg-slate-800 rounded w-1/4"></div>
      </div>
      <div className="h-16 bg-slate-800/50 rounded-xl"></div>
      <div className="flex justify-between items-center pt-2">
        <div className="h-4 bg-slate-800 rounded w-1/4"></div>
        <div className="h-9 bg-slate-800 rounded-lg w-28"></div>
      </div>
    </div>
  );
};

export const AnalysisSkeleton: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-pulse">
      <div className="glass-panel p-8 space-y-4">
        <div className="h-6 bg-slate-800 rounded w-1/4"></div>
        <div className="h-10 bg-slate-800 rounded w-3/4"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="h-20 bg-slate-800/60 rounded-xl"></div>
          <div className="h-20 bg-slate-800/60 rounded-xl"></div>
          <div className="h-20 bg-slate-800/60 rounded-xl"></div>
        </div>
      </div>
      <div className="space-y-3">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="glass-panel p-5 h-24 bg-slate-900/60"></div>
        ))}
      </div>
    </div>
  );
};
