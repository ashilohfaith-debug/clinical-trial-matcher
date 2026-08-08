import React, { useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  ArrowLeft, 
  ShieldCheck, 
  FileText, 
  Building2, 
  Printer, 
  Mail,
  Info
} from 'lucide-react';
import type { Trial, MatchResult, Criterion, Patient } from '../types';

interface MatchAnalysisProps {
  trial: Trial;
  matchResult: MatchResult;
  patient: Patient;
  onBack: () => void;
}

export const MatchAnalysis: React.FC<MatchAnalysisProps> = ({ trial, matchResult, patient, onBack }) => {
  const [filterTab, setFilterTab] = useState<'all' | 'match' | 'needs_review' | 'no_match'>('all');
  const [showInquireModal, setShowInquireModal] = useState<boolean>(false);
  const [inquireSent, setInquireSent] = useState<boolean>(false);

  const { score, status, criteria } = matchResult;

  const filteredCriteria = criteria.filter((c) => {
    if (filterTab === 'all') return true;
    return c.status === filterTab;
  });

  const matchCount = criteria.filter(c => c.status === 'match').length;
  const reviewCount = criteria.filter(c => c.status === 'needs_review').length;
  const noMatchCount = criteria.filter(c => c.status === 'no_match').length;

  const getScoreTheme = (scoreVal: number) => {
    if (scoreVal >= 80) return { badgeBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30', scoreText: 'text-emerald-400', ringColor: 'stroke-emerald-500', statusLabel: 'Potential High Match' };
    if (scoreVal >= 50) return { badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30', scoreText: 'text-amber-400', ringColor: 'stroke-amber-500', statusLabel: 'Needs Verification' };
    return { badgeBg: 'bg-rose-500/10 text-rose-400 border-rose-500/30', scoreText: 'text-rose-400', ringColor: 'stroke-rose-500', statusLabel: 'Ineligible / Unlikely Match' };
  };

  const theme = getScoreTheme(score);

  const getCriterionIcon = (statusType: Criterion['status']) => {
    switch (statusType) {
      case 'match': return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'no_match': return <XCircle className="w-5 h-5 text-rose-400 shrink-0" />;
      case 'needs_review': return <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
    }
  };

  const getCriterionBadge = (statusType: Criterion['status']) => {
    switch (statusType) {
      case 'match': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">✓ Match</span>;
      case 'no_match': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">✗ Disqualified</span>;
      case 'needs_review': return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">⚠ Needs Review</span>;
    }
  };

  // Suppress unused variable warning for status
  void status;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button onClick={onBack} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all">
          <ArrowLeft className="w-4 h-4" /> Back to Trial Results
        </button>
        <div className="flex items-center gap-2">
          <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold transition-all">
            <Printer className="w-4 h-4 text-cyan-400" /> Print Summary
          </button>
          <button onClick={() => setShowInquireModal(true)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-500/20">
            <Mail className="w-4 h-4" /> Inquire with Trial Team
          </button>
        </div>
      </div>

      {/* Hero Card */}
      <div className="glass-panel p-6 sm:p-8 space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div className="space-y-3 text-center md:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-md bg-slate-800 text-slate-300 font-mono text-xs font-bold border border-slate-700">{trial.id}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${theme.badgeBg}`}>{theme.statusLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{trial.title}</h1>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-1.5"><Building2 className="w-4 h-4 text-cyan-400" /><span>{trial.location}</span></div>
              <div className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-cyan-400" /><span className="capitalize">{trial.condition}</span></div>
            </div>
          </div>

          {/* Score Gauge */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-950/80 border border-slate-800 shrink-0 min-w-[160px]">
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" className="stroke-slate-800" strokeWidth="8" fill="transparent" />
                <circle cx="48" cy="48" r="40" className={`${theme.ringColor} transition-all duration-1000 ease-out`} strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40 * (1 - score / 100)}
                  strokeLinecap="round" fill="transparent" />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className={`text-3xl font-black ${theme.scoreText}`}>{score}%</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">Match</span>
              </div>
            </div>
          </div>
        </div>

        {/* Patient Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
          <div><span className="text-slate-400 block text-[11px]">Patient Age</span><span className="font-bold text-slate-200">{patient.age} years old</span></div>
          <div><span className="text-slate-400 block text-[11px]">Cancer & Stage</span><span className="font-bold text-slate-200 capitalize">{patient.condition} (Stage {patient.stage})</span></div>
          <div><span className="text-slate-400 block text-[11px]">Biomarker</span><span className="font-bold text-cyan-400">{patient.biomarker}</span></div>
          <div><span className="text-slate-400 block text-[11px]">ECOG Score</span><span className="font-bold text-slate-200">ECOG {patient.ecog}</span></div>
        </div>
      </div>

      {/* Criteria Breakdown */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-cyan-400" /> Eligibility Criteria Breakdown</h2>
            <p className="text-xs text-slate-400">Detailed line-by-line comparison of patient profile against protocol parameters.</p>
          </div>
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
            {(['all', 'match', 'needs_review', 'no_match'] as const).map(tab => {
              const count = tab === 'all' ? criteria.length : tab === 'match' ? matchCount : tab === 'needs_review' ? reviewCount : noMatchCount;
              const label = tab === 'all' ? `All (${count})` : tab === 'match' ? `✓ (${count})` : tab === 'needs_review' ? `⚠ (${count})` : `✗ (${count})`;
              const activeColor = tab === 'match' ? 'bg-emerald-500/20 text-emerald-400' : tab === 'needs_review' ? 'bg-amber-500/20 text-amber-400' : tab === 'no_match' ? 'bg-rose-500/20 text-rose-400' : 'bg-slate-800 text-white';
              return (
                <button key={tab} onClick={() => setFilterTab(tab)}
                  className={`px-3 py-1 rounded-lg font-medium transition-all ${filterTab === tab ? activeColor + ' font-bold' : 'text-slate-400 hover:text-slate-200'}`}>
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          {filteredCriteria.map((item, idx) => (
            <div key={idx} className="glass-card p-4 sm:p-5 flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="mt-0.5">{getCriterionIcon(item.status)}</div>
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-white">{item.name}</h4>
                    {getCriterionBadge(item.status)}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[11px] block">Patient Value:</span>
                      <span className="font-semibold text-slate-200">{item.patient_value}</span>
                    </div>
                    <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                      <span className="text-slate-400 text-[11px] block">Required Protocol Criterion:</span>
                      <span className="font-semibold text-cyan-300">{item.required}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {filteredCriteria.length === 0 && (
            <div className="glass-panel p-8 text-center text-slate-400 text-sm">No criteria match the selected status filter.</div>
          )}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 flex items-start gap-3 shadow-lg shadow-amber-500/5">
        <Info className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <h4 className="font-bold text-amber-300 uppercase tracking-wider text-xs">Medical Disclaimer & Notice</h4>
          <p className="font-medium leading-relaxed">
            This trial appears potentially relevant. Final eligibility must be confirmed by the study team.
          </p>
        </div>
      </div>

      {/* Inquire Modal */}
      {showInquireModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel p-6 max-w-lg w-full space-y-5 border-cyan-500/30">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2"><Mail className="w-5 h-5 text-cyan-400" /> Inquire with Study Team</h3>
              <button onClick={() => setShowInquireModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            {inquireSent ? (
              <div className="text-center py-6 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="text-base font-bold text-white">Inquiry Sent Successfully!</h4>
                <p className="text-xs text-slate-400">The trial coordinator at {trial.location} has received your referral query for trial {trial.id}.</p>
                <button onClick={() => { setInquireSent(false); setShowInquireModal(false); }} className="px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white">Close</button>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <p className="text-slate-300">Send a pre-populated inquiry packet for <strong>{trial.id}</strong> to the trial intake desk.</p>
                <div className="space-y-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div><strong>Patient:</strong> {patient.age}yo, {patient.condition} ({patient.stage}), {patient.biomarker}</div>
                  <div><strong>Match Score:</strong> {score}%</div>
                  <div><strong>Site:</strong> {trial.location}</div>
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">Physician Notes (Optional)</label>
                  <textarea rows={3} className="w-full glass-input text-xs" placeholder="Add clinical context or specific trial questions..." />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => setShowInquireModal(false)} className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold">Cancel</button>
                  <button onClick={() => setInquireSent(true)} className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold">Send Referral Query</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
