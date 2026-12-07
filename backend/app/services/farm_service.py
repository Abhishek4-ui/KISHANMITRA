"""
KishanMitra Digital Farm Registry & Field Management Service.
Handles multiple farm registration, boundary GeoJSON, crop cycles, and farm activity history.
Strictly isolates data by farmer_id.
"""

import uuid
import datetime
from typing import Dict, Any, List, Optional
from fastapi import HTTPException, status

from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.schemas.farm import (
    FarmCreate, FarmUpdate, FarmResponse,
    CropCycleCreate, CropCycleResponse,
    FarmActivityCreate, FarmActivityResponse
)
from backend.app.schemas.ai_models import SoilReportCreate, SoilReportResponse

class FarmService:
    """Manages digital farm records with multi-tenant privacy enforcement."""

    async def create_farm(self, farmer_id: str, data: FarmCreate) -> FarmResponse:
        farms_col = get_collection(COLLECTIONS["FARMS"])
        farm_id = f"FARM-{uuid.uuid4().hex[:8]}"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        doc = data.model_dump()
        doc["_id"] = farm_id
        doc["farmer_id"] = farmer_id
        doc["created_at"] = now
        doc["updated_at"] = now

        await farms_col.insert_one(doc)
        return FarmResponse(id=farm_id, **doc)

    async def list_farms(self, farmer_id: str) -> List[FarmResponse]:
        farms_col = get_collection(COLLECTIONS["FARMS"])
        cursor = farms_col.find({"farmer_id": farmer_id})
        farms = await cursor.to_list()
        return [FarmResponse(id=str(f["_id"]), **f) for f in farms]

    async def get_farm(self, farm_id: str, farmer_id: str) -> FarmResponse:
        farms_col = get_collection(COLLECTIONS["FARMS"])
        farm = await farms_col.find_one({"_id": farm_id})
        if not farm:
            raise HTTPException(status_code=404, detail="Farm not found.")
        # Ensure ownership
        if farm.get("farmer_id") != farmer_id:
            raise HTTPException(status_code=403, detail="Forbidden: You do not own this farm.")
        return FarmResponse(id=str(farm["_id"]), **farm)

    async def update_farm(self, farm_id: str, farmer_id: str, data: FarmUpdate) -> FarmResponse:
        farms_col = get_collection(COLLECTIONS["FARMS"])
        farm = await farms_col.find_one({"_id": farm_id})
        if not farm:
            raise HTTPException(status_code=404, detail="Farm not found.")
        if farm.get("farmer_id") != farmer_id:
            raise HTTPException(status_code=403, detail="Forbidden: You do not own this farm.")

        update_dict = {k: v for k, v in data.model_dump().items() if v is not None}
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        update_dict["updated_at"] = now

        await farms_col.update_one({"_id": farm_id}, {"$set": update_dict})
        updated = await farms_col.find_one({"_id": farm_id})
        return FarmResponse(id=str(updated["_id"]), **updated)

    async def create_crop_cycle(self, farmer_id: str, data: CropCycleCreate) -> CropCycleResponse:
        # Verify farm ownership
        await self.get_farm(data.farm_id, farmer_id)

        cycles_col = get_collection(COLLECTIONS["CROP_CYCLES"])
        cycle_id = f"CYCLE-{uuid.uuid4().hex[:8]}"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        doc = data.model_dump()
        doc["_id"] = cycle_id
        doc["farmer_id"] = farmer_id
        doc["status"] = "ACTIVE"
        doc["created_at"] = now
        doc["updated_at"] = now

        await cycles_col.insert_one(doc)
        return CropCycleResponse(id=cycle_id, **doc)

    async def list_crop_cycles(self, farm_id: str, farmer_id: str) -> List[CropCycleResponse]:
        await self.get_farm(farm_id, farmer_id)
        cycles_col = get_collection(COLLECTIONS["CROP_CYCLES"])
        cursor = cycles_col.find({"farm_id": farm_id, "farmer_id": farmer_id})
        cycles = await cursor.to_list()
        return [CropCycleResponse(id=str(c["_id"]), **c) for c in cycles]

    async def record_farm_activity(self, farmer_id: str, data: FarmActivityCreate) -> FarmActivityResponse:
        await self.get_farm(data.farm_id, farmer_id)
        act_col = get_collection(COLLECTIONS["FARM_ACTIVITIES"])
        act_id = f"ACT-{uuid.uuid4().hex[:8]}"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        doc = data.model_dump()
        doc["_id"] = act_id
        doc["farmer_id"] = farmer_id
        doc["created_at"] = now

        await act_col.insert_one(doc)
        return FarmActivityResponse(id=act_id, **doc)

    async def list_farm_activities(self, farm_id: str, farmer_id: str) -> List[FarmActivityResponse]:
        await self.get_farm(farm_id, farmer_id)
        act_col = get_collection(COLLECTIONS["FARM_ACTIVITIES"])
        cursor = act_col.find({"farm_id": farm_id, "farmer_id": farmer_id}).sort("date", -1)
        activities = await cursor.to_list()
        return [FarmActivityResponse(id=str(a["_id"]), **a) for a in activities]

    async def record_soil_report(self, farmer_id: str, data: SoilReportCreate) -> SoilReportResponse:
        await self.get_farm(data.farm_id, farmer_id)
        soil_col = get_collection(COLLECTIONS["SOIL_REPORTS"])
        report_id = f"SOIL-{uuid.uuid4().hex[:8]}"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        # Scientific Soil Health Index Calculation (0 to 100)
        # Optimal pH 6.5 - 7.5; N: 280-560 kg/ha; P: 10-25 kg/ha; K: 110-280 kg/ha; OC: > 0.75%
        ph_score = max(0.0, 100.0 - abs(data.soil_ph - 7.0) * 30.0)
        n_score = min(100.0, (data.nitrogen_kg_ha / 350.0) * 100.0)
        p_score = min(100.0, (data.phosphorus_kg_ha / 20.0) * 100.0)
        k_score = min(100.0, (data.potassium_kg_ha / 150.0) * 100.0)
        oc_score = min(100.0, (data.organic_carbon_percent / 0.8) * 100.0)

        health_score = round((ph_score * 0.25) + (n_score * 0.20) + (p_score * 0.20) + (k_score * 0.15) + (oc_score * 0.20), 1)

        if health_score >= 80:
            rating = "Optimum / Highly Fertile"
        elif health_score >= 60:
            rating = "Medium Fertility"
        else:
            rating = "Low Fertility - Requires Nutrient Replenishment"

        recommendations = []
        if data.soil_ph < 6.0:
            recommendations.append("Apply agricultural lime @ 1-2 tons/acre to correct soil acidity.")
        elif data.soil_ph > 8.5:
            recommendations.append("Incorporate gypsum or sulfur to reduce soil alkalinity/sodicity.")
        if data.organic_carbon_percent < 0.5:
            recommendations.append("Incorporate green manuring (Dhaincha) or apply 5-8 tons/acre Farm Yard Manure.")
        if data.nitrogen_kg_ha < 250:
            recommendations.append("Soil is low in available nitrogen; adopt split urea/neem-cake applications.")

        doc = data.model_dump()
        doc["_id"] = report_id
        doc["farmer_id"] = farmer_id
        doc["health_index_score"] = health_score
        doc["fertility_rating"] = rating
        doc["recommendations"] = recommendations
        doc["created_at"] = now

        await soil_col.insert_one(doc)
        return SoilReportResponse(id=report_id, **doc)

farm_service = FarmService()
