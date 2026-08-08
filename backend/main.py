"""
main.py — FastAPI application entry point for Clinical Trial Matcher.

Endpoints
---------
GET /           → health check
GET /trials     → query ClinicalTrials.gov and return clean trial objects
"""

import logging
from typing import Optional

import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from clinical_trials import fetch_trials
from models import ErrorResponse, Trial, TrialsResponse

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Clinical Trial Matcher — Backend API",
    description=(
        "Fetches real clinical trial data from ClinicalTrials.gov and "
        "exposes it in a clean, normalized format for the matcher pipeline."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# Allow cross-origin requests from the frontend dev server (adjust in prod)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@app.get("/", tags=["Health"])
async def health_check() -> dict:
    """Simple liveness probe."""
    return {"status": "ok", "service": "clinical-trial-matcher-backend"}


@app.get(
    "/trials",
    response_model=TrialsResponse,
    responses={
        200: {"description": "Successful response with list of trials"},
        400: {"model": ErrorResponse, "description": "Bad request (no search parameters)"},
        404: {"model": ErrorResponse, "description": "No trials found for the given criteria"},
        502: {"model": ErrorResponse, "description": "Upstream ClinicalTrials.gov API failure"},
        504: {"model": ErrorResponse, "description": "Upstream API timed out"},
    },
    tags=["Trials"],
    summary="Search clinical trials",
)
async def get_trials(
    condition: Optional[str] = Query(
        default=None,
        description="Disease or condition to search for (e.g. 'diabetes', 'lung cancer')",
        examples={"diabetes": {"value": "diabetes"}},
    ),
    location: Optional[str] = Query(
        default=None,
        description="City, state, or country filter (e.g. 'New York', 'California')",
        examples={"new_york": {"value": "New York"}},
    ),
    status: Optional[str] = Query(
        default=None,
        description=(
            "Comma-separated recruitment statuses to filter on. "
            "Valid values: RECRUITING, NOT_YET_RECRUITING, ACTIVE_NOT_RECRUITING, "
            "COMPLETED, TERMINATED, WITHDRAWN, SUSPENDED, ENROLLING_BY_INVITATION, UNKNOWN"
        ),
        examples={"recruiting": {"value": "RECRUITING"}},
    ),
    page_size: int = Query(
        default=20,
        ge=1,
        le=100,
        description="Number of trials to return (1–100)",
    ),
) -> TrialsResponse:
    """
    Query ClinicalTrials.gov and return a normalized list of clinical trials.

    At least one of **condition**, **location**, or **status** must be provided.

    ### Example
    ```
    GET /trials?condition=diabetes&location=New York&status=RECRUITING
    ```
    """
    # --- Validate that at least one search param is supplied ---
    if not condition and not location and not status:
        raise HTTPException(
            status_code=400,
            detail=(
                "At least one query parameter is required: "
                "'condition', 'location', or 'status'."
            ),
        )

    # --- Call external API ---
    try:
        trials: list[Trial] = await fetch_trials(
            condition=condition,
            location=location,
            status=status,
            page_size=page_size,
        )

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    except httpx.TimeoutException as exc:
        logger.error("ClinicalTrials.gov timed out: %s", exc)
        raise HTTPException(
            status_code=504,
            detail="ClinicalTrials.gov did not respond in time. Please try again.",
        ) from exc

    except httpx.HTTPStatusError as exc:
        logger.error(
            "ClinicalTrials.gov returned HTTP %s: %s",
            exc.response.status_code,
            exc.response.text[:200],
        )
        raise HTTPException(
            status_code=502,
            detail=(
                f"ClinicalTrials.gov returned an error "
                f"(HTTP {exc.response.status_code}). Please try again later."
            ),
        ) from exc

    except httpx.RequestError as exc:
        logger.error("Network error reaching ClinicalTrials.gov: %s", exc)
        raise HTTPException(
            status_code=502,
            detail="Could not reach ClinicalTrials.gov. Check your internet connection.",
        ) from exc

    # --- Handle empty results ---
    if not trials:
        raise HTTPException(
            status_code=404,
            detail=(
                "No clinical trials found for the given criteria. "
                "Try broadening your search."
            ),
        )

    logger.info("Returning %d trials to caller", len(trials))
    return TrialsResponse(total=len(trials), trials=trials)
