from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class FarmBoundaryPoint(BaseModel):
    lat: float
    lng: float

class FarmCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    state: str
    district: str
    block: Optional[str] = None
    village: Optional[str] = None
    pin_code: Optional[str] = None
    latitude: float
    longitude: float
    area_acres: float = Field(..., gt=0)
    soil_type: str = "Alluvial"
    water_source: str = "Canal / Borewell"
    boundary: Optional[List[FarmBoundaryPoint]] = None
    current_crop: Optional[str] = None

class FarmUpdate(BaseModel):
    name: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    block: Optional[str] = None
    village: Optional[str] = None
    pin_code: Optional[str] = None
    area_acres: Optional[float] = None
    soil_type: Optional[str] = None
    water_source: Optional[str] = None
    boundary: Optional[List[FarmBoundaryPoint]] = None
    current_crop: Optional[str] = None

class FarmResponse(FarmCreate):
    id: str
    farmer_id: str
    created_at: str
    updated_at: str

class CropCycleCreate(BaseModel):
    farm_id: str
    crop_name: str
    variety: Optional[str] = None
    season: str = "Kharif"  # Kharif, Rabi, Zaid
    sowing_date: str
    expected_harvest_date: str
    growth_stage: str = "Vegetative"  # Germination, Vegetative, Flowering, Grain filling, Maturity
    target_yield_quintals: Optional[float] = None

class CropCycleResponse(CropCycleCreate):
    id: str
    farmer_id: str
    status: str = "ACTIVE"  # ACTIVE, HARVESTED, TERMINATED
    created_at: str
    updated_at: str

class FarmActivityCreate(BaseModel):
    farm_id: str
    crop_cycle_id: Optional[str] = None
    activity_type: str  # Sowing, Irrigation, Fertilizer, Pesticide, Weeding, Harvesting, Other
    description: str
    date: str
    cost_incurred: float = 0.0
    notes: Optional[str] = None

class FarmActivityResponse(FarmActivityCreate):
    id: str
    farmer_id: str
    created_at: str
