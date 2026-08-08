import type { Trial, Patient, MatchResult, Criterion } from '../types';

export const MOCK_TRIALS: Trial[] = [
  {
    id: "NCT04523571",
    title: "Phase 3 Study of Trastuzumab Deruxtecan (DS-8201a) vs Investigator's Choice in HER2-Positive Unresectable and/or Metastatic Breast Cancer",
    status: "RECRUITING",
    condition: "breast cancer",
    location: "Memorial Sloan Kettering Cancer Center, New York, NY",
    eligibility: "Age >= 18; Documented HER2-positive breast cancer (IHC 3+ or ISH positive); Advanced/Metastatic Stage IV; ECOG status 0-1; Prior anti-HER2 targeted therapy required."
  },
  {
    id: "NCT03734029",
    title: "A Study of Pembrolizumab (KEYTRUDA) Combination Therapy for Advanced Triple-Negative or HER2+ Solid Tumors",
    status: "RECRUITING",
    condition: "breast cancer",
    location: "MD Anderson Cancer Center, Houston, TX",
    eligibility: "Age >= 18; Stage III or IV Breast Cancer or Solid Tumors; ECOG performance score 0-2; PD-L1 or HER2 expression evaluation required."
  },
  {
    id: "NCT05128394",
    title: "Targeted Kinase Inhibitor Evaluation in Advanced Non-Small Cell Lung Cancer (NSCLC) with EGFR Mutations",
    status: "RECRUITING",
    condition: "lung cancer",
    location: "Dana-Farber Cancer Institute, Boston, MA",
    eligibility: "Age >= 18; Histologically confirmed NSCLC; EGFR Exon 19 deletion or L858R mutation; Stage IIIB/IV; ECOG 0-1."
  },
  {
    id: "NCT02847192",
    title: "Immunotherapy Combination of Nivolumab and Ipilimumab in Patients with Unresectable Stage III/IV Melanoma",
    status: "RECRUITING",
    condition: "melanoma",
    location: "Johns Hopkins Medicine, Baltimore, MD",
    eligibility: "Age >= 18; Stage III or IV Melanoma; BRAF V600 status documented; ECOG 0-1; No prior anti-PD-1 therapy within 6 months."
  },
  {
    id: "NCT04198270",
    title: "Phase 2 Evaluation of Sacituzumab Govitecan in Patients with Metastatic Colorectal Cancer",
    status: "NOT_RECRUITING",
    condition: "colorectal cancer",
    location: "Mayo Clinic, Rochester, MN",
    eligibility: "Age >= 18; Adenocarcinoma of colon or rectum; Stage IV metastatic disease; Prior fluoropyridine, oxaliplatin, and irinotecan therapy; ECOG 0-1."
  },
  {
    id: "NCT04910283",
    title: "Novel Antibody-Drug Conjugate Trial for Solid Tumors with Biomarker Selectivity",
    status: "RECRUITING",
    condition: "breast cancer",
    location: "UCSF Helen Diller Family Comprehensive Cancer Center, San Francisco, CA",
    eligibility: "Age >= 18; Histologically confirmed solid tumors (Breast, Ovarian, NSCLC); ECOG 0-1; Measurable disease per RECIST v1.1."
  }
];

export const PRESET_PATIENTS: { label: string; description: string; patient: Patient }[] = [
  {
    label: "HER2+ Breast Cancer (Stage IV)",
    description: "54 yo, HER2 positive, ECOG 1, Prior Trastuzumab & Chemotherapy",
    patient: {
      age: 54,
      condition: "breast cancer",
      stage: "IV",
      biomarker: "HER2 positive",
      ecog: 1,
      previous_treatments: ["Trastuzumab", "Paclitaxel"],
      location: "New York, NY"
    }
  },
  {
    label: "EGFR+ NSCLC Lung Cancer (Stage IV)",
    description: "62 yo, EGFR Exon 19 del, ECOG 0, Prior Osimertinib",
    patient: {
      age: 62,
      condition: "lung cancer",
      stage: "IV",
      biomarker: "EGFR mutation",
      ecog: 0,
      previous_treatments: ["Osimertinib"],
      location: "Boston, MA"
    }
  },
  {
    label: "Stage III Melanoma",
    description: "48 yo, BRAF V600E, ECOG 1, No prior immunotherapy",
    patient: {
      age: 48,
      condition: "melanoma",
      stage: "III",
      biomarker: "BRAF V600E",
      ecog: 1,
      previous_treatments: ["Surgical Excision"],
      location: "Baltimore, MD"
    }
  }
];

/**
 * Computes mock match results dynamically based on patient profile vs trial eligibility criteria
 */
export function calculateMockMatchResults(patient: Patient, trials: Trial[]): MatchResult[] {
  return trials.map(trial => {
    const criteria: Criterion[] = [];
    let scoreWeight = 100;

    // 1. Age Criterion
    if (patient.age >= 18) {
      criteria.push({
        name: "Age Eligibility",
        status: "match",
        patient_value: `${patient.age} years old`,
        required: ">= 18 years old"
      });
    } else {
      criteria.push({
        name: "Age Eligibility",
        status: "no_match",
        patient_value: `${patient.age} years old`,
        required: ">= 18 years old"
      });
      scoreWeight -= 40;
    }

    // 2. Condition Match
    const pCond = patient.condition.toLowerCase().trim();
    const tCond = trial.condition.toLowerCase().trim();
    if (pCond === tCond || trial.eligibility.toLowerCase().includes(pCond)) {
      criteria.push({
        name: "Primary Medical Condition",
        status: "match",
        patient_value: patient.condition,
        required: trial.condition
      });
    } else {
      criteria.push({
        name: "Primary Medical Condition",
        status: "no_match",
        patient_value: patient.condition,
        required: trial.condition
      });
      scoreWeight -= 50;
    }

    // 3. Disease Stage
    const tEl = trial.eligibility.toLowerCase();
    const pStage = patient.stage.toLowerCase();
    if (tEl.includes(pStage) || tEl.includes("stage iii or iv") || tEl.includes("advanced")) {
      criteria.push({
        name: "Disease Stage",
        status: "match",
        patient_value: `Stage ${patient.stage}`,
        required: trial.eligibility.includes("Stage IV") ? "Stage IV / Advanced" : "Stage III or IV"
      });
    } else {
      criteria.push({
        name: "Disease Stage",
        status: "needs_review",
        patient_value: `Stage ${patient.stage}`,
        required: "Stage III / IV confirmation required"
      });
      scoreWeight -= 15;
    }

    // 4. Biomarker Evaluation
    const pBio = patient.biomarker.toLowerCase();
    if (tEl.includes("her2") && pBio.includes("her2")) {
      criteria.push({
        name: "Biomarker Status",
        status: "match",
        patient_value: patient.biomarker,
        required: "HER2 positive target"
      });
    } else if (tEl.includes("egfr") && pBio.includes("egfr")) {
      criteria.push({
        name: "Biomarker Status",
        status: "match",
        patient_value: patient.biomarker,
        required: "EGFR mutation target"
      });
    } else if (tEl.includes("braf") && pBio.includes("braf")) {
      criteria.push({
        name: "Biomarker Status",
        status: "match",
        patient_value: patient.biomarker,
        required: "BRAF status documented"
      });
    } else if (pCond === tCond) {
      criteria.push({
        name: "Biomarker Selectivity",
        status: "needs_review",
        patient_value: patient.biomarker || "Not specified",
        required: "Specific panel testing needed"
      });
      scoreWeight -= 10;
    } else {
      criteria.push({
        name: "Biomarker Selectivity",
        status: "no_match",
        patient_value: patient.biomarker || "Not specified",
        required: "Targeted mutation required"
      });
      scoreWeight -= 20;
    }

    // 5. ECOG Performance Status
    if (patient.ecog <= 1) {
      criteria.push({
        name: "ECOG Performance Status",
        status: "match",
        patient_value: `ECOG ${patient.ecog}`,
        required: "ECOG 0 - 1"
      });
    } else if (patient.ecog === 2 && tEl.includes("0-2")) {
      criteria.push({
        name: "ECOG Performance Status",
        status: "match",
        patient_value: `ECOG ${patient.ecog}`,
        required: "ECOG 0 - 2"
      });
    } else {
      criteria.push({
        name: "ECOG Performance Status",
        status: "no_match",
        patient_value: `ECOG ${patient.ecog}`,
        required: "ECOG 0 - 1"
      });
      scoreWeight -= 25;
    }

    // 6. Recruiting Status & Prior Therapy
    if (trial.status !== "RECRUITING") {
      criteria.push({
        name: "Trial Recruiting Status",
        status: "no_match",
        patient_value: "Active Candidate",
        required: "Trial is currently NOT_RECRUITING"
      });
      scoreWeight -= 30;
    } else {
      criteria.push({
        name: "Prior Treatments & Protocol",
        status: patient.previous_treatments.length > 0 ? "match" : "needs_review",
        patient_value: patient.previous_treatments.length > 0 ? patient.previous_treatments.join(", ") : "None reported",
        required: "Prior line verification by study team"
      });
    }

    const finalScore = Math.max(5, Math.min(99, scoreWeight));
    const matchStatus = finalScore >= 80 ? "potential_match" : finalScore >= 50 ? "needs_review" : "no_match";

    return {
      trial_id: trial.id,
      score: finalScore,
      status: matchStatus,
      criteria
    };
  });
}
