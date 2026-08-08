import React, { useState } from 'react';
import { 
  User, 
  Activity, 
  Dna, 
  Pill, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  X, 
  HelpCircle,
  FileSpreadsheet,
  Check
} from 'lucide-react';
import type { Patient } from '../types';
import { PRESET_PATIENTS } from '../mocks/mockData';

interface PatientFormProps {
  onSubmit: (patient: Patient) => void;
  initialPatient?: Patient | null;
  isLoading?: boolean;
}

const ECOG_DESCRIPTIONS = [
  { scale: 0, title: "0 - Fully Active", desc: "Able to carry on all pre-disease performance without restriction." },
  { scale: 1, title: "1 - Restricted Physical", desc: "Restricted in physically strenuous activity but ambulatory and able to carry out work of a light or sedentary nature." },
  { scale: 2, title: "2 - In Bed < 50%", desc: "Ambulatory and capable of all selfcare but unable to carry out any work activities. Up and about > 50% of waking hours." },
  { scale: 3, title: "3 - In Bed > 50%", desc: "Capable of only limited selfcare, confined to bed or chair > 50% of waking hours." },
  { scale: 4, title: "4 - Completely Disabled", desc: "Cannot carry on any selfcare. Totally confined to bed or chair." },
];

const COMMON_CONDITIONS = [
  "breast cancer",
  "lung cancer",
  "melanoma",
  "colorectal cancer",
  "prostate cancer",
  "ovarian cancer",
  "pancreatic cancer"
];

const COMMON_BIOMARKERS = [
  "HER2 positive",
  "EGFR mutation",
  "PD-L1 positive",
  "BRAF V600E",
  "BRCA1/2 mutation",
  "KRAS G12C",
  "Triple Negative (TNBC)",
  "None / Unknown"
];

export const PatientForm: React.FC<PatientFormProps> = ({ onSubmit, initialPatient, isLoading = false }) => {
  const [age, setAge] = useState<number>(initialPatient?.age || 54);
  const [condition, setCondition] = useState<string>(initialPatient?.condition || 'breast cancer');
  const [stage, setStage] = useState<string>(initialPatient?.stage || 'IV');
  const [biomarker, setBiomarker] = useState<string>(initialPatient?.biomarker || 'HER2 positive');
  const [ecog, setEcog] = useState<number>(initialPatient?.ecog ?? 1);
  const [location, setLocation] = useState<string>(initialPatient?.location || 'New York, NY');
  
  const [treatments, setTreatments] = useState<string[]>(
    initialPatient?.previous_treatments || ['Drug A', 'Trastuzumab']
  );
  const [newTreatmentInput, setNewTreatmentInput] = useState<string>('');

  const handleAddTreatment = () => {
    const trimmed = newTreatmentInput.trim();
    if (trimmed && !treatments.includes(trimmed)) {
      setTreatments([...treatments, trimmed]);
      setNewTreatmentInput('');
    }
  };

  const handleRemoveTreatment = (index: number) => {
    setTreatments(treatments.filter((_, i) => i !== index));
  };

  const handlePresetSelect = (presetPatient: Patient) => {
    setAge(presetPatient.age);
    setCondition(presetPatient.condition);
    setStage(presetPatient.stage);
    setBiomarker(presetPatient.biomarker);
    setEcog(presetPatient.ecog);
    setTreatments(presetPatient.previous_treatments);
    if (presetPatient.location) setLocation(presetPatient.location);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const patientPayload: Patient = {
      age: Number(age),
      condition: condition.trim(),
      stage: stage.trim(),
      biomarker: biomarker.trim(),
      ecog: Number(ecog),
      previous_treatments: treatments,
      location: location.trim()
    };

    onSubmit(patientPayload);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" /> Screen 1 — Patient Intake & Clinical Profile
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Clinical Trial Patient Intake
        </h1>
        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
          Enter oncology metrics or select a pre-configured clinical profile to compute instant trial eligibility matches.
        </p>
      </div>

      {/* Quick Demo Presets Picker */}
      <div className="glass-panel p-5 border-cyan-500/20 bg-slate-900/90 shadow-glow-cyan/10">
        <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider mb-3">
          <FileSpreadsheet className="w-4 h-4" /> Quick Demo Presets (1-Click Fill)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESET_PATIENTS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePresetSelect(preset.patient)}
              className="text-left p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-800/40 transition-all group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-400 transition-colors">
                  {preset.label}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{preset.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Patient Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 space-y-8">
        
        {/* Section 1: Demographics */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-cyan-400 font-semibold text-sm">
            <User className="w-4 h-4" /> 1. Patient Demographics & Location
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Age */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Patient Age (years) <span className="text-rose-400">*</span>
              </label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full glass-input"
                placeholder="e.g. 54"
              />
            </div>

            {/* Location */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Primary City / State / Location
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full glass-input pl-9"
                  placeholder="e.g. New York, NY"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Clinical Diagnosis & Biomarker */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-cyan-400 font-semibold text-sm">
            <Dna className="w-4 h-4" /> 2. Diagnosis, Stage & Biomarkers
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Condition */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Primary Condition / Cancer Type <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                list="conditions-list"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full glass-input"
                placeholder="e.g. breast cancer"
              />
              <datalist id="conditions-list">
                {COMMON_CONDITIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            {/* Stage */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Cancer Stage <span className="text-rose-400">*</span>
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full glass-input bg-slate-950"
              >
                <option value="I">Stage I</option>
                <option value="II">Stage II</option>
                <option value="III">Stage III</option>
                <option value="IV">Stage IV (Metastatic)</option>
              </select>
            </div>

            {/* Biomarker */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Biomarker / Mutation Status <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                list="biomarkers-list"
                value={biomarker}
                onChange={(e) => setBiomarker(e.target.value)}
                className="w-full glass-input"
                placeholder="e.g. HER2 positive"
              />
              <datalist id="biomarkers-list">
                {COMMON_BIOMARKERS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
          </div>
        </div>

        {/* Section 3: Functional Status (ECOG) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-cyan-400 font-semibold text-sm">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4" /> 3. ECOG Performance Status Score
            </div>
            <span className="text-xs text-slate-400 font-normal">Score: 0 to 4</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {ECOG_DESCRIPTIONS.map((item) => {
              const isSelected = ecog === item.scale;
              return (
                <button
                  key={item.scale}
                  type="button"
                  onClick={() => setEcog(item.scale)}
                  className={`p-3 rounded-xl border text-left transition-all relative ${
                    isSelected
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 shadow-lg shadow-cyan-500/10'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-cyan-500 flex items-center justify-center">
                      <Check className="w-3 h-3 text-slate-950 stroke-[3]" />
                    </div>
                  )}
                  <div className="text-base font-extrabold text-white">Score {item.scale}</div>
                  <div className="text-xs font-bold text-slate-300 mt-1">{item.title.split('- ')[1]}</div>
                  <p className="text-[10px] text-slate-400 mt-2 line-clamp-3 leading-snug">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 4: Previous Treatments */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800 text-cyan-400 font-semibold text-sm">
            <Pill className="w-4 h-4" /> 4. Previous Treatments & Regimens
          </div>

          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newTreatmentInput}
                onChange={(e) => setNewTreatmentInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTreatment();
                  }
                }}
                className="flex-1 glass-input"
                placeholder="Type treatment name (e.g., Trastuzumab, Chemotherapy) and press Enter"
              />
              <button
                type="button"
                onClick={handleAddTreatment}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Line
              </button>
            </div>

            {/* Treatment Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {treatments.map((tx, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-200 text-xs font-medium"
                >
                  {tx}
                  <button
                    type="button"
                    onClick={() => handleRemoveTreatment(idx)}
                    className="text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {treatments.length === 0 && (
                <span className="text-xs text-slate-500 italic">No previous treatments added.</span>
              )}
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span>Profile will be evaluated against active eligibility algorithms.</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
          >
            {isLoading ? (
              <span>Matching Trials...</span>
            ) : (
              <>
                <span>Match Trials Now</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

      </form>
    </div>
  );
};
