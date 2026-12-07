"""
Authentication endpoints for KishanMitra Single-Role Architecture.
The platform has EXACTLY ONE USER ROLE: FARMER.
Every registered user is automatically and permanently a FARMER.
"""

import time
from collections import defaultdict, deque
from fastapi import APIRouter, Depends, HTTPException, Request, status
from backend.app.schemas.user import (
    FarmerRegister, UserLogin, TokenResponse, UserResponse, ProfileUpdate
)
from backend.app.services.auth_service import auth_service
from backend.app.services.location_service import location_service
from backend.app.security.deps import get_current_user
from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
import datetime

router = APIRouter(prefix="/auth", tags=["Farmer Authentication & Identity"])

# Sliding-window brute-force rate limiter on failed login attempts
_LOGIN_FAILURE_WINDOW_SEC = 300
_LOGIN_MAX_FAILURES = 15
_failed_login_attempts = defaultdict(deque)

def _check_login_rate_limit(key: str):
    now = time.monotonic()
    bucket = _failed_login_attempts[key]
    while bucket and (now - bucket[0]) > _LOGIN_FAILURE_WINDOW_SEC:
        bucket.popleft()
    if len(bucket) >= _LOGIN_MAX_FAILURES:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please wait 5 minutes before trying again.",
            headers={"Retry-After": str(_LOGIN_FAILURE_WINDOW_SEC)},
        )

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(data: FarmerRegister):
    """Registers a new user as a FARMER directly onto the platform."""
    return await auth_service.register_farmer(data)

@router.post("/register/farmer", response_model=UserResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
async def register_farmer_alias(data: FarmerRegister):
    """Backwards compatibility alias for farmer registration."""
    return await auth_service.register_farmer(data)

@router.post("/login", response_model=TokenResponse)
async def login(creds: UserLogin, request: Request):
    """Authenticates credentials with brute-force rate limiting and returns JWT tokens under FARMER role."""
    client_ip = request.client.host if request.client else "unknown"
    rate_key = f"{client_ip}:{creds.email.lower().strip()}"
    _check_login_rate_limit(rate_key)
    try:
        res = await auth_service.login(creds)
        _failed_login_attempts.pop(rate_key, None)
        return res
    except HTTPException as exc:
        if exc.status_code in (401, 403):
            _failed_login_attempts[rate_key].append(time.monotonic())
        raise

@router.get("/me", response_model=UserResponse)
async def get_me(user=Depends(get_current_user)):
    """Returns currently authenticated Farmer profile with resolved LGD location."""
    loc = location_service.resolve_user_location(user)
    return UserResponse(
        id=str(user["_id"]),
        email=user["email"],
        full_name=user.get("full_name", ""),
        name=user.get("full_name", ""),
        phone=user.get("phone"),
        role="FARMER",
        status=user.get("status", "ACTIVE"),
        language=user.get("language", "en"),
        state=loc["state"],
        state_code=loc["state_code"],
        district=loc["district"],
        district_code=loc["district_code"],
        block=loc["block"],
        village=loc["village"],
        country=loc["country"],
        latitude=loc["latitude"],
        longitude=loc["longitude"],
        location_complete=loc["location_complete"],
        pin_code=user.get("pin_code"),
        measurement_units=user.get("measurement_units", "acres_quintals"),
        notification_preferences=user.get("notification_preferences", {
            "sms_enabled": True,
            "email_enabled": True,
            "weather_alerts": True,
            "mandi_alerts": True,
            "quiet_hours_start": "22:00",
            "quiet_hours_end": "06:00"
        }),
        privacy_consent=user.get("privacy_consent", {
            "data_sharing_consented": True,
            "advisory_telemetry_agreed": True,
            "consent_date": user.get("created_at", datetime.datetime.now(datetime.timezone.utc).isoformat()[:10])
        }),
        primary_crops=user.get("primary_crops", []),
        created_at=user.get("created_at", ""),
        updated_at=user.get("updated_at", "")
    )

@router.put("/me", response_model=UserResponse)
async def update_profile(data: ProfileUpdate, user=Depends(get_current_user)):
    """Updates farmer profile, validated LGD location, language, units, and preferences."""
    users_col = get_collection(COLLECTIONS["USERS"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    
    update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
    if data.name and not data.full_name:
        update_dict["full_name"] = data.name

    # Validate location on backend whenever state or district fields are being updated
    location_fields_present = any(
        k in update_dict for k in ("state", "state_code", "district", "district_code")
    )
    if location_fields_present:
        eff_state = update_dict.get("state", user.get("state"))
        eff_state_code = update_dict.get("state_code")
        eff_district = update_dict.get("district", user.get("district"))
        eff_district_code = update_dict.get("district_code")
        eff_block = update_dict.get("block", user.get("block"))
        eff_village = update_dict.get("village", user.get("village"))

        # If state is changed and caller didn't explicitly send state_code, don't carry stale code
        validated_loc = location_service.validate_location(
            state=eff_state,
            state_code=eff_state_code,
            district=eff_district,
            district_code=eff_district_code,
            block=eff_block,
            village=eff_village,
            require_state_district=True,
        )
        update_dict.update({
            "state": validated_loc["state"],
            "state_code": validated_loc["state_code"],
            "district": validated_loc["district"],
            "district_code": validated_loc["district_code"],
            "block": validated_loc["block"],
            "village": validated_loc["village"],
            "country": validated_loc["country"],
            "latitude": validated_loc["latitude"],
            "longitude": validated_loc["longitude"],
        })
    elif "block" in update_dict or "village" in update_dict:
        if "block" in update_dict:
            update_dict["block"] = update_dict["block"].strip() or None
        if "village" in update_dict:
            update_dict["village"] = update_dict["village"].strip() or None

    update_dict["updated_at"] = now

    await users_col.update_one({"_id": user["_id"]}, {"$set": update_dict})
    updated_user = await users_col.find_one({"_id": user["_id"]})
    loc = location_service.resolve_user_location(updated_user)

    return UserResponse(
        id=str(updated_user["_id"]),
        email=updated_user["email"],
        full_name=updated_user.get("full_name", ""),
        name=updated_user.get("full_name", ""),
        phone=updated_user.get("phone"),
        role="FARMER",
        status=updated_user.get("status", "ACTIVE"),
        language=updated_user.get("language", "en"),
        state=loc["state"],
        state_code=loc["state_code"],
        district=loc["district"],
        district_code=loc["district_code"],
        block=loc["block"],
        village=loc["village"],
        country=loc["country"],
        latitude=loc["latitude"],
        longitude=loc["longitude"],
        location_complete=loc["location_complete"],
        pin_code=updated_user.get("pin_code"),
        measurement_units=updated_user.get("measurement_units", "acres_quintals"),
        notification_preferences=updated_user.get("notification_preferences"),
        privacy_consent=updated_user.get("privacy_consent"),
        primary_crops=updated_user.get("primary_crops", []),
        created_at=updated_user.get("created_at", ""),
        updated_at=now
    )

@router.get("/me/export")
async def export_personal_data(user=Depends(get_current_user)):
    """Exports all farmer personal data across farms, crops, transactions, and scans."""
    farmer_id = str(user["_id"])
    farms_col = get_collection(COLLECTIONS["FARMS"])
    txn_col = get_collection("farm_transactions")
    doc_col = get_collection("ocr_documents")
    
    farms = await farms_col.find({"farmer_id": farmer_id}).to_list()
    txns = await txn_col.find({"farmer_id": farmer_id}).to_list()
    docs = await doc_col.find({"farmer_id": farmer_id}).to_list()
    
    export_dict = {
        "export_metadata": {
            "farmer_id": farmer_id,
            "exported_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
            "format": "JSON_FULL_ARCHIVE",
            "compliance": "Farmer Data Sovereignty & Portability"
        },
        "export_timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "profile": {
            "email": user["email"],
            "full_name": user.get("full_name"),
            "phone": user.get("phone"),
            "state": user.get("state"),
            "state_code": user.get("state_code"),
            "district": user.get("district"),
            "district_code": user.get("district_code"),
            "block": user.get("block"),
            "village": user.get("village"),
            "country": user.get("country", "India")
        },
        "user_profile": {
            "email": user["email"],
            "full_name": user.get("full_name"),
            "phone": user.get("phone"),
            "state": user.get("state"),
            "state_code": user.get("state_code"),
            "district": user.get("district"),
            "district_code": user.get("district_code"),
            "block": user.get("block"),
            "village": user.get("village"),
            "country": user.get("country", "India")
        },
        "farms_registered": farms,
        "financial_transactions": txns,
        "farm_transactions": txns,
        "documents": docs,
        "ocr_documents": docs
    }
    return export_dict

@router.delete("/me")
async def delete_account_and_purge_data(user=Depends(get_current_user)):
    """Purges farmer account and private records with audit event logging."""
    farmer_id = str(user["_id"])
    users_col = get_collection(COLLECTIONS["USERS"])
    farms_col = get_collection(COLLECTIONS["FARMS"])
    audit_col = get_collection(COLLECTIONS["AUDIT_LOGS"])
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    
    # Log audit event
    await audit_col.insert_one({
        "event_type": "ACCOUNT_PURGED",
        "farmer_id": farmer_id,
        "email": user["email"],
        "timestamp": now,
        "status": "PURGED_BY_USER_REQUEST"
    })
    
    # Purge records
    await farms_col.delete_many({"farmer_id": farmer_id})
    await users_col.delete_one({"_id": user["_id"]})
    
    return {
        "success": True,
        "message": f"Account for {user['email']} and associated farm records have been permanently purged.",
        "purged_at": now
    }
