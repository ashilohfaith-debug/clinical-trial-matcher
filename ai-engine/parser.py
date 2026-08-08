"""
Parser module for extracting structured criteria from raw eligibility text using Gemini API (or fallback parser).
"""
import os
import re
import json
from typing import Dict, Any, Optional

SYSTEM_PROMPT = """
You are a specialized clinical data extraction assistant.
Your task is to convert raw clinical trial eligibility criteria into a structured JSON representation.

CRITICAL RULES:
1. Do NOT assess patient eligibility or declare any verdict (e.g. eligible / ineligible / match).
2. Extract ONLY inclusion and exclusion criteria into structured JSON fields.
3. Supported fields for extraction:
   - "age" (operator: ">=", "<=", "==", value: int)
   - "condition" (operator: "==", "contains", "in", value: str)
   - "stage" (operator: "==", "contains", "in", value: str)
   - "biomarker" (operator: "==", "contains", "in", value: str)
   - "ecog" (operator: "<=", "==", value: int)
   - "previous_treatments" (operator: "contains", "not_contains", "in", "not_in", value: str or list of str)
4. Respond ONLY with raw, valid JSON matching the exact schema below. Do not wrap in markdown quotes ```json ... ``` or add extra conversational text.

Schema format:
{
  "trial_id": "NCT123456",
  "inclusion": [
    {
      "name": "Age",
      "field": "age",
      "type": "inclusion",
      "operator": ">=",
      "value": 18
    }
  ],
  "exclusion": [
    {
      "name": "Prior Therapy",
      "field": "previous_treatments",
      "type": "exclusion",
      "operator": "contains",
      "value": "Drug B"
    }
  ]
}
"""


def _clean_json_string(text: str) -> str:
    """Extract valid JSON from raw LLM text output."""
    if not text:
        return ""
    # Strip markdown code blocks if present
    cleaned = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.MULTILINE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip(), flags=re.MULTILINE)
    
    # Locate first '{' and last '}'
    start_idx = cleaned.find('{')
    end_idx = cleaned.rfind('}')
    if start_idx != -1 and end_idx != -1 and end_idx >= start_idx:
        cleaned = cleaned[start_idx:end_idx + 1]
    return cleaned.strip()


def _fallback_parse(eligibility_text: str, trial_id: str = "NCT123456") -> Dict[str, Any]:
    """
    Deterministic rule-based fallback parser used when Gemini API is unavailable
    or when malformed output cannot be salvaged.
    """
    text = eligibility_text.lower()
    inclusion = []
    exclusion = []

    # Parse Age requirement
    age_match = re.search(r'(?:age|aged?)\s*(?:>=|>|at least|minimum of)?\s*(\d{1,2})\s*(?:years|yrs)?', text)
    if age_match:
        min_age = int(age_match.group(1))
        inclusion.append({
            "name": "Age",
            "field": "age",
            "type": "inclusion",
            "operator": ">=",
            "value": min_age
        })
    else:
        # Default adult inclusion if mentioned adult
        if "adult" in text or "18" in text:
            inclusion.append({
                "name": "Age",
                "field": "age",
                "type": "inclusion",
                "operator": ">=",
                "value": 18
            })

    # Parse Condition
    for cond in ["breast cancer", "lung cancer", "melanoma", "prostate cancer", "colorectal cancer"]:
        if cond in text:
            inclusion.append({
                "name": "Diagnosis",
                "field": "condition",
                "type": "inclusion",
                "operator": "contains",
                "value": cond
            })
            break

    # Parse Stage
    stage_match = re.search(r'stage\s*([ivx1-4]+)', text)
    if stage_match:
        stage_val = stage_match.group(1).upper()
        inclusion.append({
            "name": "Disease Stage",
            "field": "stage",
            "type": "inclusion",
            "operator": "==",
            "value": stage_val
        })

    # Parse Biomarker
    if "her2 positive" in text or "her2+" in text or "her2-positive" in text:
        inclusion.append({
            "name": "Biomarker Status",
            "field": "biomarker",
            "type": "inclusion",
            "operator": "contains",
            "value": "HER2 positive"
        })
    elif "her2 negative" in text or "her2-" in text or "her2-negative" in text:
        inclusion.append({
            "name": "Biomarker Status",
            "field": "biomarker",
            "type": "inclusion",
            "operator": "contains",
            "value": "HER2 negative"
        })
    elif "egfr" in text:
        inclusion.append({
            "name": "Biomarker Status",
            "field": "biomarker",
            "type": "inclusion",
            "operator": "contains",
            "value": "EGFR"
        })

    # Parse ECOG
    ecog_match = re.search(r'ecog\s*(?:performance status)?\s*(?:<=|=|<|of)?\s*(\d)', text)
    if ecog_match:
        max_ecog = int(ecog_match.group(1))
        inclusion.append({
            "name": "ECOG Performance Status",
            "field": "ecog",
            "type": "inclusion",
            "operator": "<=",
            "value": max_ecog
        })

    # Parse Previous Treatments (Inclusion vs Exclusion)
    if "prior drug b" in text or "previous drug b" in text or "prior treatment with drug b" in text:
        exclusion.append({
            "name": "Prior Treatment Exclusion",
            "field": "previous_treatments",
            "type": "exclusion",
            "operator": "contains",
            "value": "Drug B"
        })
    
    if "prior drug a" in text or "previous treatment with drug a" in text or "prior drug a required" in text:
        inclusion.append({
            "name": "Prior Required Treatment",
            "field": "previous_treatments",
            "type": "inclusion",
            "operator": "contains",
            "value": "Drug A"
        })

    return {
        "trial_id": trial_id,
        "inclusion": inclusion,
        "exclusion": exclusion
    }


def parse_eligibility(
    eligibility_text: str,
    trial_id: str = "NCT123456",
    api_key: Optional[str] = None
) -> Dict[str, Any]:
    """
    Parse raw clinical trial eligibility text into structured JSON criteria.

    Args:
        eligibility_text: Free-text eligibility criteria from trial doc.
        trial_id: Clinical trial identifier string.
        api_key: Optional Gemini API key (defaults to GEMINI_API_KEY env var).

    Returns:
        Dict structured as {"trial_id": str, "inclusion": [...], "exclusion": [...]}.
    """
    if not eligibility_text or not eligibility_text.strip():
        return {"trial_id": trial_id, "inclusion": [], "exclusion": []}

    key = api_key or os.environ.get("GEMINI_API_KEY")
    
    if not key:
        # Fallback to deterministic parser if no key available
        return _fallback_parse(eligibility_text, trial_id=trial_id)

    try:
        from google import genai
        client = genai.Client(api_key=key)
        prompt = f"{SYSTEM_PROMPT}\n\nClinical Trial Eligibility Text:\n{eligibility_text}"
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
        )
        
        raw_text = response.text if hasattr(response, "text") else str(response)
        cleaned = _clean_json_string(raw_text)
        data = json.loads(cleaned)
        
        # Standardize structure
        data["trial_id"] = data.get("trial_id", trial_id)
        data["inclusion"] = data.get("inclusion", [])
        data["exclusion"] = data.get("exclusion", [])
        return data

    except Exception as e:
        # On malformed output or API failure, attempt cleaning or fallback gracefully
        cleaned = _clean_json_string(str(e))
        try:
            data = json.loads(cleaned)
            data["trial_id"] = trial_id
            return data
        except Exception:
            return _fallback_parse(eligibility_text, trial_id=trial_id)
