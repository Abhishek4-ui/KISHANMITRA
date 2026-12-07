"""
Security dependencies for KishanMitra Single-Role Unified Platform.
Every registered user is a FARMER.
Guarantees tenant isolation so farmers only access their own private farm, dataset, and research records.
"""

from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from backend.app.core.security import decode_token
from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.schemas.user import UserRole, UserStatus

security_scheme = HTTPBearer(auto_error=False)

async def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security_scheme)):
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is missing. Please log in as Farmer."
        )

    token = credentials.credentials
    try:
        payload = decode_token(token)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token claims."
        )

    users_col = get_collection(COLLECTIONS["USERS"])
    user = await users_col.find_one({"_id": user_id})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User associated with token no longer exists."
        )

    if user.get("status") in [UserStatus.SUSPENDED.value, UserStatus.REJECTED.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is deactivated."
        )

    # Ensure role is always FARMER
    user["role"] = UserRole.FARMER.value
    return user

def require_role(allowed_role: UserRole = UserRole.FARMER):
    """Enforces authentication; all platform users operate under the single FARMER role."""
    async def role_checker(user=Depends(get_current_user)):
        return user
    return role_checker

require_farmer = require_role(UserRole.FARMER)
require_researcher = require_farmer

async def require_admin(user=Depends(get_current_user)):
    """Restricts internal administrative routes from regular Farmer accounts (HTTP 403)."""
    from backend.app.config.settings import settings
    is_root_admin = (
        str(user.get("_id", "")) == "ADMIN-ROOT-001"
        or (user.get("email", "").lower() == settings.ADMIN_EMAIL.lower() and settings.ADMIN_EMAIL)
    )
    if not is_root_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: internal administrative endpoints are restricted on the Farmer-only platform."
        )
    return user
