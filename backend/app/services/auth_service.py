"""
KishanMitra Authentication & Identity Service.
Enforces the strict rule of EXACTLY THREE ROLES: FARMER, RESEARCHER, ADMIN.
- FARMER can register directly.
- RESEARCHER registers as an application that requires Admin approval before login.
- ADMIN can only be bootstrapped securely using ADMIN_BOOTSTRAP_SECRET.
"""

import asyncio
import uuid
import datetime
from typing import Dict, Any, Optional
from fastapi import HTTPException, status

from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.core.security import (
    hash_password, verify_password, password_needs_rehash,
    create_access_token, create_refresh_token
)
from backend.app.schemas.user import (
    FarmerRegister, ResearcherApplication, UserLogin, AdminBootstrap,
    UserRole, UserStatus, TokenResponse, UserResponse
)
from backend.app.services.location_service import location_service
from backend.app.config.settings import settings

class AuthService:
    """Manages identity, registration workflows, and JWT session tokens."""

    async def register_farmer(self, data: FarmerRegister) -> UserResponse:
        users_col = get_collection(COLLECTIONS["USERS"])
        existing = await users_col.find_one({"email": data.email.lower()})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="A user with this email address is already registered."
            )

        # Strictly validate State + District against official India LGD master on backend
        validated_loc = location_service.validate_location(
            state=data.state,
            state_code=data.state_code,
            district=data.district,
            district_code=data.district_code,
            block=data.block,
            village=data.village,
            require_state_district=True,
        )

        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        user_id = f"FARMER-{uuid.uuid4().hex[:10]}"

        user_doc = {
            "_id": user_id,
            "email": data.email.lower(),
            "hashed_password": hash_password(data.password),
            "full_name": data.full_name,
            "phone": data.phone,
            "role": UserRole.FARMER.value,
            "status": UserStatus.ACTIVE.value,  # Farmers are active immediately
            "language": data.language,
            "state": validated_loc["state"],
            "state_code": validated_loc["state_code"],
            "district": validated_loc["district"],
            "district_code": validated_loc["district_code"],
            "block": validated_loc["block"],
            "village": validated_loc["village"],
            "country": validated_loc["country"],
            "latitude": validated_loc["latitude"],
            "longitude": validated_loc["longitude"],
            "pin_code": data.pin_code,
            "primary_crops": data.primary_crops,
            "created_at": now,
            "updated_at": now
        }

        await users_col.insert_one(user_doc)
        return UserResponse(
            id=user_id,
            email=user_doc["email"],
            full_name=user_doc["full_name"],
            phone=user_doc["phone"],
            role=UserRole.FARMER,
            status=UserStatus.ACTIVE,
            language=user_doc["language"],
            state=user_doc["state"],
            state_code=user_doc["state_code"],
            district=user_doc["district"],
            district_code=user_doc["district_code"],
            block=user_doc["block"],
            village=user_doc["village"],
            country=user_doc["country"],
            latitude=user_doc["latitude"],
            longitude=user_doc["longitude"],
            location_complete=True,
            pin_code=user_doc["pin_code"],
            primary_crops=user_doc["primary_crops"],
            created_at=now,
            updated_at=now
        )

    async def apply_researcher(self, data: ResearcherApplication) -> UserResponse:
        users_col = get_collection(COLLECTIONS["USERS"])
        existing = await users_col.find_one({"email": data.email.lower()})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="An application or account with this email already exists."
            )

        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        user_id = f"RES-{uuid.uuid4().hex[:10]}"

        user_doc = {
            "_id": user_id,
            "email": data.email.lower(),
            "hashed_password": hash_password(data.password),
            "full_name": data.full_name,
            "phone": data.phone,
            "role": UserRole.RESEARCHER.value,
            "status": UserStatus.PENDING_APPROVAL.value,  # Researchers require Admin review
            "language": data.language,
            "state": data.state,
            "district": data.district,
            "institution": data.institution,
            "designation": data.designation,
            "research_focus": data.research_focus,
            "reason": data.reason,
            "id_card_url": data.id_card_url,
            "publications_url": data.publications_url,
            "created_at": now,
            "updated_at": now
        }

        await users_col.insert_one(user_doc)

        # Also log in researcher_applications
        apps_col = get_collection(COLLECTIONS["RESEARCHER_APPLICATIONS"])
        await apps_col.insert_one({
            "_id": f"APP-{uuid.uuid4().hex[:8]}",
            "user_id": user_id,
            "email": data.email.lower(),
            "institution": data.institution,
            "research_focus": data.research_focus,
            "status": "PENDING_REVIEW",
            "applied_at": now
        })

        return UserResponse(
            id=user_id,
            email=user_doc["email"],
            full_name=user_doc["full_name"],
            phone=user_doc["phone"],
            role=UserRole.RESEARCHER,
            status=UserStatus.PENDING_APPROVAL,
            language=user_doc["language"],
            state=user_doc["state"],
            district=user_doc["district"],
            institution=user_doc["institution"],
            research_focus=user_doc["research_focus"],
            created_at=now,
            updated_at=now
        )

    async def bootstrap_admin(self, data: AdminBootstrap) -> UserResponse:
        # Enforce bootstrap secret
        if data.bootstrap_secret != settings.ADMIN_BOOTSTRAP_SECRET:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid Admin Bootstrap Secret. Unauthorized."
            )

        users_col = get_collection(COLLECTIONS["USERS"])
        existing = await users_col.find_one({"email": data.email.lower()})
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        if existing:
            # Upgrade or ensure active admin
            await users_col.update_one(
                {"email": data.email.lower()},
                {"$set": {
                    "role": UserRole.ADMIN.value,
                    "status": UserStatus.ACTIVE.value,
                    "hashed_password": hash_password(data.password),
                    "full_name": data.full_name,
                    "updated_at": now
                }}
            )
            user_id = str(existing["_id"])
        else:
            user_id = f"ADMIN-{uuid.uuid4().hex[:8]}"
            admin_doc = {
                "_id": user_id,
                "email": data.email.lower(),
                "hashed_password": hash_password(data.password),
                "full_name": data.full_name,
                "role": UserRole.ADMIN.value,
                "status": UserStatus.ACTIVE.value,
                "language": "en",
                "created_at": now,
                "updated_at": now
            }
            await users_col.insert_one(admin_doc)

        return UserResponse(
            id=user_id,
            email=data.email.lower(),
            full_name=data.full_name,
            role=UserRole.ADMIN,
            status=UserStatus.ACTIVE,
            language="en",
            created_at=now,
            updated_at=now
        )

    async def login(self, creds: UserLogin) -> TokenResponse:
        users_col = get_collection(COLLECTIONS["USERS"])
        user = await users_col.find_one({"email": creds.email.lower()})

        stored_hash = user.get("hashed_password", "") if user else ""
        is_valid = bool(user) and await asyncio.to_thread(verify_password, creds.password, stored_hash)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password."
            )

        # Transparently re-hash older 12-round hashes to 10 rounds in background for 4x faster subsequent logins
        if password_needs_rehash(stored_hash):
            async def _rehash_async(uid, raw_pwd):
                try:
                    new_hash = await asyncio.to_thread(hash_password, raw_pwd)
                    await users_col.update_one({"_id": uid}, {"$set": {"hashed_password": new_hash}})
                except Exception:
                    pass
            asyncio.create_task(_rehash_async(user["_id"], creds.password))

        # Check account status
        user_status = user.get("status", UserStatus.ACTIVE.value)
        if user_status == UserStatus.PENDING_APPROVAL.value:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your Researcher application is currently pending Admin review. You will be notified upon verification."
            )
        elif user_status in [UserStatus.SUSPENDED.value, UserStatus.REJECTED.value]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"This account has been {user_status.lower()}. Please contact support."
            )

        token_data = {
            "sub": str(user["_id"]),
            "email": user["email"],
            "role": UserRole.FARMER.value,
            "name": user.get("full_name", "")
        }

        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token(token_data)
        resolved_loc = location_service.resolve_user_location(user)

        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            role=UserRole.FARMER,
            user_id=str(user["_id"]),
            full_name=user.get("full_name", ""),
            email=user["email"],
            language=user.get("language", "en"),
            state=resolved_loc["state"],
            state_code=resolved_loc["state_code"],
            district=resolved_loc["district"],
            district_code=resolved_loc["district_code"],
            block=resolved_loc["block"],
            village=resolved_loc["village"],
            country=resolved_loc["country"],
            latitude=resolved_loc["latitude"],
            longitude=resolved_loc["longitude"],
            location_complete=resolved_loc["location_complete"],
        )

auth_service = AuthService()
