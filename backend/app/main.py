"""
KishanMitra Enterprise Agriculture Intelligence Platform.
Main FastAPI Application Entrypoint.
Developer: Abhishek Kumar | Country: India
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from backend.app.config.settings import settings
from backend.app.database.connection import db_manager, get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.core.security import hash_password
from backend.app.schemas.user import UserRole, UserStatus

# Router Imports
from backend.app.api.v1.auth import router as auth_router
from backend.app.api.v1.farms import router as farms_router
from backend.app.api.v1.ai_doctor import router as doctor_router
from backend.app.api.v1.intelligence import router as intelligence_router
from backend.app.api.v1.weather import router as weather_router
from backend.app.api.v1.satellite import router as satellite_router
from backend.app.api.v1.market import router as market_router
from backend.app.api.v1.research import router as research_router
from backend.app.api.v1.admin import router as admin_router
from backend.app.api.v1.marketplace import router as marketplace_router
from backend.app.api.v1.assistant import router as assistant_router
from backend.app.api.v1.allied import router as allied_router
from backend.app.api.v1.reports import router as reports_router
from backend.app.api.v1.locations import router as locations_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("kishanmitra.main")

class ConnectionManager:
    """Manages active WebSockets for real-time dashboard events."""
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                pass

ws_manager = ConnectionManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Validate critical security config in production
    logger.info(f"Initializing KishanMitra platform services (env={settings.APP_ENV})...")
    if settings.APP_ENV.lower() == "production" and (not settings.APP_SECRET_KEY or len(settings.APP_SECRET_KEY) < 16):
        logger.warning("APP_SECRET_KEY is missing or shorter than 16 characters — configure a strong 32+ char secret in production!")

    # Connect database & ensure safe idempotent indexes
    await db_manager.connect()
    await db_manager.ensure_indexes()

    # Bootstrap default Admin account only when ADMIN_PASSWORD is explicitly configured
    if settings.ADMIN_EMAIL and settings.ADMIN_PASSWORD:
        users_col = get_collection(COLLECTIONS["USERS"])
        existing_admin = await users_col.find_one({"email": settings.ADMIN_EMAIL.lower()})
        if not existing_admin:
            admin_doc = {
                "_id": "ADMIN-ROOT-001",
                "email": settings.ADMIN_EMAIL.lower(),
                "hashed_password": hash_password(settings.ADMIN_PASSWORD),
                "full_name": settings.ADMIN_NAME,
                "role": UserRole.ADMIN.value,
                "status": UserStatus.ACTIVE.value,
                "language": "en",
                "created_at": "2026-11-25T00:00:00Z",
                "updated_at": "2026-11-25T00:00:00Z"
            }
            await users_col.insert_one(admin_doc)
            logger.info(f"System Admin account provisioned: {settings.ADMIN_EMAIL}")

    yield

    # Shutdown
    logger.info("Closing platform connections...")
    await db_manager.close()

app = FastAPI(
    title=settings.APP_NAME,
    description="Enterprise-Grade AI/ML Agriculture Intelligence, Smart Farming & Research Platform.",
    version="1.0.0",
    lifespan=lifespan
)

# Security Headers Middleware
@app.middleware("http")
async def add_security_headers(request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    response.headers.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)")
    return response

# CORS Middleware (explicit configured origins, never wildcard '*' with credentials)
cors_list = settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else []
allowed_origins = list(dict.fromkeys([
    o for o in [*cors_list, settings.FRONTEND_URL] if o
]))
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API v1 Routers
prefix = settings.API_V1_PREFIX
app.include_router(auth_router, prefix=prefix)
app.include_router(farms_router, prefix=prefix)
app.include_router(doctor_router, prefix=prefix)
app.include_router(intelligence_router, prefix=prefix)
app.include_router(weather_router, prefix=prefix)
app.include_router(satellite_router, prefix=prefix)
app.include_router(market_router, prefix=prefix)
app.include_router(research_router, prefix=prefix)
app.include_router(admin_router, prefix=prefix)
app.include_router(marketplace_router, prefix=prefix)
app.include_router(assistant_router, prefix=prefix)
app.include_router(allied_router, prefix=prefix)
app.include_router(reports_router, prefix=prefix)
app.include_router(locations_router, prefix=prefix)

@app.get("/")
async def root():
    return {
        "platform": settings.APP_NAME,
        "tagline": "Smart Farming. Intelligent Decisions. Better Harvests.",
        "developer": "Abhishek Kumar",
        "country": "India",
        "version": "1.0.0",
        "role_model": "EXACTLY_ONE_ROLE_FARMER",
        "features_supported": 50,
        "status": "OPERATIONAL",
        "api_docs": "/docs"
    }

@app.get("/health")
@app.get("/api/v1/health")
async def health_check():
    return {
        "status": "HEALTHY",
        "environment": settings.APP_ENV,
        "database_connected": db_manager.is_connected_to_real_mongo or settings.DATABASE_MOCK_FALLBACK,
        "database_mode": "MongoDB Atlas" if db_manager.is_connected_to_real_mongo else "Resilient In-Memory Store",
        "roles_supported": ["FARMER"],
        "total_integrated_features": 50
    }

@app.get("/ready")
@app.get("/api/v1/ready")
async def readiness_check():
    """Strict production readiness probe (returns 503 if MongoDB Atlas is disconnected when fallback is disabled)."""
    if not db_manager.is_connected_to_real_mongo and not settings.DATABASE_MOCK_FALLBACK:
        return JSONResponse(
            status_code=503,
            content={"status": "NOT_READY", "reason": "MongoDB Atlas unavailable"}
        )
    return {
        "status": "READY",
        "database_mode": "MongoDB Atlas" if db_manager.is_connected_to_real_mongo else "In-Memory Fallback",
        "environment": settings.APP_ENV
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await websocket.send_json({"type": "PONG", "payload": data})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
