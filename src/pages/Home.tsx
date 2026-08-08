import React, { useState } from 'react';
import { 
  Search, 
  UserCheck, 
  RotateCcw, 
  AlertCircle
} from 'lucide-react';
import type { Trial, Patient, MatchResult, EnrichedTrialMatch, ActiveScreen } from '../types';
import { getTrials, matchPatient } from '../services/api';
import { Header } from '../components/Header';
import { PatientForm } from '../components/PatientForm';
import { TrialCard } from '../components/TrialCard';
import { MatchAnalysis } from '../components/MatchAnalysis';
import { TrialCardSkeleton } from '../components/LoadingSkeleton';

export const Home: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<ActiveScreen>('patient_form');
  const [patient, setPatient] = useState<Patient | null>(null);
  
  const [trials, setTrials] = useState<Trial[]>([]);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<EnrichedTrialMatch | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [recruitingFilter, setRecruitingFilter] = useState<'all' | 'recruiting_only'>('all');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'score' | 'nct' | 'title'>('score');

  const handlePatientSubmit = async (submittedPatient: Patient) => {
    setIsLoading(true);
    setError(null);
    setPatient(submittedPatient);

    try {
      const fetchedTrials = await getTrials();
      setTrials(fetchedTrials);
      const results = await matchPatient(submittedPatient);
      setMatchResults(results);
      setActiveScreen('trial_results');
    } catch (err) {
      console.error(err);
      setError('An error occurred while evaluating clinical trial matches. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectTrialCard = (trial: Trial, matchResult: MatchResult) => {
    setSelectedMatch({ trial, matchResult });
    setActiveScreen('match_analysis');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enrichedMatches: EnrichedTrialMatch[] = trials.map(trial => {
    const res = matchResults.find(m => m.trial_id === trial.id) || {
      trial_id: trial.id,
      score: 50,
      status: 'needs_review',
      criteria: []
    };
    return { trial, matchResult: res };
  });

  const filteredMatches = enrichedMatches.filter(({ trial, matchResult }) => {
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const matchTitle = trial.title.toLowerCase().includes(q);
      const matchNct = trial.id.toLowerCase().includes(q);
      const matchLoc = trial.location.toLowerCase().includes(q);
      const matchCond = trial.condition.toLowerCase().includes(q);
      if (!matchTitle && !matchNct && !matchLoc && !matchCond) return false;
    }
    if (recruitingFilter === 'recruiting_only' && trial.status.toUpperCase() !== 'RECRUITING') return false;
    if (matchResult.score < minScoreFilter) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'score') return b.matchResult.score - a.matchResult.score;
    if (sortBy === 'nct') return a.trial.id.localeCompare(b.trial.id);
    if (sortBy === 'title') return a.trial.title.localeCompare(b.trial.title);
    return 0;
  });

  const resetFilters = () => {
    setSearchQuery('');
    setRecruitingFilter('all');
    setMinScoreFilter(0);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header 
        activeScreen={activeScreen} 
        onNavigate={(screen) => { setActiveScreen(screen); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        hasPatient={!!patient}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <p className="text-xs font-semibold">{error}</p>
          </div>
        )}

        {/* SCREEN 1: Patient Profile Form */}
        {activeScreen === 'patient_form' && (
          <PatientForm 
            onSubmit={handlePatientSubmit} 
            initialPatient={patient}
            isLoading={isLoading}
          />
        )}

        {/* SCREEN 2: Matched Trials List */}
        {activeScreen === 'trial_results' && (
          <div className="space-y-8">
            
            {patient && (
              <div className="glass-panel p-5 border-cyan-500/30 bg-slate-900/90 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Active Patient Evaluation</span>
                  </div>
                  <h2 className="text-lg font-extrabold text-white">
                    {patient.age} yo • <span className="capitalize">{patient.condition}</span> ({patient.stage}) • {patient.biomarker}
                  </h2>
                  <p className="text-xs text-slate-400">
                    ECOG {patient.ecog} | Prior: {patient.previous_treatments.join(', ') || 'None'} | Location: {patient.location || 'N/A'}
                  </p>
                </div>
                <button onClick={() => setActiveScreen('patient_form')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700 transition-all shrink-0 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" /> Edit Patient Profile
                </button>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Matched Clinical Trials</h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Showing {filteredMatches.length} of {trials.length} total trials ranked by match score.
                  </p>
                </div>
                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-xs text-slate-400 font-medium">Sort by:</span>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'score' | 'nct' | 'title')}
                    className="glass-input text-xs py-1.5 px-3 bg-slate-950">
                    <option value="score">Highest Score (%)</option>
                    <option value="nct">NCT Trial ID</option>
                    <option value="title">Trial Title</option>
                  </select>
                </div>
              </div>

              {/* Filters */}
              <div className="glass-panel p-4 flex flex-col md:flex-row items-center gap-4">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by title, NCT ID, condition, or location..."
                    className="w-full glass-input pl-9 text-xs" />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-slate-300">Clear</button>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto text-xs">
                  <button
                    onClick={() => setRecruitingFilter(recruitingFilter === 'all' ? 'recruiting_only' : 'all')}
                    className={`px-3 py-2 rounded-lg font-bold border transition-all flex items-center gap-1.5 ${
                      recruitingFilter === 'recruiting_only' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}>
                    <span className={`w-2 h-2 rounded-full ${recruitingFilter === 'recruiting_only' ? 'bg-emerald-400' : 'bg-slate-500'}`} />
                    Recruiting Only
                  </button>
                  <div className="flex items-center gap-2 bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[11px]">Min Score:</span>
                    <button onClick={() => setMinScoreFilter(minScoreFilter === 0 ? 80 : minScoreFilter === 80 ? 50 : 0)}
                      className="font-bold text-cyan-400 hover:underline">
                      {minScoreFilter === 0 ? 'All Scores' : `>= ${minScoreFilter}%`}
                    </button>
                  </div>
                  {(searchQuery || recruitingFilter !== 'all' || minScoreFilter !== 0) && (
                    <button onClick={resetFilters} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors" title="Reset filters">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cards or empty/loading */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1,2,3,4].map(i => <TrialCardSkeleton key={i} />)}
              </div>
            ) : filteredMatches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredMatches.map(({ trial, matchResult }) => (
                  <TrialCard key={trial.id} trial={trial} matchResult={matchResult} onSelect={handleSelectTrialCard} />
                ))}
              </div>
            ) : (
              <div className="glass-panel p-12 text-center space-y-4 max-w-md mx-auto">
                <div className="w-12 h-12 rounded-full bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">No Matching Trials Found</h3>
                <p className="text-xs text-slate-400">No protocols match your current search or filters.</p>
                <button onClick={resetFilters} className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all">
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCREEN 3: Match Analysis */}
        {activeScreen === 'match_analysis' && selectedMatch && patient && (
          <MatchAnalysis
            trial={selectedMatch.trial}
            matchResult={selectedMatch.matchResult}
            patient={patient}
            onBack={() => { setActiveScreen('trial_results'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          />
        )}

      </main>

      <footer className="border-t border-slate-800/80 bg-slate-950 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-xs text-slate-500">AuraMatch AI — Clinical Trial Matching System • React + TypeScript + Tailwind CSS</p>
          <p className="text-[11px] text-slate-600">
            Mock JSON mode active. API integration points marked with TODO in <code className="text-slate-400 font-mono">src/services/api.ts</code>.
          </p>
        </div>
      </footer>
    </div>
  );
};
