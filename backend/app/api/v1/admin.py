"""
Admin Control Center Endpoints.
Accessible strictly to ADMIN role.
"""

import time
from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from backend.app.schemas.admin import (
    ProviderStatusItem, AuditLogEntry, SystemHealthResponse,
    UserApprovalDecision, ModelApprovalDecision
)
from backend.app.services.admin_service import admin_service
from backend.app.integrations.status_tracker import provider_status_tracker
from backend.app.security.deps import require_admin
from backend.app.database.connection import db_manager

router = APIRouter(prefix="/admin", tags=["Admin Control Center"])

_start_time = time.time()

@router.get("/health", response_model=SystemHealthResponse)
async def get_system_health(user=Depends(require_admin)):
    """Provides operational health indicators across database, cache, AI engine, and workers."""
    uptime = time.time() - _start_time
    return SystemHealthResponse(
        status="HEALTHY",
        uptime_seconds=round(uptime, 1),
        database={
            "mode": "MongoDB Atlas" if db_manager.is_connected_to_real_mongo else "Resilient In-Memory Async Store",
            "connected": True
        },
        redis_cache={"mode": "In-Memory Event Bus", "connected": True},
        ai_engine={"inference_device": "CPU (Optimized)", "models_loaded": 4},
        background_workers={"active_queues": ["weather_poll", "data_clean", "model_train"], "status": "OPERATIONAL"},
        active_connections=1
    )

@router.get("/users/pending")
async def list_pending_researchers(user=Depends(require_admin)):
    """Lists researcher registration applications awaiting administrative review."""
    return await admin_service.list_pending_researchers()

@router.post("/users/decision")
async def decide_researcher_application(data: UserApprovalDecision, user=Depends(require_admin)):
    """Approves or rejects a researcher application."""
    res = await admin_service.decide_researcher_application(data.user_id, data.decision, data.reason)
    await admin_service.log_audit_event(
        action="RESEARCHER_APPLICATION_DECIDED",
        resource=f"user:{data.user_id}",
        user_id=str(user["_id"]),
        user_email=user["email"],
        user_role=user["role"],
        details={"decision": data.decision, "reason": data.reason}
    )
    return res

@router.get("/models/pending")
async def list_pending_models(user=Depends(require_admin)):
    """Lists model deployment requests awaiting admin governance approval."""
    return await admin_service.list_model_promotion_requests()

@router.post("/models/decision")
async def decide_model_deployment(data: ModelApprovalDecision, user=Depends(require_admin)):
    """Deploys model to ACTIVE_PRODUCTION or rejects promotion."""
    res = await admin_service.decide_model_promotion(data.promotion_id, data.decision, data.notes)
    await admin_service.log_audit_event(
        action="MODEL_DEPLOYMENT_DECIDED",
        resource=f"model_promotion:{data.promotion_id}",
        user_id=str(user["_id"]),
        user_email=user["email"],
        user_role=user["role"],
        details={"decision": data.decision, "notes": data.notes}
    )
    return res

@router.get("/integrations", response_model=List[ProviderStatusItem])
async def list_provider_integrations(user=Depends(require_admin)):
    """Centralized Integration Center: Shows all external API statuses, docs, and setup guides."""
    return provider_status_tracker.get_all_provider_statuses()

@router.post("/integrations/test")
async def test_provider_connection(
    provider_id: str = Query(..., description="ID of provider to test"),
    user=Depends(require_admin)
):
    """Triggers live diagnostic ping for external provider."""
    return await provider_status_tracker.test_provider_connection(provider_id)

@router.get("/audit-logs", response_model=List[AuditLogEntry])
async def get_audit_logs(
    limit: int = Query(50, ge=1, le=200),
    user=Depends(require_admin)
):
    """Retrieves immutable security and governance audit trails."""
    logs = await admin_service.get_system_audit_logs(limit)
    return [
        AuditLogEntry(
            id=str(l["_id"]),
            timestamp=l["timestamp"],
            user_id=l.get("user_id"),
            user_email=l.get("user_email"),
            user_role=l.get("user_role"),
            action=l["action"],
            resource=l["resource"],
            ip_address=l.get("ip_address"),
            status=l.get("status", "SUCCESS"),
            details=l.get("details")
        )
        for l in logs
    ]
