"""
Sample execution script for Clinical Trial Matcher AI Engine.
Executes end-to-end pipeline over mock trial texts & patient profiles,
verifying output contracts and saving results to /mock-data.
"""
import os
import sys
import json
from pathlib import Path

# Adjust path so ai-engine imports cleanly
current_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(current_dir))

from parser import parse_eligibility
from matcher import match_patient_to_trial
from schemas import MatchResultContract


def run_demo():
    mock_dir = current_dir.parent / "mock-data"
    print(f"=== Clinical Trial Matcher AI Engine Demo ===")
    print(f"Loading mock data from: {mock_dir}\n")

    triples_count = 3
    for i in range(1, triples_count + 1):
        patient_path = mock_dir / f"patient_{i}.json"
        trial_path = mock_dir / f"trial_{i}.json"
        match_result_path = mock_dir / f"match_result_{i}.json"

        if not patient_path.exists() or not trial_path.exists():
            print(f"[Warning] Skipping triple {i}: file not found.")
            continue

        with open(patient_path, "r", encoding="utf-8") as f:
            patient_data = json.load(f)

        with open(trial_path, "r", encoding="utf-8") as f:
            trial_data = json.load(f)

        trial_id = trial_data.get("trial_id", f"NCT12345{i}")
        eligibility_text = trial_data.get("eligibility_text", "")

        print(f"--- Running Trial {trial_id} vs Patient {i} ---")
        
        # Step 1: Parse eligibility criteria using LLM parser (or fallback parser)
        parsed_criteria = parse_eligibility(eligibility_text, trial_id=trial_id)
        
        # Step 2: Run pure Python deterministic match engine
        match_result = match_patient_to_trial(patient_data, parsed_criteria)

        # Step 3: Validate against output contract
        validated = MatchResultContract(**match_result)
        validated_dict = validated.model_dump()

        # Step 4: Save result triple
        with open(match_result_path, "w", encoding="utf-8") as f:
            json.dump(validated_dict, f, indent=2)

        print(f"Match Score: {validated_dict['score']}% | Status: {validated_dict['status']}")
        print(f"Saved match result to: {match_result_path.name}")
        print(json.dumps(validated_dict, indent=2))
        print("\n" + "=" * 50 + "\n")


if __name__ == "__main__":
    run_demo()
