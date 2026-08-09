<div align = "center">

<img width="100" height="100" alt="clinical" src="https://github.com/user-attachments/assets/08395e96-3bc2-4b04-a6c0-c42f42c27367" />

# Clinical Trial Matcher

</div>

An end-to-end, AI-powered healthcare application designed to parse unstructured clinical trial eligibility criteria, match patient profiles against active clinical trials, and visualize match breakdowns with clinical precision.

---

## 📌 Table of Contents

- [Overview](#-overview)
- [System Architecture](#-system-architecture)
- [Key Features](#-key-features)
- [Repository Structure](#-repository-structure)
- [Shared Data Contracts](#-shared-data-contracts)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Backend Setup (FastAPI)](#1-backend-setup-fastapi)
  - [2. AI Engine Setup (Python)](#2-ai-engine-setup-python)
  - [3. Frontend Setup (React + Vite)](#3-frontend-setup-react--vite)
- [API Reference](#-api-reference)
- [Testing & Verification](#-testing--verification)
- [Clinical Safety & Disclaimer](#-clinical-safety--disclaimer)

---

## 🏥 Overview

Finding relevant clinical trials for patients with complex medical conditions is traditionally time-consuming and prone to human oversight. Trial eligibility descriptions are often published as long, unstructured free text containing intricate inclusion/exclusion logic.

**Clinical Trial Matcher** solves this by:
1. Fetching live, real-time trial data from [ClinicalTrials.gov API v2](https://clinicaltrials.gov).
2. Extracting structured eligibility parameters (age, diagnosis, stage, biomarkers, ECOG score, prior treatments) using a hybrid **LLM + Deterministic Fallback Parser**.
3. Running a deterministic rules engine to evaluate patient profiles against structured trial criteria.
4. Presenting an interactive React dashboard with match scores, criteria breakdowns, and medical disclaimers.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend Layer (React + TS + Tailwind)"]
        UI[Patient Intake Form]
        Results[Trial Results Dashboard]
        Analysis[Match Analysis Modal]
    end

    subgraph Backend ["Backend API (FastAPI)"]
        API[FastAPI Router]
        ClientGov[ClinicalTrials.gov Client]
    end

    subgraph External ["External Services"]
        GovAPI["ClinicalTrials.gov v2 REST API"]
        GeminiAPI["Google Gemini 2.5 Flash API"]
    end

    subgraph Engine ["AI & Matching Engine (Python)"]
        Parser["Eligibility Parser (LLM / Rule Fallback)"]
        Matcher["Deterministic Match Engine"]
    end

    UI -->|1. Submit Patient Profile| Analysis
    GovAPI <-->|Live Query| ClientGov
    ClientGov <--> API
    API -->|2. Fetch Cleaned Trials| UI
    Parser <-->|Extract Criteria| GeminiAPI
    Parser --> Matcher
    Matcher -->|3. Evaluate Rules| Results
```

---

## ✨ Key Features

- **Live Trial Integration**: Queries official ClinicalTrials.gov REST v2 endpoints with query filters (`condition`, `location`, `status`).
- **Hybrid Parser**: Uses Google Gemini 2.5 Flash to convert raw, unstructured clinical text into structured JSON logic, with an automatic deterministic fallback parser if API keys are missing.
- **Deterministic Rules Matcher**: Evaluates mathematical and logical rules (`>=`, `<=`, `==`, `contains`, `not_contains`) against patient profiles without LLM hallucination risk for scoring.
- **Strict Data Contracts**: Enforces shared Pydantic models across Python services and TypeScript interfaces on the frontend.
- **Clean UI / UX**: Modern, responsive dashboard built with React 19, Vite, Tailwind CSS, Lucide icons, and skeleton loaders.

---

## 📁 Repository Structure

```text
clinical-trial-matcher/
├── backend/                  # FastAPI REST Service
│   ├── main.py               # API endpoints & routing
│   ├── clinical_trials.py    # ClinicalTrials.gov client & cleaner
│   ├── models.py             # Pydantic contract schemas
│   ├── requirements.txt      # Backend Python dependencies
│   └── README.md             # Backend setup & documentation
├── ai-engine/                # AI Parser & Matcher Module
│   ├── main.py               # Demo runner script
│   ├── parser.py             # Gemini LLM + Rule fallback eligibility parser
│   ├── matcher.py            # Pure Python deterministic evaluation engine
│   ├── schemas.py            # Contract schemas & disclaimer definitions
│   └── tests/                # Unit tests for matcher and parser
├── src/                      # Frontend Application (React 19 + TypeScript)
│   ├── components/           # PatientForm, TrialCard, MatchAnalysis, Header
│   ├── pages/                # Home dashboard page
│   ├── services/             # API client services
│   ├── types/                # Shared TypeScript contracts
│   └── mocks/                # Development mock datasets
├── mock-data/                # Shared test fixtures (JSON triples for testing)
├── package.json              # Frontend npm dependencies
├── vite.config.ts            # Vite bundle & proxy configuration
└── README.md                 # Project documentation
```

---

## 📜 Shared Data Contracts

All three layers communicate through strict, agreed-upon JSON contracts.

### 1. Patient Profile Contract
```json
{
  "age": 54,
  "condition": "breast cancer",
  "stage": "IV",
  "biomarker": "HER2 positive",
  "ecog": 1,
  "previous_treatments": ["Chemotherapy", "Trastuzumab"],
  "location": "New York, NY"
}
```

### 2. Clinical Trial Contract
```json
{
  "id": "NCT04280705",
  "title": "A Study of Tirzepatide in Participants With Type 2 Diabetes Mellitus",
  "status": "RECRUITING",
  "condition": "Type 2 Diabetes Mellitus",
  "location": "Indianapolis, Indiana, United States",
  "eligibility": "Inclusion Criteria:\n  - Adults aged 18 years or older...\nExclusion Criteria:\n  - History of pancreatitis..."
}
```

### 3. Match Result Output Contract
```json
{
  "trial_id": "NCT04280705",
  "score": 80,
  "status": "potential_match",
  "disclaimer": "This match score and analysis is intended for informational and clinical decision support only...",
  "criteria": [
    {
      "name": "Age",
      "status": "match",
      "patient_value": "54",
      "required": ">=18"
    },
    {
      "name": "Biomarker Status",
      "status": "needs_review",
      "patient_value": "Not Provided",
      "required": "HER2 positive"
    }
  ]
}
```

---

## 🚀 Getting Started

### Prerequisites

- **Python**: 3.10+ (Python 3.11/3.12 recommended)
- **Node.js**: v18+ (Node 20+ recommended)
- **npm** or **pnpm**

---

### 1. Backend Setup (FastAPI)

```bash
# Navigate to backend directory
cd backend

# Create and activate virtual environment
python -m venv .venv

# Windows (PowerShell):
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
- Server will run at: `http://localhost:8000`
- Interactive OpenAPI Docs: `http://localhost:8000/docs`

---

### 2. AI Engine Setup (Python)

```bash
# From repository root (with virtual environment active)
# Optional: Set Gemini API Key for LLM extraction
# export GEMINI_API_KEY="your_api_key_here"

# Run the end-to-end AI Engine demo script
python ai-engine/main.py

# Run unit tests
pytest ai-engine/tests
```

---

### 3. Frontend Setup (React + Vite)

```bash
# From repository root
npm install

# Start Vite development server
npm run dev
```
- Frontend application will run at: `http://localhost:5173`

---

## 🔌 API Reference

### `GET /trials`

Queries ClinicalTrials.gov and returns a normalized list of cleaned trials.

#### Query Parameters

| Parameter | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `condition` | string | Optional* | Disease or condition keyword (e.g. `diabetes`) |
| `location` | string | Optional* | Location string filter (e.g. `New York`) |
| `status` | string | Optional* | Recruitment status filter (e.g. `RECRUITING`) |
| `page_size` | integer | No (default: 20) | Number of trials to return (1-100) |

*\*Note: At least one search parameter (`condition`, `location`, or `status`) must be provided.*

#### Example Request
```bash
curl "http://localhost:8000/trials?condition=breast%20cancer&status=RECRUITING&page_size=5"
```

---

## 🧪 Testing & Verification

The codebase comes with automated checks for all layers:

- **Frontend Type Safety**:
  ```bash
  npx tsc --noEmit
  ```
- **AI Engine Unit Tests**:
  ```bash
  pytest ai-engine/tests
  ```
- **Backend Endpoint Verification**:
  ```bash
  # Liveness check
  curl http://localhost:8000/
  ```

---

## ⚠️ Clinical Safety & Disclaimer

> **IMPORTANT**: Clinical Trial Matcher is designed strictly for **informational, research, and clinical decision support purposes**. Match scores and criteria evaluations produced by this system do **NOT** constitute formal medical advice or a final eligibility determination. Final patient enrollment decisions must always be conducted by a qualified healthcare professional and trial principal investigator.
