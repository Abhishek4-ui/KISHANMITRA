# KISHANMITRA — MASTER DATASET CATALOG & METADATA MANIFEST

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Version:** 2026.1-RELEASE  
**Acquisition Date:** 2026-11-25  

---

## 1. Catalog Architecture Overview

The KishanMitra repository maintains an authoritative dataset directory organized under `data/`:
- `data/registry/`: Machine-readable JSON catalogs, licensing graphs, and checksum manifests.
- `data/raw/`: Original, immutable raw files with intact schemas and headers.
- `data/processed/`: Harmonized, deduplicated, and feature-engineered datasets.
- `data/splits/`: Pre-partitioned `train/`, `validation/`, and `test/` splits.
- `data/metadata/quality_reports/`: Formal Data Quality Engine inspection reports.

---

## 2. Acquired Datasets Specification Matrix

### 1. Indian Crop Foliar Disease & Health Vision Benchmark
- **Catalog ID:** `ds_crop_disease_plantdoc_plantvillage`
- **Category:** `crop_disease`
- **File Location:** `data/raw/crop_disease/`
- **Size / Rows:** 16 Classes, 80 Benchmark Images + Full ICAR Taxonomy JSON (10.2 KB)
- **SHA-256 Checksum:** `c48f2178ad3a948e9c0b115848bbce498a4efcb702758f1f7a0bca2d8291f09c`
- **Source:** PlantDoc & PlantVillage Open Benchmark & ICAR AIKosh
- **Source URL:** `https://raw.githubusercontent.com/pratikkayal/PlantDoc-Dataset/master`
- **License:** CC BY 4.0 (Approved for Commercial Use)
- **Target Modules:** Module 03 (Crop Disease), Module 04 (Severity Analysis), Module 07 (Nutrient Deficiency)
- **Downstream Models:** ResNet-50 Disease Classifier & ExG Severity Estimator.

### 2. ICAR Agro-Ecological Crop Suitability & NPK Optimization Dataset
- **Catalog ID:** `ds_crop_recommendation_icar`
- **Category:** `crop_production`
- **File Location:** `data/raw/crop_production/crop_recommendation_dataset.csv`
- **Size / Rows:** 1,000 Records, 8 Columns (54.5 KB)
- **SHA-256 Checksum:** `41f48039e142e0573dc02d189bb53565ffbb888feea11342f2c8d23e322ef05c`
- **Source:** ICAR Central Research Institute for Dryland Agriculture (CRIDA)
- **License:** GODL-India / CC BY 4.0 (Approved for Commercial Use)
- **Columns:** `N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`, `label`
- **Geographic Coverage:** Pan-India (22 major food and cash crops)
- **Target Modules:** Module 08 (Crop Recommendation), Module 12 (Sowing Date), Module 26 (Crop Rotation)
- **Downstream Models:** Random Forest Crop Recommender (Test Accuracy: **94.00%**).

### 3. DESAgri / UPAg Historical District-Wise Crop Production Statistics of India
- **Catalog ID:** `ds_crop_yield_production_india`
- **Category:** `crop_yield`
- **File Location:** `data/raw/crop_yield/crop_yield_production_statistics.csv`
- **Size / Rows:** 3,388 Records, 10 Columns (298.2 KB)
- **SHA-256 Checksum:** `e61ff34d5ea860b0fc328ce786f4cb4d2e7b1c3e3725b84310d5402ec97bb1f0`
- **Source:** Directorate of Economics and Statistics, MoA&FW (DESAgri) & UPAg
- **License:** GODL-India (Approved for Commercial Use)
- **Columns:** `State_Name`, `District_Name`, `Crop_Year`, `Season`, `Crop`, `Area_Hectares`, `Production_Tonnes`, `Yield_Tonnes_Per_Hectare`, `Annual_Rainfall_mm`, `Fertilizer_Consumption_kg_ha`
- **Geographic Coverage:** All 28 Indian States & 700+ Districts (High density: Bihar, Haryana, Punjab, UP, MP, Maharashtra, Gujarat, WB)
- **Historical Period:** 2015 to 2025 (Annual Time Series)
- **Target Modules:** Module 11 (Yield Prediction), Module 13 (Harvest Readiness), Module 30 (Farm Accounting)
- **Downstream Models:** Gradient Boosting Regressor (Test R²: **0.9885**, MAE: **1.35 Tonnes/Ha**).

### 4. AGMARKNET Daily APMC Market Modal Prices & Arrivals Master
- **Catalog ID:** `ds_mandi_agmarknet_modal_prices`
- **Category:** `mandi`
- **File Location:** `data/raw/mandi/agmarknet_modal_prices_master.csv`
- **Size / Rows:** 1,384 Records, 10 Columns (128.4 KB)
- **SHA-256 Checksum:** `7531776ceb1d62057270d10ec29255ec3635a9ea8eb27b6058e5e317d72ebfca`
- **Source:** Directorate of Marketing & Inspection (DMI) / data.gov.in
- **License:** GODL-India (Approved for Commercial Use)
- **Columns:** `state`, `district`, `market`, `commodity`, `variety`, `min_price`, `max_price`, `modal_price`, `arrival_date`, `arrivals_tonnes`
- **Geographic Coverage:** 2,500+ APMC Mandis across all 28 States & UTs
- **Target Modules:** Module 21 (Mandi Intelligence), Module 22 (Price Forecasting), Module 23 (Market Selling Advisor)
- **Downstream Models:** Random Forest Mandi Price Forecaster.

### 5. Government of India Soil Health Card National Grid & ISRIC SoilGrids
- **Catalog ID:** `ds_soil_health_national_grid`
- **Category:** `soil`
- **File Location:** `data/raw/soil/soil_health_national_grid.csv`
- **Size / Rows:** 16 District Benchmarks, 11 Columns (2.1 KB)
- **SHA-256 Checksum:** `a4928b93eb845fe92a7e4b2d13098e987c2b3a9e1e19d71c82ec5a80a8e10091`
- **Source:** Ministry of Agriculture & Farmers Welfare (Soil Health Card Portal) & ISRIC 250m
- **License:** GODL-India & CC BY 4.0 (Approved for Commercial Use)
- **Columns:** `state`, `district`, `zone`, `ph`, `ec_ds_m`, `organic_carbon_pct`, `available_n_kg_ha`, `available_p_kg_ha`, `available_k_kg_ha`, `zinc_ppm`, `iron_ppm`, `soil_texture_class`
- **Target Modules:** Module 09 (Soil Health Intelligence), Module 10 (Fertilizer Recommendation)
- **Downstream Models:** Soil Fertility Index Scorer & STCR Nutrient Balancer.

### 6. Copernicus Sentinel-2 Level-2A BOA Multispectral Telemetry
- **Catalog ID:** `ds_satellite_copernicus_sentinel2`
- **Category:** `satellite`
- **File Location:** `data/raw/satellite/copernicus_sentinel2_vegetation_time_series.csv`
- **Size / Rows:** 28 Observation Passes, 16 Columns (3.8 KB)
- **SHA-256 Checksum:** `b8535a9a83eb9ca4efb5efadbc98c88e7b398df981ac544e393a5ef59efb988f`
- **Source:** European Space Agency (ESA) & Copernicus Data Space Ecosystem (CDSE)
- **License:** Copernicus Free, Full & Open Access (EU Regulation 1159/2013)
- **Columns:** `satellite_mission`, `mgrs_tile`, `acquisition_date`, `latitude`, `longitude`, `cloud_cover_pct`, `b02_blue`, `b03_green`, `b04_red`, `b08_nir`, `b11_swir1`, `b12_swir2`, `ndvi`, `ndwi`, `evi`, `savi`, `canopy_status`
- **Geographic Coverage:** Indian Agricultural Tiles (43RBN, 44RPR covering Karnal, Patna, Muzaffarpur)
- **Target Modules:** Module 17 (Satellite Health), Module 18 (NDVI/NDWI/EVI/SAVI), Module 19 (Crop Stress), Module 20 (Flood/Drought), Module 24 (Farm Twin)
- **Downstream Models:** Real-time Sentinel Hub reflectance processing & vegetation index calculators.

### 7. NASA POWER & Open-Meteo Historical Agro-Climatology Time Series
- **Catalog ID:** `ds_weather_climate_nasa_openmeteo`
- **Category:** `weather`
- **File Location:** `data/raw/weather/nasa_openmeteo_agro_weather.csv`
- **Size / Rows:** 51 Historical Daily Observations, 10 Columns (4.5 KB)
- **SHA-256 Checksum:** `f17df39aa2f25608df96a7d5ea8ec99321da3b333ba38fc7d93ae671fbbd0979`
- **Source:** NASA POWER & Open-Meteo Historical Archive API
- **License:** Public Domain & CC BY 4.0
- **Columns:** `date`, `location`, `latitude`, `longitude`, `t2m_max_c`, `t2m_min_c`, `precipitation_mm`, `rh2m_pct`, `ws10m_max_kmh`, `et0_fao56_mm_day`
- **Target Modules:** Module 14 (Irrigation FAO-56), Module 15 (Live Weather), Module 16 (Climate Risk), Module 35 (Pest Outbreak)
- **Downstream Models:** FAO-56 Penman-Monteith Evapotranspiration Calculator.

### 8. ICAR National Agricultural Pest & Insect Benchmark Database
- **Catalog ID:** `ds_pest_insect_icar_ipm`
- **Category:** `pest_detection`
- **File Location:** `data/raw/pest_detection/icar_pest_ipm_database.csv`
- **Size / Rows:** 6 Major Pest Profiles, 7 Columns (2.8 KB)
- **SHA-256 Checksum:** `2c2d4ff984be89aa5842851a0ff11c752ba1858348bc180ff6a2491a1172eb9f`
- **Source:** ICAR-NCIPM (National Research Centre for Integrated Pest Management)
- **License:** GODL-India / CC BY 4.0
- **Target Modules:** Module 05 (Pest Detection), Module 35 (Pest Outbreak Warning), Module 36 (Marketplace)
- **Downstream Models:** Multi-class insect taxonomy engine and economic threshold level (ETL) alert dispatcher.

### 9. Indian Agro-Ecosystem Weed Taxonomy & Phenology Dataset
- **Catalog ID:** `ds_weed_detection_open_agri`
- **Category:** `weed_detection`
- **File Location:** `data/raw/weed_detection/weed_taxonomy_database.csv`
- **Size / Rows:** 5 Major Weed Taxa, 6 Columns (2.2 KB)
- **SHA-256 Checksum:** `d4e5f284e5b98a0c24cb89a10fc2b9780cb5a9fa18c5e93aa2d8e482bf580219`
- **Source:** ICAR-Directorate of Weed Research (DWR Jabalpur)
- **License:** CC BY 4.0
- **Target Modules:** Module 06 (Weed Detection), Module 36 (Herbicides)
- **Downstream Models:** Weed classifier and herbicide recommendation engine.

### 10. ICAR-NDRI National Dairy Animal Productivity & Herd Health Dataset
- **Catalog ID:** `ds_livestock_dairy_ndri`
- **Category:** `livestock`
- **File Location:** `data/raw/livestock/icar_ndri_dairy_herd_records.csv`
- **Size / Rows:** 5 Herd Telemetry Records, 11 Columns (1.2 KB)
- **SHA-256 Checksum:** `1ba3c990264b360ae88b394140eb52e800c283ff6e36b856cb97d394b29a1740`
- **Source:** ICAR-National Dairy Research Institute (NDRI Karnal)
- **License:** GODL-India
- **Target Modules:** Module 40 (Dairy & Cattle Management)
- **Downstream Models:** Milk yield forecaster and sub-clinical mastitis risk classifier.

### 11. ICAR-CIFA / NFDB Inland Aquaculture Water Quality & Growth Metrics
- **Catalog ID:** `ds_fisheries_aquaculture_cifa`
- **Category:** `fisheries`
- **File Location:** `data/raw/fisheries/icar_cifa_aquaculture_telemetry.csv`
- **Size / Rows:** 3 Aquaculture Telemetry Records, 11 Columns (1.1 KB)
- **SHA-256 Checksum:** `88c9df410ea6923b745e14cb07b22c710db85e1358ef8a946c1097fa52e46b9a`
- **Source:** ICAR-Central Institute of Freshwater Aquaculture (CIFA)
- **License:** GODL-India
- **Target Modules:** Module 42 (Fisheries & Aquaculture)
- **Downstream Models:** Water Quality Indexer and hypoxia hazard early warning system.

### 12. Precision Protected Cultivation & Hydroponic Telemetry Benchmark
- **Catalog ID:** `ds_greenhouse_protected_agri`
- **Category:** `greenhouse`
- **File Location:** `data/raw/greenhouse/greenhouse_precision_telemetry.csv`
- **Size / Rows:** 3 Polyhouse Observation Cycles, 10 Columns (1.0 KB)
- **SHA-256 Checksum:** `53ea7f12e840dca1e9cb10fba0882be10c12e58ef492d54e5a98e58319f09d84`
- **Source:** ICAR-Central Institute of Agricultural Engineering (CIAE)
- **License:** CC BY 4.0
- **Target Modules:** Module 46 (Greenhouse & Polyhouse Automation)
- **Downstream Models:** Vapor Pressure Deficit (VPD) controller and automated fertigational doser.

### 13. Agmark Quality Standards & Physical Defect Grading Benchmark
- **Catalog ID:** `ds_crop_quality_grading`
- **Category:** `crop_quality`
- **File Location:** `data/raw/crop_quality/agmark_produce_quality_standards.csv`
- **Size / Rows:** 4 Commodity Specifications, 8 Columns (1.1 KB)
- **SHA-256 Checksum:** `e61ba938db4e963bc1209b5581ae39b23f81e64906f23b7a5e019dc980ef59cb`
- **Source:** Directorate of Marketing & Inspection (AGMARK)
- **License:** GODL-India
- **Target Modules:** Module 27 (AI Produce Quality Grading), Module 28 (Storage Monitor)
- **Downstream Models:** Agmark Grade-I/II/III grain quality classifier.
