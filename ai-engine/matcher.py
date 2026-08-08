"""
Matcher module for deterministic evaluation of patient profiles against structured trial criteria.
No LLM calls are used in this module.
"""
from typing import Dict, Any, List
try:
    from .schemas import DISCLAIMER_TEXT
except ImportError:
    from schemas import DISCLAIMER_TEXT


def _evaluate_operator(val: Any, op: str, required_val: Any) -> bool:
    """Evaluate binary operator between patient value and required criterion value."""
    if op == ">=":
        return float(val) >= float(required_val)
    elif op == "<=":
        return float(val) <= float(required_val)
    elif op == "==":
        return str(val).strip().lower() == str(required_val).strip().lower()
    elif op == "!=":
        return str(val).strip().lower() != str(required_val).strip().lower()
    elif op == "contains" or op == "in":
        if isinstance(val, list):
            req_str = str(required_val).strip().lower()
            return any(req_str in str(item).strip().lower() for item in val)
        else:
            return str(required_val).strip().lower() in str(val).strip().lower()
    elif op == "not_contains" or op == "not_in":
        if isinstance(val, list):
            req_str = str(required_val).strip().lower()
            return not any(req_str in str(item).strip().lower() for item in val)
        else:
            return str(required_val).strip().lower() not in str(val).strip().lower()
    return False


def evaluate_criterion(criterion: Dict[str, Any], patient: Dict[str, Any]) -> Dict[str, str]:
    """
    Evaluates a single criterion (inclusion or exclusion) against patient data.

    Returns:
        Dict with keys: "name", "status" ("match"|"no_match"|"needs_review"), "patient_value", "required"
    """
    c_name = criterion.get("name", "Criterion")
    field = criterion.get("field", "")
    c_type = criterion.get("type", "inclusion")
    op = criterion.get("operator", "==")
    required_val = criterion.get("value")

    # Format human-readable required text
    if c_type == "exclusion":
        required_text = f"No {field.replace('_', ' ')}: {required_val}"
    else:
        if op in [">=", "<=", "==", "!="]:
            required_text = f"{op}{required_val}"
        else:
            required_text = str(required_val)

    # Check if patient profile contains the required field
    if field not in patient or patient[field] is None:
        return {
            "name": c_name,
            "status": "needs_review",
            "patient_value": "Not Provided",
            "required": required_text
        }

    patient_val = patient[field]

    # Format human-readable patient value string
    if isinstance(patient_val, list):
        patient_val_str = ", ".join(str(x) for x in patient_val) if patient_val else "None"
    else:
        patient_val_str = str(patient_val)

    if c_type == "inclusion":
        try:
            is_match = _evaluate_operator(patient_val, op, required_val)
            status = "match" if is_match else "no_match"
        except Exception:
            status = "no_match"

    elif c_type == "exclusion":
        try:
            # For exclusion, if the patient HAS the excluded attribute, it's a "no_match"
            has_excluded_trait = _evaluate_operator(patient_val, op, required_val)
            status = "no_match" if has_excluded_trait else "match"
        except Exception:
            status = "needs_review"
    else:
        status = "needs_review"

    return {
        "name": c_name,
        "status": status,
        "patient_value": patient_val_str,
        "required": required_text
    }


def match_patient_to_trial(patient: Dict[str, Any], criteria: Dict[str, Any]) -> Dict[str, Any]:
    """
    Pure Python deterministic logic to match a patient profile against trial criteria.

    Args:
        patient: Patient dict matching Patient JSON contract shape.
        criteria: Trial criteria dict containing "trial_id", "inclusion", "exclusion".

    Returns:
        Exact contract shape match result dict.
    """
    trial_id = criteria.get("trial_id", "NCT123456")
    inclusion = criteria.get("inclusion", [])
    exclusion = criteria.get("exclusion", [])

    results: List[Dict[str, str]] = []

    # Evaluate inclusion criteria
    for c in inclusion:
        results.append(evaluate_criterion(c, patient))

    # Evaluate exclusion criteria
    for c in exclusion:
        results.append(evaluate_criterion(c, patient))

    total_count = len(results)
    if total_count == 0:
        score = 100
        overall_status = "potential_match"
    else:
        matches = sum(1 for r in results if r["status"] == "match")
        no_matches = sum(1 for r in results if r["status"] == "no_match")
        
        # Score calculation: passed criteria / total criteria
        score = round((matches / total_count) * 100)
        
        if no_matches > 0:
            overall_status = "no_match"
        else:
            overall_status = "potential_match"

    return {
        "trial_id": trial_id,
        "score": score,
        "status": overall_status,
        "disclaimer": DISCLAIMER_TEXT,
        "criteria": results
    }
