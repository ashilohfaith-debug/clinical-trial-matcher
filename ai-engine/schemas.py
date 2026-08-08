"""
Schemas and JSON contract definitions for Clinical Trial Matcher.
"""
from typing import List, Optional, Any, Union, Dict
from pydantic import BaseModel, Field, ConfigDict


DISCLAIMER_TEXT = (
    "This match score and analysis is intended for informational and clinical decision support only. "
    "Final eligibility determination requires formal evaluation by a qualified clinician."
)


class PatientProfile(BaseModel):
    """Exact Patient JSON contract shape."""
    model_config = ConfigDict(extra="ignore")

    age: Optional[int] = None
    condition: Optional[str] = None
    stage: Optional[str] = None
    biomarker: Optional[str] = None
    ecog: Optional[int] = None
    previous_treatments: Optional[List[str]] = Field(default_factory=list)


class Criterion(BaseModel):
    """Structured criterion extracted from trial text."""
    name: str
    field: str
    type: str  # "inclusion" or "exclusion"
    operator: str  # ">=", "<=", "==", "!=", "contains", "not_contains", "in", "not_in"
    value: Union[int, float, str, List[str]]


class TrialCriteria(BaseModel):
    """Structured criteria parsed from trial text."""
    trial_id: str = "NCT123456"
    inclusion: List[Criterion] = Field(default_factory=list)
    exclusion: List[Criterion] = Field(default_factory=list)


class CriterionMatchDetail(BaseModel):
    """Result for a single criterion evaluation."""
    name: str
    status: str  # "match", "no_match", "needs_review"
    patient_value: str
    required: str


class MatchResultContract(BaseModel):
    """Exact Output JSON contract shape."""
    trial_id: str
    score: int
    status: str  # "potential_match", "no_match", "needs_review"
    disclaimer: str = DISCLAIMER_TEXT
    criteria: List[CriterionMatchDetail]
