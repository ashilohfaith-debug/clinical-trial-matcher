import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from matcher import match_patient_to_trial, evaluate_criterion


def test_full_match():
    patient = {
        "age": 54,
        "condition": "breast cancer",
        "stage": "IV",
        "biomarker": "HER2 positive",
        "ecog": 1,
        "previous_treatments": ["Drug A"]
    }
    criteria = {
        "trial_id": "NCT123456",
        "inclusion": [
            {"name": "Age", "field": "age", "type": "inclusion", "operator": ">=", "value": 18},
            {"name": "Diagnosis", "field": "condition", "type": "inclusion", "operator": "contains", "value": "breast cancer"},
            {"name": "Stage", "field": "stage", "type": "inclusion", "operator": "==", "value": "IV"},
            {"name": "Biomarker", "field": "biomarker", "type": "inclusion", "operator": "contains", "value": "HER2 positive"},
            {"name": "ECOG", "field": "ecog", "type": "inclusion", "operator": "<=", "value": 2},
            {"name": "Prior Treatment", "field": "previous_treatments", "type": "inclusion", "operator": "contains", "value": "Drug A"}
        ],
        "exclusion": [
            {"name": "Excluded Therapy", "field": "previous_treatments", "type": "exclusion", "operator": "contains", "value": "Drug B"}
        ]
    }

    result = match_patient_to_trial(patient, criteria)

    assert result["trial_id"] == "NCT123456"
    assert result["score"] == 100
    assert result["status"] == "potential_match"
    assert "disclaimer" in result
    assert len(result["criteria"]) == 7

    for c in result["criteria"]:
        assert c["status"] == "match"


def test_partial_match_and_exclusion_fail():
    patient = {
        "age": 54,
        "condition": "breast cancer",
        "stage": "II",  # Requires IV -> no_match
        "biomarker": "HER2 positive",
        "ecog": 1,
        "previous_treatments": ["Drug A", "Drug B"]  # Drug B is excluded -> no_match
    }
    criteria = {
        "trial_id": "NCT123456",
        "inclusion": [
            {"name": "Age", "field": "age", "type": "inclusion", "operator": ">=", "value": 18},
            {"name": "Stage", "field": "stage", "type": "inclusion", "operator": "==", "value": "IV"}
        ],
        "exclusion": [
            {"name": "No Drug B", "field": "previous_treatments", "type": "exclusion", "operator": "contains", "value": "Drug B"}
        ]
    }

    result = match_patient_to_trial(patient, criteria)

    assert result["status"] == "no_match"
    # Age matches (1 match out of 3 total) -> score = 33
    assert result["score"] == 33

    criteria_statuses = {c["name"]: c["status"] for c in result["criteria"]}
    assert criteria_statuses["Age"] == "match"
    assert criteria_statuses["Stage"] == "no_match"
    assert criteria_statuses["No Drug B"] == "no_match"


def test_missing_patient_data_needs_review():
    patient = {
        "age": 54,
        "condition": "breast cancer"
        # stage, biomarker, ecog, previous_treatments omitted
    }
    criteria = {
        "trial_id": "NCT123456",
        "inclusion": [
            {"name": "Age", "field": "age", "type": "inclusion", "operator": ">=", "value": 18},
            {"name": "Biomarker", "field": "biomarker", "type": "inclusion", "operator": "contains", "value": "HER2 positive"}
        ],
        "exclusion": []
    }

    result = match_patient_to_trial(patient, criteria)

    # 1 match out of 2 total -> score 50%
    assert result["score"] == 50
    assert result["status"] == "potential_match"  # no explicit no_match, but contains needs_review

    biomarker_detail = [c for c in result["criteria"] if c["name"] == "Biomarker"][0]
    assert biomarker_detail["status"] == "needs_review"
    assert biomarker_detail["patient_value"] == "Not Provided"
