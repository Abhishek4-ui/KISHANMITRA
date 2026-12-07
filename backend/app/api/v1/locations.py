"""
Public All-India LGD Location Endpoints (States, Districts, Blocks/Tehsils).
Publicly accessible so Farmer Signup can dynamically load authoritative
28 States + 8 Union Territories and 790 official Indian districts.
"""

from typing import Optional
from fastapi import APIRouter, Query
from backend.app.services.location_service import location_service

router = APIRouter(prefix="/locations", tags=["India LGD Locations"])


@router.get("/states")
async def get_states(q: Optional[str] = Query(default=None, description="Optional English or Hindi search filter")):
    """Returns all 28 Indian States and 8 Union Territories (36 total) with Hindi names and LGD codes."""
    states = location_service.list_states(query=q)
    return {
        "country": "India",
        "total": len(states),
        "states_count": sum(1 for s in states if s["entity_type"].lower() == "state"),
        "union_territories_count": sum(1 for s in states if "union" in s["entity_type"].lower()),
        "states": states,
    }


@router.get("/districts")
async def get_districts(
    state_code: Optional[str] = Query(default=None, description="Official State LGD code (e.g. 6, 10, 27)"),
    state: Optional[str] = Query(default=None, description="Official State/UT name (e.g. Bihar, Haryana)"),
    q: Optional[str] = Query(default=None, description="Optional district search filter"),
):
    """Returns only the districts belonging to the selected State or Union Territory."""
    state_obj, districts = location_service.list_districts(state_code=state_code, state=state, query=q)
    return {
        "state_code": state_obj["state_code"],
        "state": state_obj["name"],
        "state_hi": state_obj["name_hi"],
        "entity_type": state_obj["entity_type"],
        "total": len(districts),
        "districts": districts,
    }


@router.get("/blocks")
async def get_blocks(
    district_code: Optional[str] = Query(default=None, description="Official District LGD code"),
    state_code: Optional[str] = Query(default=None, description="Official State LGD code"),
    state: Optional[str] = Query(default=None, description="Official State/UT name"),
    district: Optional[str] = Query(default=None, description="Official District name"),
):
    """Returns verified Blocks/Tehsils for the selected District when supported by the dataset."""
    return location_service.list_blocks(
        district_code=district_code,
        state_code=state_code,
        state=state,
        district=district,
    )


@router.get("/resolve")
async def resolve_location(
    state: Optional[str] = Query(default=None),
    state_code: Optional[str] = Query(default=None),
    district: Optional[str] = Query(default=None),
    district_code: Optional[str] = Query(default=None),
):
    """Validates and resolves a State/District pair to canonical LGD codes and coordinates."""
    return location_service.validate_location(
        state=state,
        state_code=state_code,
        district=district,
        district_code=district_code,
        require_state_district=bool(district or district_code),
    )
