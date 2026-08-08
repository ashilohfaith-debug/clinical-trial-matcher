import React from 'react';
import { Stethoscope, Sparkles, UserCheck, Search, ShieldCheck } from 'lucide-react';
import type { ActiveScreen } from '../types';

interface HeaderProps {
  activeScreen: ActiveScreen;
  onNavigate: (screen: ActiveScreen) => void;
  hasPatient: boolean;
}

export const Header: React.FC<HeaderProps> = ({ activeScreen, onNavigate, hasPatient }) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Branding */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => onNavigate('patient_form')}
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-300">
                <Stethoscope className="w-6 h-6 text-white" />
              </div>
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                  AuraMatch<span className="text-cyan-400">AI</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Sparkles className="w-3 h-3" /> Clinical Matcher
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">Precision Oncology & Clinical Trial Intelligence</p>
            </div>
          </div>

          {/* Workflow Step Indicators */}
          <nav className="flex items-center gap-1 sm:gap-3 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800/80">
            <button
              onClick={() => onNavigate('patient_form')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeScreen === 'patient_form'
                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-md shadow-cyan-500/20 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span className="hidden md:inline">1. Patient Profile</span>
              <span className="md:hidden">Form</span>
            </button>

            <div className="w-4 h-px bg-slate-800 hidden sm:block" />

            <button
              onClick={() => hasPatient && onNavigate('trial_results')}
              disabled={!hasPatient}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeScreen === 'trial_results'
                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-md shadow-cyan-500/20 font-semibold'
                  : hasPatient
                  ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  : 'text-slate-600 cursor-not-allowed opacity-50'
              }`}
            >
              <Search className="w-4 h-4" />
              <span className="hidden md:inline">2. Matched Trials</span>
              <span className="md:hidden">Trials</span>
            </button>

            <div className="w-4 h-px bg-slate-800 hidden sm:block" />

            <button
              onClick={() => hasPatient && activeScreen === 'match_analysis' && onNavigate('match_analysis')}
              disabled={activeScreen !== 'match_analysis'}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeScreen === 'match_analysis'
                  ? 'bg-gradient-to-r from-cyan-600 to-cyan-500 text-white shadow-md shadow-cyan-500/20 font-semibold'
                  : 'text-slate-600 cursor-not-allowed opacity-40'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span className="hidden md:inline">3. Match Analysis</span>
              <span className="md:hidden">Analysis</span>
            </button>
          </nav>

        </div>
      </div>
    </header>
  );
};
