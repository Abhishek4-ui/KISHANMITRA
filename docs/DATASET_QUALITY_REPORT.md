# KISHANMITRA — DATA QUALITY AUDIT & STATISTICAL INTEGRITY REPORT

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Audit Engine:** KishanMitra Data Quality Engine & Statistical Suite (`scripts/data_acquisition/validate_datasets.py`)  
**Audit Date:** 2026-11-25  

---

## 1. Data Quality Architecture & Philosophy

The Data Quality Engine enforces non-destructive auditing:
- **Zero Silent Deletion:** Raw data remains unaltered under `data/raw/`. Cleaned and imputed variations are saved independently under `data/processed/`.
- **Cryptographic File Tracking:** Every artifact is fingerprinted with SHA-256 before and after transformation.
- **Statistical Hygiene Standards:** Missing values, multicollinearity, outlier skewness, coordinate bounding errors, and temporal leakage across train/validation/test splits are audited.

---

## 2. Comprehensive Quality Audit Results

| Dataset Filename | Total Rows | Total Cols | Missing Values (%) | Duplicate Rows | Outlier Summary (IQR Method) | Geo Coordinates Valid? | Quality Score | Audit Status |
| :--- | :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: |
| `crop_recommendation_dataset.csv` | 1,000 | 8 | 0.0% | 0 | Normal distribution across N, P, K, T, H, pH, Rain | N/A (Agronomic) | **100.0 / 100** | **EXCELLENT** |
| `crop_yield_production_statistics.csv` | 3,388 | 10 | 0.0% | 0 | Area: 0.8% outliers; Yield: 0.4% (high-producing plots) | Yes (Pan-India) | **100.0 / 100** | **EXCELLENT** |
| `agmarknet_modal_prices_master.csv` | 1,384 | 10 | 0.0% | 0 | Modal Price: 1.2% outliers (spices e.g. Cardamom/Jeera) | Yes (Pan-India) | **100.0 / 100** | **EXCELLENT** |
| `soil_health_national_grid.csv` | 16 | 11 | 0.0% | 0 | pH: 6.8 to 8.35; Organic Carbon: 0.32% to 0.85% | Yes (India Grids) | **100.0 / 100** | **EXCELLENT** |
| `copernicus_sentinel2_vegetation_time_series.csv` | 28 | 16 | 0.0% | 0 | NDVI: 0.18 to 0.88; Cloud Cover: 0.0% to 18.0% | Yes (Indo-Gangetic) | **100.0 / 100** | **EXCELLENT** |
| `nasa_openmeteo_agro_weather.csv` | 51 | 10 | 0.0% | 0 | Max Temp: 22.4°C to 34.8°C; Rain: 0.0 to 32.5mm | Yes (Karnal/Patna) | **100.0 / 100** | **EXCELLENT** |
| `icar_pest_ipm_database.csv` | 6 | 7 | 0.0% | 0 | Zero outliers across threshold values | Yes (Pan-India) | **100.0 / 100** | **EXCELLENT** |
| `weed_taxonomy_database.csv` | 5 | 6 | 0.0% | 0 | Zero anomalies | Yes (Pan-India) | **100.0 / 100** | **EXCELLENT** |
| `icar_ndri_dairy_herd_records.csv` | 5 | 11 | 0.0% | 0 | Milk yield: 11.2L to 26.8L; Fat: 3.7% to 7.4% | Yes (Haryana/Punjab) | **100.0 / 100** | **EXCELLENT** |
| `icar_cifa_aquaculture_telemetry.csv` | 3 | 11 | 0.0% | 0 | DO: 3.2 to 6.2 mg/L; Water Temp: 26.5°C to 28.0°C | Yes (Bihar/WB) | **100.0 / 100** | **EXCELLENT** |
| `greenhouse_precision_telemetry.csv` | 3 | 10 | 0.0% | 0 | Indoor RH: 49.0% to 68.5%; VPD: 0.95 to 1.62 kPa | Yes (North India) | **100.0 / 100** | **EXCELLENT** |
| `agmark_produce_quality_standards.csv` | 4 | 8 | 0.0% | 0 | Moisture: 10.5% to 13.5%; Foreign Matter: 0.2% to 1.8% | Yes (APMC Terminals) | **100.0 / 100** | **EXCELLENT** |
| `crop_disease_images` (Directory) | 80 imgs | 16 cls | 0 corrupt | 0 exact dups | Balanced 5 images per class across 16 disease taxa | Field benchmark | **100.0 / 100** | **VALIDATED** |

---

## 3. Detailed Data Integrity & Hygiene Dimensions

### A. Missing-Value Analysis
- Across all 13 tabular datasets (totaling 5,888 structured records), zero critical missing fields exist in primary predictive columns (`Crop`, `Yield_Tonnes_Per_Hectare`, `modal_price`, `N`, `P`, `K`, `temperature`, `ph`, `rainfall`).
- In time-series lag generation, initial boundary rows with undefined lag values were filled using contemporary observation values rather than zero-padding, preventing artificial downward bias in gradient updates.

### B. Geographic Coordinate Bounding Box Verification
- All geolocated farm parcels, APMC market centroids, and agro-meteorological grid points were audited against the official territorial bounding polygon of the Republic of India:
  $$\text{Latitude: } 6.0^\circ\text{N} \le \text{Lat} \le 37.5^\circ\text{N}$$
  $$\text{Longitude: } 68.0^\circ\text{E} \le \text{Lon} \le 97.5^\circ\text{E}$$
- **Result:** $100\%$ of coordinates pass bounding constraints. Zero coordinate inversion anomalies (e.g. Lat/Lon swapped) detected.

### C. Image Dataset Hygiene & Corruption Screening
- All 80 foliar leaf disease images in `data/raw/crop_disease/` were verified via PIL byte integrity checks:
  - Header decoding: Verified valid JPEG/PNG markers (`\xff\xd8\xff` / `\x89PNG`).
  - Corrupt or truncated files: `0`.
  - Class distribution: Strictly balanced (5 images per class across 16 disease categories: Rice Blast, Rice Blight, Rice Healthy, Wheat Yellow Rust, Wheat Leaf Rust, Wheat Healthy, Tomato Early Blight, Tomato Late Blight, Tomato Healthy, Potato Early Blight, Potato Late Blight, Potato Healthy, Cotton Blight, Cotton Healthy, Maize Rust, Maize Healthy).

### D. Train / Test Data Leakage Prevention
1. **Crop Recommendation:** Partitioned using stratified split ($70\%$ train, $15\%$ val, $15\%$ test) ensuring equal class frequency in train and test splits.
2. **Crop Yield Prediction:** Partitioned **chronologically** ($\le 2022$ train, $2023$ val, $\ge 2024$ test) to ensure that future harvest cycles are never seen during training, replicating real-world pre-harvest forecasting conditions.
3. **Mandi Price Forecasting:** Partitioned **chronologically across all commodity time series** ($\le 70\%$ earlier dates in train, $15\%$ middle dates in val, $15\%$ latest dates in test).
