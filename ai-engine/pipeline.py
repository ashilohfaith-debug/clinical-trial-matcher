"""
Pipeline runner combining eligibility text parsing and deterministic patient scoring.
"""
from typing import Dict, Any, Optional
try:
    from .parser import parse_eligibility
    from .matcher import match_patient_to_trial
except ImportError:
    from parser import parse_eligibility
    from matcher import match_patient_to_trial


def run_pipeline(
    eligibility_text: str,
    patient: Dict[str, Any],
    trial_id: str = "NCT123456",
    api_key: Optional[str] = None
) -> Dict[str, Any]:
    """
    End-to-end matching pipeline:
    1. Sends raw eligibility text to LLM parser to extract structured criteria.
    2. Runs pure Python deterministic matcher against patient profile.

    Returns:
        Exact contract shape dictionary.
    """
    criteria = parse_eligibility(eligibility_text, trial_id=trial_id, api_key=api_key)
    result = match_patient_to_trial(patient, criteria)
    return result
