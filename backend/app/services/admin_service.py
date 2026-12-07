"""
KishanMitra Admin Control Center Service.
Manages user approval workflows, model registry deployments, audit logs, and system health.
"""

import uuid
import datetime
from typing import Dict, Any, List, Optional
from fastapi import HTTPException

from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.schemas.user import UserRole, UserStatus
from backend.app.integrations.status_tracker import provider_status_tracker
from ai_engine.registry.model_registry import model_registry_service

class AdminControlService:
    """Enterprise governance and platform operations."""

    async def log_audit_event(
        self,
        action: str,
        resource: str,
        user_id: Optional[str] = None,
        user_email: Optional[str] = None,
        user_role: Optional[str] = None,
        status: str = "SUCCESS",
        details: Optional[Dict[str, Any]] = None,
        ip_address: Optional[str] = None
    ):
        audit_col = get_collection(COLLECTIONS["AUDIT_LOGS"])
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        log_doc = {
            "_id": f"AUDIT-{uuid.uuid4().hex[:12]}",
            "timestamp": now,
            "action": action,
            "resource": resource,
            "user_id": user_id,
            "user_email": user_email,
            "user_role": user_role,
            "status": status,
            "details": details or {},
            "ip_address": ip_address
        }
        await audit_col.insert_one(log_doc)

    async def list_pending_researchers(self) -> List[Dict[str, Any]]:
        users_col = get_collection(COLLECTIONS["USERS"])
        cursor = users_col.find({
            "role": UserRole.RESEARCHER.value,
            "status": UserStatus.PENDING_APPROVAL.value
        })
        return await cursor.to_list()

    async def decide_researcher_application(self, user_id: str, decision: str, reason: Optional[str] = None):
        users_col = get_collection(COLLECTIONS["USERS"])
        new_status = UserStatus.ACTIVE.value if decision.upper() == "APPROVE" else UserStatus.REJECTED.value
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        res = await users_col.update_one(
            {"_id": user_id, "role": UserRole.RESEARCHER.value},
            {"$set": {
                "status": new_status,
                "admin_decision_reason": reason,
                "reviewed_at": now
            }}
        )

        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Researcher application not found.")

        # Update application document
        apps_col = get_collection(COLLECTIONS["RESEARCHER_APPLICATIONS"])
        await apps_col.update_one(
            {"user_id": user_id},
            {"$set": {
                "status": "APPROVED" if new_status == UserStatus.ACTIVE.value else "REJECTED",
                "reviewed_at": now
            }}
        )

        return {"status": "SUCCESS", "message": f"Researcher application status updated to {new_status}."}

    async def list_model_promotion_requests(self) -> List[Dict[str, Any]]:
        promo_col = get_collection(COLLECTIONS["MODEL_APPROVALS"])
        cursor = promo_col.find()
        return await cursor.to_list()

    async def decide_model_promotion(self, promo_id: str, decision: str, notes: Optional[str] = None):
        promo_col = get_collection(COLLECTIONS["MODEL_APPROVALS"])
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        new_status = "DEPLOYED_PRODUCTION" if decision.upper() in ["APPROVE", "APPROVE_FOR_PRODUCTION"] else "REJECTED"

        req = await promo_col.find_one({"_id": promo_id})
        if not req:
            raise HTTPException(status_code=404, detail="Model promotion request not found.")

        await promo_col.update_one(
            {"_id": promo_id},
            {"$set": {
                "status": new_status,
                "admin_feedback": notes,
                "decided_at": now
            }}
        )

        if new_status == "DEPLOYED_PRODUCTION":
            model_registry_service.approve_model_for_production(req.get("model_name", "MOD-NEW"), notes)

        return {"status": "SUCCESS", "message": f"Model promotion {new_status}."}

    async def get_system_audit_logs(self, limit: int = 50) -> List[Dict[str, Any]]:
        audit_col = get_collection(COLLECTIONS["AUDIT_LOGS"])
        cursor = audit_col.find().sort("timestamp", -1).limit(limit)
        return await cursor.to_list()

admin_service = AdminControlService()
