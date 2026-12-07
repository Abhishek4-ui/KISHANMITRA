import json
import os
from typing import List, Union
from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    # App Meta
    APP_NAME: str = "KishanMitra"
    APP_ENV: str = "production"
    APP_DEBUG: bool = False
    APP_SECRET_KEY: str = ""
    API_V1_PREFIX: str = "/api/v1"
    
    # Token Expirations
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # URLs and CORS
    FRONTEND_URL: str = "http://localhost:5173"
    BACKEND_URL: str = "http://localhost:8000"
    CORS_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://localhost:8000"
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def _parse_cors_origins(cls, v):
        if isinstance(v, list):
            return [str(o).strip().rstrip("/") for o in v if str(o).strip()]
        if isinstance(v, str):
            raw = v.strip()
            if not raw:
                return []
            if raw.startswith("["):
                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, list):
                        return [str(o).strip().rstrip("/") for o in parsed if str(o).strip()]
                except Exception:
                    pass
            return [item.strip().rstrip("/") for item in raw.split(",") if item.strip()]
        return v

    @field_validator("FRONTEND_URL", "BACKEND_URL", mode="before")
    @classmethod
    def _strip_trailing_slash(cls, v):
        if isinstance(v, str):
            return v.strip().rstrip("/")
        return v
    
    # Database (MongoDB Atlas — supplied via .env / staging secrets, never hardcoded)
    MONGODB_URI: str = ""
    DATABASE_NAME: str = "kishanmitra"
    DATABASE_MOCK_FALLBACK: bool = True
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    REDIS_MOCK_FALLBACK: bool = True
    
    # AI Engine
    AI_DEVICE: str = "cpu"
    AI_MODELS_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../ai_engine/models_data"))
    
    # LLM Integrations
    GEMINI_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    OPENROUTER_API_KEY: str = ""
    
    # Real-Time Weather Integration
    OPENWEATHER_API_KEY: str = ""
    IMD_API_KEY: str = ""
    OPEN_METEO_BASE_URL: str = "https://api.open-meteo.com/v1"
    
    # Mandi Market Price Integration (AGMARKNET & Open Government Data Platform India)
    DATA_GOV_IN_API_KEY: str = ""
    AGMARKNET_RESOURCE_ID: str = "9ef84268-d588-465a-a308-a864a43d0070"
    
    # Copernicus / Satellite / ISRO / NASA
    COPERNICUS_CLIENT_ID: str = ""
    COPERNICUS_CLIENT_SECRET: str = ""
    CDSAPI_KEY: str = ""
    EARTHDATA_TOKEN: str = ""
    BHUVAN_API_TOKEN: str = ""
    SENTINEL_HUB_CLIENT_ID: str = ""
    SENTINEL_HUB_CLIENT_SECRET: str = ""
    
    # Email Notifications (SMTP / Brevo)
    SMTP_HOST: str = "smtp-relay.brevo.com"
    SMTP_PORT: int = 587
    SMTP_USER: str = ""
    SMTP_PASS: str = ""
    EMAIL_FROM: str = "abhiclg2580@gmail.com"
    
    # SMS (Fast2SMS)
    FAST2SMS_API_KEY: str = ""
    
    # Payments (Razorpay)
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    
    # Storage & Media (Cloudinary & Local)
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    STORAGE_PROVIDER: str = "cloudinary"
    STORAGE_ACCESS_KEY: str = ""
    STORAGE_SECRET_KEY: str = ""
    STORAGE_BUCKET: str = "kishanmitra-storage"
    STORAGE_ENDPOINT: str = ""
    STORAGE_LOCAL_DIR: str = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../storage"))
    
    # Mapbox & GIS
    VITE_MAPBOX_TOKEN: str = ""
    
    # Admin Bootstrap (supplied via .env / staging secrets)
    ADMIN_BOOTSTRAP_SECRET: str = ""
    ADMIN_EMAIL: str = "admin@kishanmitra.in"
    ADMIN_NAME: str = "Abhishek Kumar (System Admin)"
    ADMIN_PASSWORD: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()
