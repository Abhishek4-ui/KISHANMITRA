from typing import Optional, List, Dict, Any
from pydantic import BaseModel, Field

class MarketplaceProductCreate(BaseModel):
    title: str
    category: str  # Seeds, Fertilizers, Equipment, Organic Inputs, Biopesticides
    description: str
    price_inr: float
    unit: str  # kg, packet, bag, liter, unit
    stock_quantity: int
    seller_name: str
    seller_type: str  # Certified Vendor, FPO, Farmer
    location_state: str
    location_district: str
    image_url: Optional[str] = None

class MarketplaceOrderCreate(BaseModel):
    product_id: Optional[str] = None
    quantity: Optional[int] = 1
    total_amount_inr: float = 1200.0
    shipping_address: str
    contact_phone: Optional[str] = "9876543210"
    payment_method: str = "CONFIGURABLE_GATEWAY"  # UPI / NetBanking / COD
    items: Optional[List[Dict[str, Any]]] = None

class EquipmentRentalCreate(BaseModel):
    equipment_type: str  # Tractor, Harvester, Rotavator, Seed Drill, Sprayer Drone
    model_name: str
    daily_rate_inr: float
    owner_contact: str
    location_district: str
    state: str
    available_from: str
    available_to: str
    operator_included: bool = True

class FPOProfileCreate(BaseModel):
    fpo_name: str
    registration_number: str
    district: str
    state: str
    total_members: int
    primary_crops: List[str]
    contact_person: str
    contact_phone: str

class WarehouseListingCreate(BaseModel):
    facility_name: str
    facility_type: str  # Dry Warehouse, Cold Storage, Grain Silo
    state: str
    district: str
    total_capacity_metric_tons: float
    available_capacity_mt: float
    storage_rate_per_mt_month_inr: float
    temperature_controlled: bool = False
    contact_number: str

class QRTraceabilityBatchCreate(BaseModel):
    farm_id: Optional[str] = "FARM-DEFAULT"
    batch_name: Optional[str] = None
    crop: Optional[str] = None
    crop_name: Optional[str] = None
    commodity: Optional[str] = None
    variety: str = "Standard"
    harvest_date: Optional[str] = "2026-11-25"
    quantity_quintals: Optional[float] = 10.0
    certification_type: Optional[str] = "NPOP India Organic"
    batch_weight_quintals: float = 10.0
    organic_certified: bool = False
    certifying_agency: Optional[str] = None

# Supply Chain & Consignment Schemas
class SupplyChainConsignmentCreate(BaseModel):
    crop_name: Optional[str] = None
    commodity: Optional[str] = None
    variety: Optional[str] = "Standard"
    consignment_code: Optional[str] = None
    initial_quantity_quintals: Optional[float] = None
    initial_quantity_qtl: Optional[float] = None
    harvest_date: Optional[str] = "2026-11-25"
    source_farm_id: Optional[str] = "FARM-DEFAULT"
    origin_location: Optional[str] = None
    destination_hub: Optional[str] = None
    destination_location: Optional[str] = None
    reefer_cold_chain_required: bool = False
    target_temperature_c: Optional[float] = 12.0

class SupplyChainMilestoneCreate(BaseModel):
    tracking_id: Optional[str] = None
    consignment_id: Optional[str] = None
    stage_name: Optional[str] = "IN_TRANSIT"
    milestone_name: Optional[str] = None
    location_hub: Optional[str] = "Transit Hub"
    notes: Optional[str] = None
    temperature_c: Optional[float] = None
    humidity_pct: Optional[float] = None
    measured_temperature_c: Optional[float] = None
    handling_operator: Optional[str] = "KishanMitra Logistics Agent"

class SupplyChainReconciliationCreate(BaseModel):
    tracking_id: Optional[str] = None
    consignment_id: Optional[str] = None
    received_quantity_quintals: Optional[float] = None
    received_quantity_qtl: Optional[float] = None
    damaged_loss_quantity_quintals: Optional[float] = 0.0
    loss_reason: Optional[str] = None
    verified_quality_grade: str = "Grade A"
    receiving_buyer_name: Optional[str] = "Mandi APMC Buyer"
    reconciliation_notes: Optional[str] = None

# Peer-to-Peer Produce Listing & Negotiation
class ProduceListingCreate(BaseModel):
    commodity: str
    variety: str = "Standard"
    available_quantity_quintals: Optional[float] = None
    quantity_available_qtl: Optional[float] = None
    expected_price_per_quintal_inr: Optional[float] = None
    asking_price_inr_qtl: Optional[float] = None
    harvest_date: Optional[str] = "2026-11-20"
    quality_grade: str = "Grade A"
    certification: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None

class BuyerEnquiryCreate(BaseModel):
    listing_id: str
    buyer_name: str
    buyer_contact: str = "9876543210"
    offered_price_per_quintal_inr: Optional[float] = None
    offered_price_inr_qtl: Optional[float] = None
    requested_quantity_quintals: Optional[float] = None
    offered_quantity_qtl: Optional[float] = None
    delivery_terms: Optional[str] = "Farm Gate Pickup"
    message: Optional[str] = None

class FPOJoinRequestCreate(BaseModel):
    fpo_id: str
    landholding_acres: float = Field(..., gt=0)
    primary_crops: List[str]
    proposed_produce_share_quintals: Optional[float] = 20.0

class WarehouseBookingCreate(BaseModel):
    warehouse_id: str
    commodity: str
    quantity_bags: int = Field(..., gt=0)
    expected_entry_date: str
    storage_duration_days: int = Field(30, gt=0)
    handling_labour_required: bool = True
