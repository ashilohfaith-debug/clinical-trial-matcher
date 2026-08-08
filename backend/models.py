"""
models.py — Pydantic schemas for Clinical Trial Matcher backend.

These models define the canonical JSON contract that all consumers
(frontend, AI-engine, mock data) MUST adhere to.
"""

from typing import List, Optional
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# Core contract — every teammate depends on this exact shape
# ---------------------------------------------------------------------------

class Trial(BaseModel):
    """A single clinical trial in the canonical contract format."""

    id: str = Field(
        ...,
        description="ClinicalTrials.gov NCT identifier (e.g. NCT04280705)",
        examples=["NCT04280705"],
    )
    title: str = Field(
        ...,
        description="Official/brief title of the study",
    )
    status: str = Field(
        ...,
        description="Overall recruitment status from ClinicalTrials.gov",
        examples=["RECRUITING", "COMPLETED", "NOT_YET_RECRUITING"],
    )
    condition: str = Field(
        ...,
        description="Primary condition or disease under study (first listed)",
    )
    location: str = Field(
        ...,
        description="Human-readable location string (city, state, country)",
    )
    eligibility: str = Field(
        ...,
        description="Raw free-text eligibility criteria as provided by the sponsor",
    )


# ---------------------------------------------------------------------------
# Response wrappers
# ---------------------------------------------------------------------------

class TrialsResponse(BaseModel):
    """Envelope returned by GET /trials."""

    total: int = Field(..., description="Total number of trials in this response")
    trials: List[Trial]


class ErrorResponse(BaseModel):
    """Envelope returned on errors."""

    detail: str
    code: Optional[str] = None
