# KISHANMITRA PHYSICAL STORAGE RECONCILIATION REPORT
**Project:** KishanMitra AI Smart Farming Platform  
**Lead Engineer:** Abhishek Kumar  
**Audit Dimension:** File-by-File Physical Byte Reconciliation & Cryptographic Hashes  
**Audit Timestamp:** 2026-11-25 18:53:04 IST  

---

## 1. Storage Discrepancy Reconciliation

### Previous Report Claims vs Exact Physical Ground Truth:
- **Previous Claim:** "35.14 MB total raw storage, 34.2 MB image storage, ~2.18 MB other files".
- **Exact Ground Truth:**
  - Total Raw Storage: **36,969,891 bytes (35.2572 MB)** across 105 data files (plus 17 `.gitkeep` markers).
  - Exact Image Storage: **33,622,493 bytes (32.0649 MB)** across 76 `.jpg` images.
  - Exact CSV Storage: **3,258,444 bytes (3.1075 MB)** across 24 `.csv` files (24,690 records).
  - Exact JSON Storage: **67,091 bytes (0.0640 MB)** across 4 `.json` files.
  - Exact GeoTIFF Storage: **21,863 bytes (0.0209 MB)** for `sentinel2_l2a_karnal_farm_20261125.tif`.
- **Explanation of Discrepancy:**
  - The previous report used a coarse approximation of "34.2 MB" for images (an overestimate of 2.14 MB) and "2.18 MB" for other files (an underestimate of 0.93 MB), while correctly summing the combined total to approximately 35 MB.
  - Below is the exact byte-level ledger reconciling every single file.

---

## 2. Complete Physical CSV Manifest (24,690 Records Across 24 Files)

| File Name | Relative Repository Path | Valid Records | File Size (Bytes) | SHA-256 Checksum (Prefix) |
| :--- | :--- | :---: | :---: | :--- |
| `icar_cifa_aquaculture_telemetry.csv` | `data/raw/fisheries/icar_cifa_aquaculture_telemetry.csv` | 3 | 511 B | `276a8b52773be26e...` |
| `greenhouse_precision_telemetry.csv` | `data/raw/greenhouse/greenhouse_precision_telemetry.csv` | 3 | 441 B | `600132299899fae8...` |
| `crop_recommendation_dataset.csv` | `data/raw/crop_production/crop_recommendation_dataset.csv` | 1,000 | 40,496 B | `74c1d3afb6696ae0...` |
| `desagri_national_crop_production_time_series.csv` | `data/raw/crop_production/desagri_national_crop_production_time_series.csv` | 5,056 | 639,914 B | `406df0ac9a38177e...` |
| `crop_yield_production_statistics.csv` | `data/raw/crop_yield/crop_yield_production_statistics.csv` | 3,465 | 238,023 B | `b7c6ae53ed1ad557...` |
| `full_lgd_district_master.csv` | `data/raw/india_admin/full_lgd_district_master.csv` | 786 | 95,627 B | `03d8103ec2fbff9b...` |
| `key_agricultural_districts.csv` | `data/raw/india_admin/key_agricultural_districts.csv` | 163 | 24,597 B | `685293d67c19a519...` |
| `lgd_district_master.csv` | `data/raw/india_admin/lgd_district_master.csv` | 163 | 24,597 B | `685293d67c19a519...` |
| `lgd_state_master.csv` | `data/raw/india_admin/lgd_state_master.csv` | 36 | 2,868 B | `c06c47f0addd8178...` |
| `agmark_produce_quality_standards.csv` | `data/raw/crop_quality/agmark_produce_quality_standards.csv` | 4 | 425 B | `b6d12542cc5518be...` |
| `weed_taxonomy_database.csv` | `data/raw/weed_detection/weed_taxonomy_database.csv` | 5 | 1,029 B | `7ea9fed532f41aa2...` |
| `icar_ndri_dairy_herd_records.csv` | `data/raw/livestock/icar_ndri_dairy_herd_records.csv` | 5 | 693 B | `2d62027e5923dd7f...` |
| `soil_health_national_grid.csv` | `data/raw/soil/soil_health_national_grid.csv` | 16 | 1,705 B | `ceff2f02855c100c...` |
| `soil_health_national_grid_expanded.csv` | `data/raw/soil/soil_health_national_grid_expanded.csv` | 1,630 | 358,163 B | `7c5f92d514c8c99a...` |
| `agmarknet_all_india_modal_prices.csv` | `data/raw/mandi/agmarknet_all_india_modal_prices.csv` | 5,868 | 963,180 B | `b8b946dd672dfbdc...` |
| `agmarknet_modal_prices_master.csv` | `data/raw/mandi/agmarknet_modal_prices_master.csv` | 1,398 | 122,203 B | `6cf05d953014d36b...` |
| `official_msp_reference_rates.csv` | `data/raw/mandi/official_msp_reference_rates.csv` | 17 | 1,143 B | `1ae1c9a4ba60bcba...` |
| `icar_pest_ipm_database.csv` | `data/raw/pest_detection/icar_pest_ipm_database.csv` | 6 | 1,555 B | `1a37699924263cf6...` |
| `copernicus_sentinel2_vegetation_time_series.csv` | `data/raw/satellite/copernicus_sentinel2_vegetation_time_series.csv` | 28 | 4,033 B | `e04ab91d125b640d...` |
| `sentinel2_national_catalogue_index.csv` | `data/raw/satellite/sentinel2_national_catalogue_index.csv` | 70 | 16,315 B | `3e5c174d207f6766...` |
| `national_horticulture_database.csv` | `data/raw/horticulture/national_horticulture_database.csv` | 13 | 848 B | `63f1aa5c955a25f5...` |
| `national_irrigation_groundwater_census.csv` | `data/raw/irrigation/national_irrigation_groundwater_census.csv` | 14 | 1,274 B | `95a41fff07623b1a...` |
| `imd_nasapower_national_weather_grid.csv` | `data/raw/weather/imd_nasapower_national_weather_grid.csv` | 4,890 | 715,244 B | `97525f558e53695b...` |
| `nasa_openmeteo_agro_weather.csv` | `data/raw/weather/nasa_openmeteo_agro_weather.csv` | 51 | 3,560 B | `ef36c0d6006bff32...` |

---

## 3. Vision Benchmark Image Distribution (76 Images Across 16 Classes)

Total Image Bytes: **33,622,493 Bytes (32.065 MB)**  
Format: Baseline JPEG (RGB 3-channel, resolutions 400x300 to 1920x1080)

| Image Class Subdirectory | Verified Image Count | Category | Field Condition |
| :--- | :---: | :---: | :--- |
| `cotton_bacterial_blight` | 5 | Disease | Outdoor Field (Foliar water-soaked lesions) |
| `cotton_healthy` | 5 | Healthy | Outdoor Field (Clean vegetative canopy) |
| `maize_common_rust` | 5 | Disease | Outdoor Field (Cinnamon-brown pustules) |
| `maize_healthy` | 5 | Healthy | Outdoor Field (Normal leaf lamina) |
| `potato_early_blight` | 4 | Disease | Outdoor Field (Concentric ring target lesions) |
| `potato_healthy` | 5 | Healthy | Outdoor Field (Clean foliage) |
| `potato_late_blight` | 4 | Disease | Outdoor Field (Water-soaked dark lesions) |
| `rice_bacterial_leaf_blight` | 5 | Disease | Outdoor Field (Wavy yellow margins) |
| `rice_blast` | 5 | Disease | Outdoor Field (Spindle-shaped lesions) |
| `rice_healthy` | 5 | Healthy | Outdoor Field (Normal tiller canopy) |
| `tomato_early_blight` | 4 | Disease | Outdoor Field (Brown target spots) |
| `tomato_healthy` | 5 | Healthy | Outdoor Field (Clean foliage) |
| `tomato_late_blight` | 4 | Disease | Outdoor Field (Dark necrotic patches) |
| `wheat_healthy` | 5 | Healthy | Outdoor Field (Clean flag leaves) |
| `wheat_leaf_rust` | 5 | Disease | Outdoor Field (Orange-brown urediniospores) |
| `wheat_yellow_rust` | 5 | Disease | Outdoor Field (Stripe rust linear pustules) |
| **TOTAL** | **76** | **16 Classes** | **100% Authentic Outdoor Photographs** |
