from enum import Enum
from typing import Optional, List, Union, Dict, Any
from pydantic import BaseModel, EmailStr, Field

class UserRole(str, Enum):
    FARMER = "FARMER"
    RESEARCHER = "RESEARCHER"
    ADMIN = "ADMIN"

class UserStatus(str, Enum):
    ACTIVE = "ACTIVE"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    REJECTED = "REJECTED"
    SUSPENDED = "SUSPENDED"

class UserBase(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: Optional[str] = None
    language: str = "en"
    state: Optional[str] = None
    state_code: Optional[str] = None
    district: Optional[str] = None
    district_code: Optional[str] = None

class FarmerRegister(UserBase):
    password: str = Field(..., min_length=8)
    state: str = Field(..., min_length=2, description="Official Indian State or Union Territory")
    state_code: Optional[str] = None
    district: str = Field(..., min_length=2, description="Official District belonging to selected State/UT")
    district_code: Optional[str] = None
    block: Optional[str] = None
    village: Optional[str] = None
    country: str = "India"
    pin_code: Optional[str] = None
    primary_crops: List[str] = []

class ResearcherApplication(UserBase):
    password: str = Field(..., min_length=8)
    institution: str
    designation: str
    research_focus: str
    id_card_url: Optional[str] = None
    publications_url: Optional[str] = None
    reason: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class AdminBootstrap(BaseModel):
    bootstrap_secret: str
    email: EmailStr
    full_name: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    role: UserRole
    user_id: str
    full_name: str
    email: str
    language: str = "en"
    state: Optional[str] = None
    state_code: Optional[str] = None
    district: Optional[str] = None
    district_code: Optional[str] = None
    block: Optional[str] = None
    village: Optional[str] = None
    country: str = "India"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_complete: bool = False

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    name: Optional[str] = None
    phone: Optional[str] = None
    role: UserRole
    status: UserStatus
    language: str
    state: Optional[str] = None
    state_code: Optional[str] = None
    district: Optional[str] = None
    district_code: Optional[str] = None
    block: Optional[str] = None
    village: Optional[str] = None
    country: str = "India"
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    location_complete: bool = False
    pin_code: Optional[str] = None
    measurement_units: Optional[Union[str, Dict[str, Any]]] = "acres_quintals"
    notification_preferences: Optional[dict] = None
    privacy_consent: Optional[dict] = None
    created_at: str
    updated_at: str
    # Role-specific fields
    institution: Optional[str] = None
    research_focus: Optional[str] = None
    primary_crops: Optional[List[str]] = None

class PasswordResetRequest(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8)

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    name: Optional[str] = None
    phone: Optional[str] = None
    language: Optional[str] = None
    state: Optional[str] = None
    state_code: Optional[str] = None
    district: Optional[str] = None
    district_code: Optional[str] = None
    block: Optional[str] = None
    village: Optional[str] = None
    country: Optional[str] = None
    pin_code: Optional[str] = None
    measurement_units: Optional[Union[str, Dict[str, Any]]] = None
    notification_preferences: Optional[dict] = None
    privacy_consent: Optional[dict] = None
    primary_crops: Optional[List[str]] = None
