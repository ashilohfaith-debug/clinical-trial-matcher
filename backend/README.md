# Clinical Trial Matcher — Backend

A FastAPI service that queries **ClinicalTrials.gov v2 REST API** and returns clean, normalized trial data in a shared JSON contract shape consumed by the frontend and AI-engine modules.

---

## Directory Structure

```
backend/
├── main.py               # FastAPI app & routes
├── clinical_trials.py    # ClinicalTrials.gov API client & data-cleaning logic
├── models.py             # Pydantic schemas (canonical Trial contract)
└── requirements.txt      # Python dependencies

mock-data/
└── trials.json           # 5 sample trial records (exact contract shape)
```

---

## Setup

> **Requires:** Python 3.11+

```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a virtual environment
python -m venv .venv

# Windows (PowerShell)
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt
```

---

## Run the Server

```bash
# From inside /backend (with venv active)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The server will start at **http://localhost:8000**.

---

## Interactive API Docs

Once the server is running, open your browser to:

| UI       | URL                               |
|----------|-----------------------------------|
| Swagger  | http://localhost:8000/docs        |
| ReDoc    | http://localhost:8000/redoc       |

---

## Endpoints

### `GET /`  — Health check

```bash
curl http://localhost:8000/
# → {"status": "ok", "service": "clinical-trial-matcher-backend"}
```

---

### `GET /trials` — Search clinical trials

| Query Parameter | Type   | Required | Description |
|----------------|--------|----------|-------------|
| `condition`    | string | ✱ at least one required | Disease or condition keyword |
| `location`     | string | ✱ at least one required | City, state, or country |
| `status`       | string | ✱ at least one required | Comma-separated recruitment statuses |
| `page_size`    | int    | No (default: 20) | Number of results (1–100) |

> ✱ **At least one of** `condition`, `location`, or `status` **must be provided.**

#### Example Requests

```bash
# Search for recruiting diabetes trials in New York
curl "http://localhost:8000/trials?condition=diabetes&location=New%20York&status=RECRUITING"

# All recruiting lung cancer trials (any location)
curl "http://localhost:8000/trials?condition=lung%20cancer&status=RECRUITING&page_size=10"

# Trials by location only
curl "http://localhost:8000/trials?location=California"
```

#### Response Shape

```json
{
  "total": 3,
  "trials": [
    {
      "id": "NCT04280705",
      "title": "A Study of Tirzepatide in Type 2 Diabetes",
      "status": "RECRUITING",
      "condition": "Type 2 Diabetes Mellitus",
      "location": "Indianapolis, Indiana, United States",
      "eligibility": "Inclusion Criteria:\n  - Adults aged 18+\n ..."
    }
  ]
}
```

#### Error Responses

| HTTP Code | Cause |
|-----------|-------|
| `400`     | No query parameters provided |
| `404`     | No trials found for the given criteria |
| `502`     | ClinicalTrials.gov returned an error or is unreachable |
| `504`     | Request to ClinicalTrials.gov timed out |

---

## Using the Mock Data

If you're working on the frontend or AI-engine **without** running the live server, use the sample records in [`/mock-data/trials.json`](../mock-data/trials.json). They conform exactly to the same contract schema as the live API response.

```bash
# Preview mock data
cat ../mock-data/trials.json
```

---

## Notes for Other Teammates

- **Contract shape is locked** — do not change field names in `models.py` without coordinating with the frontend and AI-engine teams.
- **Matching logic does NOT live here** — the `/trials` endpoint only returns raw, cleaned data. Scoring and ranking belong in the AI-engine module.
- **No auth, no DB** — this is a stateless pass-through service for the current phase.
