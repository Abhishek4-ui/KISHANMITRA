# KISHANMITRA — DATASET GAP ANALYSIS & 50-MODULE TAXONOMY

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Audit Dimension:** Module Data Classification, Gap Analysis & Future Acquisition Roadmap  
**Date of Audit:** 2026-11-25  

---

## 1. 50-Module Data Requirement Taxonomy

To avoid falsely assuming that every module requires machine learning training data, all 50 operational modules are classified into six distinct engineering tiers:

```mermaid
pie title 50-Module Operational Architecture Distribution
    "ML Training Data Required" : 7
    "Live API Required" : 6
    "Reference Knowledge Data Required" : 11
    "Deterministic Business Logic" : 14
    "User-Entered Data Required" : 10
    "No External Data Required" : 2
```

### Tier Breakdown & Classification

#### 1. ML TRAINING DATA REQUIRED (7 Modules)
*Requires curated training datasets, feature engineering, and serialized model weights.*
- **Module 03: AI Crop Disease Detection** (Vision: 76 PlantDoc benchmark samples; requires scaling to 15,000+ field images for commercial robustness)
- **Module 05: AI Pest and Insect Detection** (Vision & Tabular: ICAR-NCIPM database)
- **Module 06: Weed Detection** (Vision: DeepWeeds / ICAR-DWR taxonomy)
- **Module 08: AI Crop Recommendation** (Tabular: ICAR CRIDA NPK & climate dataset; 1,000 samples, 25 crops)
- **Module 11: Crop Yield Prediction** (Tabular Regression: DESAgri 3,465 district historical records)
- **Module 22: AI Mandi Price Forecasting** (Time-series Regression: AGMARKNET daily arrivals & lags)
- **Module 27: AI Produce Quality Grading** (Vision & Defect Grading: AGMARK Grading Schedules)

#### 2. LIVE API REQUIRED (6 Modules)
*Requires real-time telemetry from external certified APIs.*
- **Module 15: Live Weather Intelligence** (OpenWeather & Open-Meteo REST APIs)
- **Module 16: Climate Risk Prediction** (IMD alerts & Open-Meteo extreme indices)
- **Module 17: Satellite Crop Health Monitoring** (Copernicus CDSE Sentinel-2 OData & Process APIs)
- **Module 18: NDVI, NDWI, EVI and SAVI Analysis** (Copernicus Sentinel Hub Float32 Process API)
- **Module 19: Crop Stress Detection** (Copernicus Red-Edge & SWIR spectral bands)
- **Module 20: Flood and Drought Assessment** (Copernicus Sentinel-1 SAR & NASA MODIS VCI)

#### 3. REFERENCE KNOWLEDGE DATA REQUIRED (11 Modules)
*Requires static or periodic official agronomic schedules, standards, and research taxonomies.*
- **Module 04: Disease Severity Analysis** (ICAR 0–9 SES standard damage scales)
- **Module 07: Nutrient Deficiency Detection** (ICAR-IISS visual symptom keys)
- **Module 09: Soil Health Intelligence** (Soil Health Card national benchmark grids)
- **Module 25: Carbon Credit & Sustainability Tracker** (IPCC Tier 1 & 2 carbon sequestration factors)
- **Module 26: Crop Rotation & Diversification Planner** (Legume N-fixation & pathogen break matrices)
- **Module 28: Post-Harvest Storage & Spoilage Monitor** (CWC equilibrium relative humidity & safe storage charts)
- **Module 29: Cold Chain & Logistics Tracker** (NCCD optimal transit temperature & ethylene sensitivity tables)
- **Module 33: Government Schemes & Subsidies Navigator** (DBT Bharat & PM-KISAN guidelines)
- **Module 34: Bilingual Agro-Advisory RAG Assistant** (ICAR KVK extension monographs)
- **Module 35: Climate-Driven Pest Outbreak Early Warning** (NCIPM degree-day phenology models)
- **Module 47: Organic Farming & ZBNF Certification** (NPOP / APEDA Jaivik Bharat allowed input schedules)

#### 4. DETERMINISTIC BUSINESS LOGIC (14 Modules)
*Requires validated mathematical equations, agronomic stoichiometric formulas, or rule engines without ML.*
- **Module 10: AI Fertilizer Recommendation** (STCR quadratic response equations & N-P-K stoichiometry)
- **Module 12: Sowing Date Prediction** (Growing Degree Days & soil thermal accumulation logic)
- **Module 13: Harvest Readiness Prediction** (Days After Sowing & physiological dry-down curves)
- **Module 14: AI Irrigation Intelligence** (FAO-56 Penman-Monteith dual crop coefficient equations)
- **Module 23: Market Selling Advisor** (Transportation distance optimization & net margin calculation)
- **Module 24: Digital Farm Twin** (Hydrological balance state machine)
- **Module 30: Farm Accounting & Cost of Cultivation** (CACP A2, A2+FL, C2 accounting rules)
- **Module 31: Micro-Lending & Credit Scoring** (RBI / NABARD Scale of Finance scoring formula)
- **Module 32: Crop Insurance & PMFBY Claim Assistant** (PMFBY actuarial shortfall calculation formula)
- **Module 38: Contract Farming & Escrow Agreements** (Model Contract Farming Act legal clause templates)
- **Module 43: Allied: Apiculture (Beekeeping)** (Bee box honey extraction schedule & floral calendar)
- **Module 44: Allied: Mushroom Cultivation** (DMR substrate biological efficiency calculator)
- **Module 45: Allied: Agroforestry & Bamboo** (CAFRI annual mean increment biomass increment curves)
- **Module 48: Farmer Producer Organization (FPO) Operations** (Bulk aggregation rebate & margin logic)

#### 5. USER-ENTERED DATA REQUIRED (10 Modules)
*Requires farmer-supplied transactional inputs stored in MongoDB.*
- **Module 01: My Farm Dashboard** (Farm parcel boundaries, crop choice, sowing date)
- **Module 02: Farm Registry and Management** (Survey numbers, acreage, soil test uploads)
- **Module 36: Agri-Input Marketplace** (Store listings, inventory counts, orders)
- **Module 37: Custom Hiring Center** (Implement listings, hourly rental rates, bookings)
- **Module 39: Farmer Community & Peer Learning Network** (Farmer posts, agronomic queries, replies)
- **Module 40: Allied: Dairy & Cattle Management** (Daily milk yield logs, cattle tags, calving dates)
- **Module 41: Allied: Poultry Farming** (Flock count, daily feed intake, mortality logs)
- **Module 42: Allied: Fisheries & Aquaculture** (Pond aeration logs, feed records, harvest weights)
- **Module 46: Allied: Greenhouse & Polyhouse Automation** (Sensor telemetry, fertigation pulse setpoints)
- **Module 49: Export Market & APEDA Trade Intelligence** (Target export commodities & container inquiries)

#### 6. NO EXTERNAL DATA REQUIRED (2 Modules)
*Self-contained operational frameworks.*
- **Module 50: MY AI/ML RESEARCH LAB** (Platform execution environment & experiment runner)
- **User Profile & Security Module** (Authentication, token refresh, and language preferences)

---

## 2. Dataset Gap Analysis & Future Acquisition Roadmap

| Domain Area | Current Acquired Baseline | Identified Data Gap | Production Target | Acquisition Roadmap |
| :--- | :--- | :--- | :--- | :--- |
| **Foliar Leaf Disease Vision** | 76 PlantDoc outdoor field images (16 classes) | Insufficient volume for production deep learning ($<100$ images total) | 15,000+ labeled images ($>500$ images/class) | Partner with ICAR AIKosh / State Agricultural Universities for high-volume open-access repositories. |
| **Pest Object Detection** | 6 ICAR-NCIPM taxonomy profiles | Missing bounding-box annotated images for YOLOv8 real-time field insect detection | 5,000 annotated field pest images | Curate open-access CC BY 4.0 entomological field imagery (excluding restricted IP102). |
| **Cadastral GIS Boundaries** | Sample farm polygons | State-level land parcel shapefiles (Bhulekh / Bhoomi) are gated behind state captcha portals | GeoJSON cadastral boundaries for all districts | Integrate Survey of India open administrative layers; rely on user-drawn farm geo-fences. |
| **Sub-Acre Soil Grid** | 16 National representative districts + SoilGrids 250m | 250m spatial resolution cannot replace laboratory sub-acre NPK soil testing | Sub-acre soil test records | Encourage farmer Soil Health Card PDF/manual entry into Module 02. |
| **Daily Mandi Coverage** | 1,398 daily arrival records | Upstream `data.gov.in` gateway timeouts limit live daily streaming | Continuous daily live APMC feed | Implement scheduled overnight cron batch sync (`scripts/data_acquisition/run_all.py --module mandi`). |
