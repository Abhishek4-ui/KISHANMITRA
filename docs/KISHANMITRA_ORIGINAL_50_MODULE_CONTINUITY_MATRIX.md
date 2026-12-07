# KISHANMITRA — PHASE 4.1: ORIGINAL 50-MODULE CONTINUITY & MIGRATION MATRIX

**Author & Lead Architect:** Abhishek Kumar  
**Architecture Mandate:** Strictly ONE public role: `FARMER`  
**Operational Scope:** 100% Continuity of all approved 50 Modules  

---

## 1. Complete Module Continuity Verification

Every single original approved module is preserved, functional, and mapped to its exact backend route, database collection, and frontend UI component:

| # | Module Name | Backend Endpoint | Database Collection | Continuity Status | Operational Scope |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | My Farm Dashboard | `GET /api/v1/farms/{id}` | `farms` | **UNCHANGED** | Spatial summary, farm status, active crop cycles |
| **02** | Farm Registry & Management | `PUT /api/v1/farms/{id}` | `farms` | **UNCHANGED** | Parcel boundary, acreage, soil baseline |
| **03** | AI Crop Disease Detection | `POST /api/v1/doctor/disease` | `disease_scans` | **UNCHANGED** | ResNet-50 computer vision leaf diagnosis |
| **04** | Disease Severity Analysis | `POST /api/v1/doctor/severity-analysis`| `disease_scans` | **UNCHANGED** | Colorimetric lesion area percentage |
| **05** | AI Pest & Insect Detection | `POST /api/v1/doctor/pest` | `pest_scans` | **UNCHANGED** | Economic threshold level (ETL) advisory |
| **06** | Weed Identification | `POST /api/v1/doctor/weed` | `weed_scans` | **UNCHANGED** | Broadleaf vs grassy weed identification |
| **07** | Nutrient Deficiency Detection | `POST /api/v1/doctor/nutrient-deficiency`| `nutrient_scans` | **UNCHANGED** | N-P-K foliar chlorosis/necrosis screening |
| **08** | AI Crop Recommendation | `POST /api/v1/intelligence/crop-recommendations`| `crop_recommendations`| **UNCHANGED** | Random Forest multi-crop suitability (94.0%) |
| **09** | Soil Health Intelligence (SHC) | `POST /api/v1/farms/soil-reports`| `soil_reports` | **UNCHANGED** | Soil Health Card digitization & nutrient mapping |
| **10** | AI Fertilizer Recommendation | `POST /api/v1/intelligence/fertilizer-plan`| `fertilizer_plans`| **UNCHANGED** | ICAR SSNM stoichiometric nutrient plan |
| **11** | Crop Yield Prediction | `POST /api/v1/intelligence/yield-prediction`| `yield_predictions`| **UNCHANGED** | Historical persistence baseline with agro-met adj |
| **12** | Sowing Date Prediction | `POST /api/v1/intelligence/sowing-date`| `sowing_plans` | **UNCHANGED** | Thermal time / GDD window optimization |
| **13** | Harvest Readiness Prediction | `POST /api/v1/intelligence/harvest-prediction`| `harvest_plans`| **UNCHANGED** | Cumulative GDD & moisture threshold advisory |
| **14** | AI Irrigation (FAO-56 PM) | `POST /api/v1/intelligence/smart-irrigation`| `irrigation_plans`| **UNCHANGED** | Daily reference ET0 & soil water depletion |
| **15** | Live Weather Intelligence | `GET /api/v1/weather/forecast` | `weather_cache` | **UNCHANGED** | 7-day agro-meteorological forecast |
| **16** | Climate Risk Prediction | `GET /api/v1/weather/climate-risk`| `climate_risks` | **UNCHANGED** | Thermal stress & drought anomaly alert |
| **17** | Satellite Crop Health Monitor | `GET /api/v1/satellite/observe`| `satellite_observations`| **UNCHANGED** | Copernicus Sentinel-2 L2A crop monitoring |
| **18** | Multispectral Indices (NDVI) | `GET /api/v1/satellite/copernicus-live`| `satellite_observations`| **UNCHANGED** | NDVI, NDWI, EVI, and SAVI vegetation indices |
| **19** | Crop Stress Early Warning | `GET /api/v1/satellite/crop-stress`| `satellite_observations`| **UNCHANGED** | Early spatial anomaly and moisture stress |
| **20** | Flood & Drought Assessment | `GET /api/v1/satellite/flood-drought`| `satellite_observations`| **UNCHANGED** | Satellite flood inundation & drought screening |
| **21** | Mandi Market Intelligence | `GET /api/v1/market/prices` | `mandi_cache` | **UNCHANGED** | AGMARKNET modal prices, arrivals volume |
| **22** | Mandi Price Forecasting | `POST /api/v1/market/forecast` | `mandi_forecasts` | **UNCHANGED** | Single-commodity rolling-origin 15-day forecast |
| **23** | Best Selling Mandi Advisor | `GET /api/v1/market/selling-advisor`| `mandi_cache` | **UNCHANGED** | Net profit after transport across regional yards |
| **24** | Crop Profit & Cost Calculator | `POST /api/v1/market/economics`| `farm_economics` | **UNCHANGED** | Cost A1/A2/C2 production cost & net margin |
| **25** | Digital Farm Twin Simulation | `POST /api/v1/intelligence/twin/simulate`| `farm_simulations`| **UNCHANGED** | Biophysical simulation with watermark |
| **26** | Smart Crop Calendar Timeline | `GET /api/v1/farms/{id}/activities`| `farm_activities`| **UNCHANGED** | Phenological stage & field activity milestones |
| **27** | Multi-Crop Farm Planner | `POST /api/v1/intelligence/farm-planner`| `farm_plans` | **UNCHANGED** | Multi-parcel acreage & crop allocation |
| **28** | Crop Quality Grading | `POST /api/v1/allied/quality/grade`| `quality_grades` | **UNCHANGED** | Physical grain grading (Moisture, Admixture) |
| **29** | Post-Harvest Cold Storage | `GET /api/v1/marketplace/warehouses`| `warehouses` | **UNCHANGED** | WDRA certified cold storage & warehouse listings |
| **30** | Agricultural Document OCR | `POST /api/v1/allied/ocr/analyze`| `ocr_documents` | **UNCHANGED** | Khasra/Khatauni, mandi receipts, SHC parser |
| **31** | Crop Insurance Claims (PMFBY) | `POST /api/v1/allied/insurance/claims`| `insurance_claims`| **UNCHANGED** | PMFBY claim filing with satellite proof |
| **32** | AI Farming Assistant Chat | `POST /api/v1/assistant/chat` | `assistant_chats` | **UNCHANGED** | Contextual agronomic AI advisory assistant |
| **33** | Knowledge Center | `GET /api/v1/assistant/knowledge`| `knowledge_articles`| **UNCHANGED** | Package of Practices (PoP) & ICAR guides |
| **34** | Government Schemes Database | `GET /api/v1/assistant/schemes`| `govt_schemes` | **UNCHANGED** | PM-KISAN, PMKSY, SMAM subsidy portal |
| **35** | Farm Accounting & Ledger | `POST /api/v1/allied/finance/transactions`| `finance_ledger`| **UNCHANGED** | Farm income/expense & input purchase ledger |
| **36** | Agri-Input Marketplace Store | `GET /api/v1/marketplace/products`| `marketplace_products`| **UNCHANGED** | Certified seed, bio-fertilizer ordering |
| **37** | Equipment Rental & Sharing | `GET /api/v1/marketplace/equipment`| `equipment_listings`| **UNCHANGED** | Custom Hiring Centre (CHC) farm machinery |
| **38** | FPO & Cooperative Management | `GET /api/v1/marketplace/fpo/profiles`| `fpo_profiles` | **UNCHANGED** | FPO bulk procurement and aggregation network |
| **39** | Direct Farm-to-Consumer Market| `GET /api/v1/marketplace/network/listings`| `direct_listings`| **UNCHANGED** | Direct produce marketing storefront |
| **40** | Contract Farming & Buyer Hub | `POST /api/v1/marketplace/orders`| `orders` | **UNCHANGED** | Verified buyer agreements & institutional orders |
| **41** | QR Product Traceability | `POST /api/v1/marketplace/qr-batches`| `qr_batches` | **UNCHANGED** | Harvest-to-retail batch QR verification |
| **42** | Supply Chain Tracking | `GET /api/v1/marketplace/supply-chain/track/{id}`| `supply_chain`| **UNCHANGED** | Dispatch, weighbridge, cold storage handoffs |
| **43** | Livestock Registry | `POST /api/v1/allied/livestock`| `livestock` | **UNCHANGED** | Cattle/buffalo ear-tag & health tracking |
| **44** | Dairy Feed Ration Optimizer | `POST /api/v1/allied/livestock/ration-optimize`| `livestock`| **UNCHANGED** | Dry matter, CP, and milk yield nutrition balance |
| **45** | Fisheries & Aquaculture | `POST /api/v1/allied/fisheries/ponds`| `fisheries_ponds` | **UNCHANGED** | Pond DO, ammonia, feeding rate optimization |
| **46** | Greenhouse & Hydroponics | `POST /api/v1/allied/greenhouse/zones`| `greenhouse_zones`| **UNCHANGED** | Climate automation, EC, pH, VPD greenhouse controls |
| **47** | Reports, Analytics & Summary | `GET /api/v1/allied/finance/summary`| `finance_ledger` | **UNCHANGED** | Executive farm performance & profitability |
| **48** | News, Policies & Alerts | `GET /api/v1/assistant/notifications`| `notifications` | **UNCHANGED** | Real-time weather warnings & MSP policy notices |
| **49** | My AI/ML Research Lab | `GET /api/v1/research/experiments`| `research_experiments`| **UNCHANGED** | Self-service dataset inspection & model training |
| **50** | Farmer Profile & Settings | `GET /api/v1/auth/me` | `users` | **UNCHANGED** | Farmer identity, landholding, language preference |

Complete machine-readable mapping: [`data/registry/module_continuity_matrix.csv`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/data/registry/module_continuity_matrix.csv).
