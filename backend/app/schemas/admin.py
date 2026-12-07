from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class ProviderStatusItem(BaseModel):
    provider_id: str
    name: str
    category: str  # Weather, Mandi, Satellite, LLM, Storage, Database
    is_configured: bool
    status: str  # CONNECTED, CONFIGURATION_REQUIRED, SERVICE_TEMPORARILY_UNAVAILABLE, STALE_DATA
    last_checked: str
    last_error: Optional[str] = None
    doc_url: str
    setup_guide: str

class AuditLogEntry(BaseModel):
    id: str
    timestamp: str
    user_id: Optional[str] = None
    user_email: Optional[str] = None
    user_role: Optional[str] = None
    action: str
    resource: str
    ip_address: Optional[str] = None
    status: str  # SUCCESS, FAILURE, FORBIDDEN
    details: Optional[Dict[str, Any]] = None

class SystemHealthResponse(BaseModel):
    status: str  # HEALTHY, DEGRADED, CRITICAL
    version: str = "1.0.0"
    uptime_seconds: float
    database: Dict[str, Any]
    redis_cache: Dict[str, Any]
    ai_engine: Dict[str, Any]
    background_workers: Dict[str, Any]
    active_connections: int

class UserApprovalDecision(BaseModel):
    user_id: str
    decision: str  # APPROVE, REJECT
    reason: Optional[str] = None

class ModelApprovalDecision(BaseModel):
    promotion_id: str
    decision: str  # APPROVE_FOR_PRODUCTION, REJECT
    notes: Optional[str] = None
