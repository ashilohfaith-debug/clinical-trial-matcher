"""
clinical_trials.py — ClinicalTrials.gov v2 API client and data-cleaning layer.

Responsibilities:
  • Build requests to the ClinicalTrials.gov v2 REST API
  • Parse the deeply-nested JSON response
  • Map raw fields → Trial contract objects
  • Raise descriptive exceptions on failure

This module is intentionally kept side-effect-free (no FastAPI concerns).
"""

import logging
from typing import List, Optional

import httpx

from models import Trial

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# ClinicalTrials.gov v2 API constants
# ---------------------------------------------------------------------------

CT_API_BASE = "https://clinicaltrials.gov/api/v2/studies"
DEFAULT_PAGE_SIZE = 20  # sane cap; callers can override
REQUEST_TIMEOUT = 15.0  # seconds


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------


async def fetch_trials(
    *,
    condition: Optional[str] = None,
    location: Optional[str] = None,
    status: Optional[str] = None,
    page_size: int = DEFAULT_PAGE_SIZE,
) -> List[Trial]:
    """
    Query ClinicalTrials.gov and return a list of cleaned Trial objects.

    Parameters
    ----------
    condition:  Disease / condition keyword (maps to ``query.cond``).
    location:   Geographic filter — city, state, or country (``query.locn``).
    status:     Comma-separated recruitment statuses to filter on
                (``filter.overallStatus``). E.g. ``"RECRUITING"``.
    page_size:  Maximum number of results to return (1–1000).

    Raises
    ------
    httpx.HTTPStatusError   – non-2xx response from ClinicalTrials.gov.
    httpx.RequestError      – network-level failure (timeout, DNS, etc.).
    ValueError              – called with no search parameters.
    """
    if not condition and not location and not status:
        raise ValueError(
            "At least one of 'condition', 'location', or 'status' must be provided."
        )

    params: dict = {
        "format": "json",
        "pageSize": min(max(page_size, 1), 1000),
        # Request only the fields we need — reduces payload size substantially
        "fields": (
            "NCTId,"
            "BriefTitle,"
            "OfficialTitle,"
            "OverallStatus,"
            "Condition,"
            "LocationFacility,"
            "LocationCity,"
            "LocationState,"
            "LocationCountry,"
            "EligibilityCriteria"
        ),
    }

    if condition:
        params["query.cond"] = condition
    if location:
        params["query.locn"] = location
    if status:
        # ClinicalTrials.gov accepts comma-separated status values
        params["filter.overallStatus"] = status

    logger.info("Calling ClinicalTrials.gov: %s params=%s", CT_API_BASE, params)

    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT) as client:
        response = await client.get(CT_API_BASE, params=params)
        response.raise_for_status()

    payload = response.json()
    raw_studies: list = payload.get("studies", [])

    logger.info("ClinicalTrials.gov returned %d raw studies", len(raw_studies))

    trials: List[Trial] = []
    for raw in raw_studies:
        trial = _parse_study(raw)
        if trial is not None:
            trials.append(trial)

    return trials


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------


def _parse_study(raw: dict) -> Optional[Trial]:
    """
    Convert a single raw ClinicalTrials.gov v2 study dict → Trial.

    Returns ``None`` if essential fields (id, title) are missing so the
    caller can skip malformed records instead of crashing.
    """
    try:
        proto = raw.get("protocolSection", {})

        # — Identification —
        id_module = proto.get("identificationModule", {})
        nct_id: str = id_module.get("nctId", "").strip()
        title: str = (
            id_module.get("briefTitle")
            or id_module.get("officialTitle")
            or ""
        ).strip()

        if not nct_id or not title:
            logger.debug("Skipping study with missing id/title: %s", raw)
            return None

        # — Status —
        status_module = proto.get("statusModule", {})
        status: str = status_module.get("overallStatus", "UNKNOWN").strip()

        # — Conditions —
        conditions_module = proto.get("conditionsModule", {})
        conditions_list: list = conditions_module.get("conditions", [])
        condition: str = conditions_list[0].strip() if conditions_list else "Not specified"

        # — Locations —
        contacts_module = proto.get("contactsLocationsModule", {})
        locations_list: list = contacts_module.get("locations", [])
        location: str = _format_location(locations_list)

        # — Eligibility —
        eligibility_module = proto.get("eligibilityModule", {})
        eligibility: str = (
            eligibility_module.get("eligibilityCriteria", "").strip()
            or "No eligibility criteria provided."
        )

        return Trial(
            id=nct_id,
            title=title,
            status=status,
            condition=condition,
            location=location,
            eligibility=eligibility,
        )

    except Exception as exc:  # noqa: BLE001
        logger.warning("Failed to parse study record: %s — %s", exc, raw)
        return None


def _format_location(locations: list) -> str:
    """
    Build a human-readable location string from the first available location.
    Falls back to 'Location not specified' when the list is empty.
    """
    if not locations:
        return "Location not specified"

    loc = locations[0]
    parts = [
        loc.get("city", ""),
        loc.get("state", ""),
        loc.get("country", ""),
    ]
    formatted = ", ".join(p for p in parts if p)
    return formatted if formatted else "Location not specified"
