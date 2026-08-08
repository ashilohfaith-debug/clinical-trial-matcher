# Clinical Trial Matcher AI Engine

An intelligent clinical trial eligibility matching engine that parses unstructured eligibility criteria and deterministically matches patient profiles against clinical trials.

## Features

- **Eligibility Parser**: Structured extraction of inclusion and exclusion criteria from clinical trial descriptions.
- **Deterministic Matcher**: Rules-based evaluation engine computing match scores and detailed reasoning.
- **Contract Validation**: Schema validation using Pydantic models.
- **Mock Datasets**: Pre-built mock trial criteria and patient profiles for end-to-end testing and verification.

## Installation

```bash
python -m venv .venv
# On Windows PowerShell:
.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

## Running the Engine Demo

```bash
python ai-engine/main.py
```

## Running Tests

```bash
pytest ai-engine/tests
```
