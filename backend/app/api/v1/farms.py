"""
Digital Farm Registry & Field Management Endpoints.
Guarantees tenant isolation for Farmers.
"""

from typing import List
from fastapi import APIRouter, Depends, status
from backend.app.schemas.farm import (
    FarmCreate, FarmUpdate, FarmResponse,
    CropCycleCreate, CropCycleResponse,
    FarmActivityCreate, FarmActivityResponse
)
from backend.app.schemas.ai_models import SoilReportCreate, SoilReportResponse
from backend.app.services.farm_service import farm_service
from backend.app.security.deps import require_farmer

router = APIRouter(prefix="/farms", tags=["Digital Farm Registry"])

@router.post("", response_model=FarmResponse, status_code=status.HTTP_201_CREATED)
async def create_farm(data: FarmCreate, user=Depends(require_farmer)):
    """Registers a new farm boundary and details for the authenticated farmer."""
    return await farm_service.create_farm(str(user["_id"]), data)

@router.get("", response_model=List[FarmResponse])
async def list_my_farms(user=Depends(require_farmer)):
    """Retrieves all farms owned by the authenticated farmer."""
    return await farm_service.list_farms(str(user["_id"]))

@router.get("/{farm_id}", response_model=FarmResponse)
async def get_farm(farm_id: str, user=Depends(require_farmer)):
    """Retrieves specific farm details with ownership barrier."""
    return await farm_service.get_farm(farm_id, str(user["_id"]))

@router.put("/{farm_id}", response_model=FarmResponse)
async def update_farm(farm_id: str, data: FarmUpdate, user=Depends(require_farmer)):
    """Updates farm details or boundary coordinates."""
    return await farm_service.update_farm(farm_id, str(user["_id"]), data)

@router.post("/crop-cycles", response_model=CropCycleResponse, status_code=status.HTTP_201_CREATED)
async def create_crop_cycle(data: CropCycleCreate, user=Depends(require_farmer)):
    """Records a new crop cycle on a registered farm."""
    return await farm_service.create_crop_cycle(str(user["_id"]), data)

@router.get("/{farm_id}/crop-cycles", response_model=List[CropCycleResponse])
async def list_crop_cycles(farm_id: str, user=Depends(require_farmer)):
    """Lists crop cycle history for a farm."""
    return await farm_service.list_crop_cycles(farm_id, str(user["_id"]))

@router.post("/activities", response_model=FarmActivityResponse, status_code=status.HTTP_201_CREATED)
async def record_activity(data: FarmActivityCreate, user=Depends(require_farmer)):
    """Logs farm input/work activity (irrigation, fertilizer, sowing, weeding)."""
    return await farm_service.record_farm_activity(str(user["_id"]), data)

@router.get("/{farm_id}/activities", response_model=List[FarmActivityResponse])
async def list_activities(farm_id: str, user=Depends(require_farmer)):
    """Retrieves logged activity trail for a farm."""
    return await farm_service.list_farm_activities(farm_id, str(user["_id"]))

@router.post("/soil-reports", response_model=SoilReportResponse, status_code=status.HTTP_201_CREATED)
async def record_soil_report(data: SoilReportCreate, user=Depends(require_farmer)):
    """Records soil lab test metrics and generates health index score."""
    return await farm_service.record_soil_report(str(user["_id"]), data)
