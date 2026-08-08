import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pytest
from parser import _clean_json_string, _fallback_parse, parse_eligibility


def test_clean_json_string_markdown_stripping():
    raw_response = """
    Here is the requested json data:
    ```json
    {
      "trial_id": "NCT123456",
      "inclusion": [
        {"name": "Age", "field": "age", "type": "inclusion", "operator": ">=", "value": 18}
      ],
      "exclusion": []
    }
    ```
    I hope this helps!
    """
    cleaned = _clean_json_string(raw_response)
    assert cleaned.startswith("{")
    assert cleaned.endswith("}")
    assert '"trial_id": "NCT123456"' in cleaned


def test_fallback_parser_extraction():
    text = """
    Inclusion Criteria:
    - Patients aged >= 18 years
    - Confirmed diagnosis of breast cancer
    - Stage IV metastatic disease
    - HER2 positive biomarker status
    - ECOG performance status <= 1
    - Previous treatment with Drug A

    Exclusion Criteria:
    - Prior drug B therapy
    """
    criteria = _fallback_parse(text, trial_id="NCT777888")

    assert criteria["trial_id"] == "NCT777888"
    assert len(criteria["inclusion"]) >= 5
    assert len(criteria["exclusion"]) >= 1

    field_names = [c["field"] for c in criteria["inclusion"]]
    assert "age" in field_names
    assert "condition" in field_names
    assert "stage" in field_names
    assert "biomarker" in field_names
    assert "ecog" in field_names

    exclusion_names = [c["field"] for c in criteria["exclusion"]]
    assert "previous_treatments" in exclusion_names


def test_parse_eligibility_without_api_key_graceful_fallback():
    text = "Patients aged >= 18 with Stage IV breast cancer. Exclude prior Drug B."
    # Calling parse_eligibility without api_key uses fallback safely
    result = parse_eligibility(text, trial_id="NCT123456")
    
    assert result["trial_id"] == "NCT123456"
    assert "inclusion" in result
    assert "exclusion" in result
    assert len(result["inclusion"]) > 0


def test_malformed_llm_output_handling():
    # Test handling when raw LLM response is corrupt or invalid JSON text
    corrupt_text = "ERROR: Unable to parse JSON response { invalid syntax..."
    cleaned = _clean_json_string(corrupt_text)
    
    # parse_eligibility must recover using fallback parser and not crash
    result = parse_eligibility("Patients age >= 18", trial_id="NCT999")
    assert result["trial_id"] == "NCT999"
    assert isinstance(result["inclusion"], list)
