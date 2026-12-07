# KISHANMITRA 50-MODULE OPERATIONAL ACCEPTANCE MATRIX (PHASE 4)
**Project:** KishanMitra AI Smart Farming Platform  
**Lead Engineer:** Abhishek Kumar  
**Audit Timestamp:** 2026-11-25 19:08:06 IST  
**Architecture:** Single Role `FARMER` (All 50 Modules under Farmer Dashboard)  
**Total Automated Regression Tests:** **43 / 43 PASSED**  

---

## 1. Individual 50-Module Operational Audit Ledger

| # | Module Name | Frontend Page | Backend Route | Database Collection | Dataset Dependency | Test Coverage | Current Known Limitation |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | My Farm Dashboard | `FarmerDashboard.jsx` | `/api/v1/farms/` | `farms` | LGD Master | `test_all_50_modules_coverage` | Requires farm parcel registration |
| 2 | Farm Registry | `FarmerDashboard.jsx` | `/api/v1/farms` | `farms` | LGD 790 Directory | `test_all_50_modules_coverage` | Boundary polygon manual input |
| 3 | AI Crop Disease | `CropDoctorPage.jsx` | `/api/v1/doctor/disease` | `disease_scans` | Foliar Vision Benchmark | `test_farmer_workflows_phase4` | Restricted to research benchmark |
| 4 | Disease Severity | `CropDoctorPage.jsx` | `/api/v1/doctor/severity` | `severity_scans`| ExG Colorimetry | `test_farmer_workflows_phase4` | Heuristic thresholding |
| 5 | AI Pest Detection | `CropDoctorPage.jsx` | `/api/v1/doctor/pest` | `pest_scans` | ICAR IPM Database | `test_all_50_modules_coverage` | Symptom text/image matching |
| 6 | Weed Detection | `CropDoctorPage.jsx` | `/api/v1/doctor/weed` | `weed_scans` | Weed Taxonomy | `test_all_50_modules_coverage` | Selective herbicide database |
| 7 | Nutrient Deficiency | `CropDoctorPage.jsx`| `/api/v1/doctor/nutrient-deficiency`| `nutrient_scans`| SHC Visual Guides | `test_all_50_modules_coverage` | Optical symptom approximation |
| 8 | AI Crop Recommend | `FarmerDashboard.jsx` | `/api/v1/intelligence/crop-recommendations`| `recommendations`| DESAgri APY / Soil | `test_farmer_workflows_phase4` | Random Forest 94% accuracy |
| 9 | Soil Health | `FarmerDashboard.jsx` | `/api/v1/intelligence/soil-health`| `soil_cards` | SHC National Grid | `test_all_50_modules_coverage` | Grid estimation; lab test preferred |
| 10| Fertilizer Advisory | `FarmerDashboard.jsx` | `/api/v1/intelligence/fertilizer-plan`| `fertilizer_plans`| ICAR SSNM NPK | `test_all_50_modules_coverage` | Crop-specific stoichiometric rules |
| 11| Crop Yield Predict | `FarmerDashboard.jsx` | `/api/v1/intelligence/yield-prediction`| `yield_predictions`| Historical Persistence | `test_all_50_modules_coverage` | Baseline preferred over GBR |
| 12| Sowing Date | `FarmerDashboard.jsx` | `/api/v1/intelligence/sowing-date`| `sowing_plans` | IMD GDD Indices | `test_all_50_modules_coverage` | Historical thermal window |
| 13| Harvest Readiness | `FarmerDashboard.jsx` | `/api/v1/intelligence/harvest-prediction`| `harvest_plans` | Cumulative GDD | `test_all_50_modules_coverage` | Moisture test confirmation needed |
| 14| Smart Irrigation | `FarmerDashboard.jsx` | `/api/v1/intelligence/smart-irrigation`| `irrigation_plans`| FAO-56 Penman-Monteith | `test_farmer_workflows_phase4` | Daily ET0 biophysical model |
| 15| Live Weather | `WeatherPage.jsx` | `/api/v1/weather/forecast` | `weather_cache` | IMD / NASA POWER | `test_farmer_workflows_phase4` | 0.25° grid interpolation |
| 16| Climate Risk | `WeatherPage.jsx` | `/api/v1/intelligence/climate-risk`| `climate_risks` | IMD Weather Extremes | `test_all_50_modules_coverage` | Threshold thermal/drought alerts |
| 17| Satellite Monitor | `FarmerDashboard.jsx` | `/api/v1/satellite/observe`| `satellite_scenes`| Sentinel-2 L2A BOA | `test_farmer_workflows_phase4` | On-demand AOI query via CDSE |
| 18| Soil Moisture | `FarmerDashboard.jsx` | `/api/v1/satellite/observe`| `soil_moisture` | Sentinel-2 NDWI | `test_all_50_modules_coverage` | Optical surface moisture only |
| 19| Crop Stress | `FarmerDashboard.jsx` | `/api/v1/satellite/crop-stress`| `crop_stress` | Sentinel-2 Red-Edge | `test_all_50_modules_coverage` | Spectral canopy drop alert |
| 20| Vegetation Index | `FarmerDashboard.jsx` | `/api/v1/satellite/observe`| `vegetation_index`| Multi-band Sentinel-2 | `test_all_50_modules_coverage` | NDVI, NDWI, EVI, SAVI engine |
| 21| Mandi Intelligence | `MarketPage.jsx` | `/api/v1/market/prices` | `mandi_prices` | AGMARKNET Daily Prices | `test_farmer_workflows_phase4` | e-NAM APMC yards reporting |
| 22| Mandi Price Forecast| `MarketPage.jsx` | `/api/v1/market/forecast` | `mandi_forecasts`| Single-Commodity Lag | `test_farmer_workflows_phase4` | 15-day rolling-origin model |
| 23| Best Selling Mandi | `MarketPage.jsx` | `/api/v1/market/selling-advisor`| `mandi_analytics`| Transport-Arbitrage Net | `test_farmer_workflows_phase4` | Freight cost estimation |
| 24| Crop Profitability | `MarketPage.jsx` | `/api/v1/market/economics` | `profit_plans` | Cost of Cultivation | `test_all_50_modules_coverage` | Input price volatility |
| 25| Digital Farm Twin | `FarmerDashboard.jsx` | `/api/v1/intelligence/twin/simulate`| `farm_twins` | Multi-Source Sensors | `test_all_50_modules_coverage` | Biophysical state simulation |
| 26| Crop Calendar | `FarmerDashboard.jsx` | `/api/v1/intelligence/crop-rotation`| `crop_calendars`| Phenology Stages | `test_all_50_modules_coverage` | Agro-climatic stage milestones |
| 27| Multi-Crop Planner | `FarmerDashboard.jsx` | `/api/v1/intelligence/farm-planner`| `farm_plans` | Intercropping Matrix | `test_all_50_modules_coverage` | Soil nutrient budget constraints |
| 28| Farm Expense Ledger| `FarmerDashboard.jsx` | `/api/v1/allied/finance/transactions`| `farm_expenses` | Local Farm Ledger | `test_all_50_modules_coverage` | Farmer-entered records |
| 29| Carbon Credit | `FarmerDashboard.jsx` | `/api/v1/allied/finance/summary`| `carbon_credits`| IPCC Tier-1 Methods | `test_all_50_modules_coverage` | Soil sequestration estimation |
| 30| Quality Grading | `FarmerDashboard.jsx` | `/api/v1/allied/quality/grade`| `quality_grades` | AGMARK Produce Rules | `test_all_50_modules_coverage` | Moisture/foreign matter metrics |
| 31| Agri Chatbot | `AssistantPage.jsx` | `/api/v1/assistant/chat` | `chat_sessions` | Gemini Multilingual | `test_all_50_modules_coverage` | Requires internet connection |
| 32| Voice Command | `AssistantPage.jsx` | `/api/v1/assistant/chat` | `voice_logs` | Web Speech API | `test_all_50_modules_coverage` | Browser speech recognition |
| 33| Govt Schemes | `FarmerDashboard.jsx` | `/api/v1/assistant/schemes` | `schemes_dir` | Central & State Schemes| `test_all_50_modules_coverage` | Official guideline repository |
| 34| Crop Insurance | `FarmerDashboard.jsx` | `/api/v1/allied/insurance/claims`| `insurance_claims`| PMFBY Guidelines | `test_all_50_modules_coverage` | Claims protocol guidance |
| 35| Expert Consult | `FarmerDashboard.jsx` | `/api/v1/assistant/knowledge`| `consultations` | KVK Extension DB | `test_all_50_modules_coverage` | Extension directory contacts |
| 36| Equipment Sharing | `FarmerDashboard.jsx` | `/api/v1/marketplace/equipment`| `equipments` | Local Equipment Hub | `test_all_50_modules_coverage` | Farmer peer-to-peer listings |
| 37| Agri Input Store | `FarmerDashboard.jsx` | `/api/v1/marketplace/products` | `inputs_store` | Seed/Fertilizer Registry| `test_all_50_modules_coverage` | Certified dealer listings |
| 38| FPO Cooperative | `FarmerDashboard.jsx` | `/api/v1/marketplace/warehouses`| `fpos` | SFAC / NABARD FPO List | `test_all_50_modules_coverage` | Regional cluster mapping |
| 39| Direct Farm to Consumer| `FarmerDashboard.jsx`| `/api/v1/marketplace/orders` | `d2c_products` | Farmer Direct Store | `test_all_50_modules_coverage` | Logistics partner integration |
| 40| Contract Farming | `FarmerDashboard.jsx` | `/api/v1/marketplace/qr-batches`| `contracts` | APEDA Contract Specs | `test_all_50_modules_coverage` | Legal framework templates |
| 41| Dairy Intelligence | `FarmerDashboard.jsx` | `/api/v1/allied/livestock` | `livestock_logs` | ICAR-NDRI Telemetry | `test_all_50_modules_coverage` | Lactation/SCC indicators |
| 42| Poultry Farming | `FarmerDashboard.jsx` | `/api/v1/allied/livestock` | `poultry_logs` | ICAR-CARI Benchmarks | `test_all_50_modules_coverage` | Feed conversion ratio rules |
| 43| Fisheries Intelligence| `FarmerDashboard.jsx`| `/api/v1/allied/fisheries/ponds`| `fisheries_logs`| ICAR-CIFA Telemetry | `test_all_50_modules_coverage` | Water chemistry telemetry |
| 44| Apiculture (Beekeeping)| `FarmerDashboard.jsx`| `/api/v1/allied/livestock` | `apiary_logs` | ICAR Hive Telemetry | `test_all_50_modules_coverage` | Foraging flora calendars |
| 45| Greenhouse Precision| `FarmerDashboard.jsx` | `/api/v1/allied/greenhouse/zones`| `greenhouse_logs`| ICAR-CIAE Telemetry | `test_all_50_modules_coverage` | VPD microclimate bounds |
| 46| Post-Harvest Storage| `FarmerDashboard.jsx` | `/api/v1/marketplace/warehouses`| `cold_storages` | WDRA Registry | `test_all_50_modules_coverage` | Warehouse capacity directory |
| 47| Agri News & Policies| `FarmerDashboard.jsx` | `/api/v1/assistant/knowledge`| `agri_news` | PIB / ICAR Bulletins | `test_all_50_modules_coverage` | Official RSS feeds |
| 48| Multilingual Support| `Navbar.jsx` | `/api/v1/auth/me` | `user_prefs` | Vernacular UI Bundles | `test_all_50_modules_coverage` | 12 Indian languages |
| 49| My AI/ML Research Lab| `FarmerDashboard.jsx` | `/api/v1/research/datasets` | `research_experiments`| Autonomous ML Lab | `test_research_lab_e2e` | 12-step experiment workflow |
| 50| Farmer Profile | `FarmerDashboard.jsx` | `/api/v1/auth/me` | `users` | LGD Master | `test_all_50_modules_coverage` | LGD-linked farmer identity |
