"""
Schemas for Allied Agriculture Intelligence & Value Chain Services.
Covers Livestock, Fisheries, Greenhouse, Accounting, Finance, Supply Chain, OCR, Quality Grading.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

# 1. Livestock & Dairy
class LivestockAnimalCreate(BaseModel):
    tag_id: str
    animal_type: str = Field(..., description="Cattle, Buffalo, Goat, Sheep, Poultry")
    breed: str
    age_months: int
    lactation_stage: Optional[str] = None
    daily_milk_yield_liters: Optional[float] = 0.0
    vaccination_status: str = "Up to Date"
    health_notes: Optional[str] = None

class FeedRationOptimizationRequest(BaseModel):
    animal_type: str
    body_weight_kg: float
    current_milk_yield_liters: float
    target_milk_yield_liters: float
    available_fodder: List[str] = ["Green Maize", "Wheat Straw", "Mustard Cake"]

# 2. Fisheries & Aquaculture
class AquaculturePondCreate(BaseModel):
    pond_name: str
    area_acres: float
    water_source: str
    species_stocked: List[str] = ["Rohu", "Catla", "Mrigal"]
    stocking_density: int
    avg_weight_grams: float
    dissolved_oxygen_ppm: float = 6.5
    ph_level: float = 7.8
    water_temperature_c: float = 27.5
    ammonia_ppm: float = 0.02

# 3. Greenhouse & Hydroponics
class GreenhouseZoneCreate(BaseModel):
    zone_name: str
    system_type: str = Field(..., description="NFT Hydroponics, Drip Cocopeat, Aeroponics, Soil Greenhouse")
    crop: str = "Dutch Cucumber / Cherry Tomato"
    current_temp_c: float = 24.5
    target_temp_c: float = 23.0
    humidity_percent: float = 68.0
    co2_ppm: float = 850.0
    ec_ms_cm: float = 2.2
    ph: float = 5.8
    vpd_kpa: float = 1.1

# 4. Farm Accounting & Inventory
class FarmTransactionCreate(BaseModel):
    transaction_type: str = Field(..., description="INCOME or EXPENSE")
    category: str = Field(..., description="Seeds, Fertilizers, Labor, Machinery, Crop Sale, Subsidies")
    amount_inr: float
    payment_mode: str = "Cash / UPI / Direct Bank"
    description: str
    date: Optional[str] = "2026-11-25"
    related_crop: Optional[str] = None

class InventoryItemCreate(BaseModel):
    item_name: str
    item_category: str = Field(..., description="Seed, Fertilizer, Pesticide, Harvested Produce, Fuel")
    quantity: float
    unit: str = "kg / Liters / Bags"
    reorder_level: float
    storage_location: str
    unit_price_inr: Optional[float] = 0.0
    expiry_date: Optional[str] = None

class InventoryStockAdjustmentRequest(BaseModel):
    item_id: Optional[str] = None
    item_name: Optional[str] = None
    category: Optional[str] = "FERTILIZER"
    unit: Optional[str] = "kg"
    adjustment_type: str = Field(..., description="STOCK_IN or STOCK_OUT")
    quantity_change: Optional[float] = None
    quantity: Optional[float] = None
    unit_cost_inr: Optional[float] = 0.0
    supplier_vendor: Optional[str] = None
    reason: Optional[str] = "Purchase / Application"
    payment_mode: Optional[str] = "UPI / Cash"
    related_crop: Optional[str] = None

# Finance Assistant Schemas
class CropLoanCalculatorRequest(BaseModel):
    loan_type: str = Field("Kisan Credit Card (KCC)", description="Kisan Credit Card (KCC), Farm Machinery Loan, Agri Infrastructure")
    principal_amount_inr: Optional[float] = None
    principal_inr: Optional[float] = None
    tenure_months: int = Field(12, gt=0, le=84)
    annual_interest_rate_pct: float = Field(7.0, ge=0.0)
    prompt_repayment_eligible: bool = True  # KCC 3% prompt repayment incentive
    prompt_repayment_subvention: Optional[bool] = None

class WorkingCapitalCalculatorRequest(BaseModel):
    crop_name: Optional[str] = None
    crop: Optional[str] = None
    area_acres: Optional[float] = None
    land_area_acres: Optional[float] = None
    cropping_season: str = "Rabi"  # Kharif, Rabi, Zaid

# Telemetry Log Schemas
class MilkRecordCreate(BaseModel):
    animal_id: str
    morning_yield_liters: float
    evening_yield_liters: float
    fat_percentage: Optional[float] = 4.2
    snf_percentage: Optional[float] = 8.8
    date: Optional[str] = "2026-11-25"

class VaccinationRecordCreate(BaseModel):
    animal_id: str
    vaccine_name: str
    batch_number: Optional[str] = "VAX-BATCH-01"
    administered_date: str
    next_booster_due: Optional[str] = None
    veterinarian_name: Optional[str] = "Dr. Rajesh Sharma (Govt Vet Hospital)"

class PondWaterQualityCreate(BaseModel):
    pond_id: str
    ph_level: float
    dissolved_oxygen_ppm: float
    water_temperature_c: float
    ammonia_ppm: float
    turbidity_cm: Optional[float] = 35.0
    recorded_at: Optional[str] = None

class GreenhouseReadingCreate(BaseModel):
    zone_id: str
    temperature_c: float
    humidity_percent: float
    nutrient_ec_ms_cm: float
    ph_level: float
    co2_ppm: Optional[float] = 800.0
    recorded_at: Optional[str] = None

# 5. Crop Quality Grading & Storage Advisor
class CropQualityGradingRequest(BaseModel):
    commodity: str
    sample_weight_kg: float = 1.0
    moisture_content_pct: float
    foreign_matter_pct: float
    broken_damaged_pct: float
    grain_uniformity_score: float = 8.5  # 1 to 10
    image_base64: Optional[str] = None

# 6. Agricultural Document OCR
class DocumentOCRRequest(BaseModel):
    document_type: str = Field(..., description="Khasra/Khatauni (Land Record), Soil Health Card, Mandi Receipt, Kisan Credit Card, Fertilizer/Seed Bill, Insurance Claim")
    document_base64: Optional[str] = None
    file_name: Optional[str] = "document.pdf"
    file_format: Optional[str] = "PDF"  # PDF, JPG, PNG, WEBP
    notes: Optional[str] = None
    strict_validation: bool = False

class DocumentOCRConfirmRequest(BaseModel):
    document_id: Optional[str] = None
    confirmed_fields: Optional[Dict[str, Any]] = None
    verified_data: Optional[Dict[str, Any]] = None
    target_integration: Optional[str] = "AUTO"  # SOIL_HEALTH, EXPENSE_LEDGER, INSURANCE, CADASTRE

# 7. Crop Insurance Support & Claim
class InsuranceClaimCreate(BaseModel):
    policy_number: str
    scheme_name: str = "Pradhan Mantri Fasal Bima Yojana (PMFBY)"
    crop_name: str
    affected_farm_id: str
    damage_cause: str = Field(..., description="Unseasonal Rain, Drought, Hailstorm, Pest Outbreak, Flood")
    estimated_yield_loss_pct: float
    incident_date: str
    supporting_satellite_proof: bool = True
