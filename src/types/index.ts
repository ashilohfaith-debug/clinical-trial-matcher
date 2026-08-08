export interface Trial {
  id: string;
  title: string;
  status: 'RECRUITING' | 'NOT_RECRUITING' | 'COMPLETED' | string;
  condition: string;
  location: string;
  eligibility: string;
}

export interface Patient {
  age: number;
  condition: string;
  stage: string;
  biomarker: string;
  ecog: number;
  previous_treatments: string[];
  location?: string;
}

export interface Criterion {
  name: string;
  status: 'match' | 'no_match' | 'needs_review';
  patient_value: string;
  required: string;
}

export interface MatchResult {
  trial_id: string;
  score: number;
  status: 'potential_match' | 'high_match' | 'no_match' | 'needs_review' | string;
  criteria: Criterion[];
}

export interface EnrichedTrialMatch {
  trial: Trial;
  matchResult: MatchResult;
}

export type ActiveScreen = 'patient_form' | 'trial_results' | 'match_analysis';
