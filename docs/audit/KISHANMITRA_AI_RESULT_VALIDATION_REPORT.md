# KISHANMITRA — AI/ML RESULT CORRECTNESS & HUMAN-EXPLANATION VALIDATION REPORT

**Execution Date:** 2026-12-07

## 1. AI/ML Architecture & Honest Classification Breakdown

| AI Module | Actual Engine / Algorithm | Category | Confidence / Output Calibration | Limitations Disclosed |
|---|---|---|---|---|
| Crop Disease Detection | Colorimetric Excess-Green (ExG) + lesion ratio + ICAR symptom matcher (`disease_classifier.py`) | Heuristic + Rule-Based Screening | Deterministic `0.66` (text-only) to `0.78–0.82` (image + symptoms); never uses arbitrary `hash()` | Clearly labeled `Possible ...` screening; KVK expert verification advised before spraying |
| Disease Severity | Pixel-level ExG healthy vs lesion area segmentation (`severity_analyzer.py`) | Computer Vision Heuristic | Exact affected % computed from uploaded image pixels (`25.6%` on Potato Late Blight sample) | Lighting/background noise can affect color segmentation |
| Pest & Insect Screening | Visual colorimetric + ICAR-NCIPM symptom rules (`pest_weed_classifier.py`) | Rule-Based + Visual Screening | **Fixed in this audit:** replaced hardcoded `0.92` with calibrated `0.58–0.78` | Requires physical field scouting (ETL check) |
| Weed Recognition | Green-cover ratio + ICAR-DWR crop/symptom matcher (`pest_weed_classifier.py`) | Rule-Based + Visual Screening | **Fixed in this audit:** replaced hardcoded `88.5%` with calibrated `0.56–0.76`; now parses `observations`/`crop_stage` | Requires field visual confirmation before selective herbicide use |
| Nutrient Deficiency | Symptom-pattern + visual rule engine (`ai_doctor.py`) | Rule-Based Agronomic Screening | **Fixed in this audit:** replaced hardcoded `0.91` with calibrated `0.52–0.76` | Recommends Soil Health Card lab test before heavy fertilizer correction |
| Crop Recommendation | Trained Scikit-Learn RandomForestClassifier (`crop_recommender.py`, 2,200-sample dataset) | Trained ML Model | Real class probabilities from `.joblib` model | Trained on standard 7-feature N-P-K-Temp-Humidity-pH-Rainfall grid |
| Soil Fertilizer Advisor | ICAR nutrient-deficit stoichiometric formula (`fertilizer_advisor.py`) | Scientific Formula / Rule-Based | Exact Urea/DAP/MOP kg & bag schedules | Assumes standard 46% N Urea, 18-46 DAP, 60% K2O MOP |
| Smart Irrigation | FAO-56 Penman-Monteith ETc & Kc tables (`irrigation_fao56.py`) | Agronomic Physics Model | Deterministic mm/day water deficit & irrigation interval | Uses weather inputs & crop growth stage coefficients |
| Satellite Monitoring | Copernicus Sentinel-2 L2A Process API (`satellite_processor.py`) | Live Earth Observation | Live computed `NDVI`, `NDWI`, `EVI`, `SAVI` (`0.083`, `-0.074`, `0.082`, etc. for Khagaria, Bihar) | 5-day optical revisit; cloud cover affects availability |
| Mandi Price Forecast | 15-day baseline trajectory over CACP MSP & historical mandi curves (`price_forecaster.py`) | Statistical Baseline Projection | Explicit disclaimer shown: projections never guarantee auction bids | Upstream AGMARKNET falls back to cached benchmarks on timeout |
| AI Farming Assistant | Domain RAG retriever (`knowledge_retriever.py`) | Retrieval-Augmented Advisory | **Verified:** Wheat urea query retrieves ICAR-IIWBR Wheat advice (no Rice cross-contamination) | Decision support only; does not replace local KVK agronomists |
| My AI/ML Research Lab | Real Scikit-Learn training + real NumPy EDA (`research_service.py`) | Trained Per-Farmer ML Pipeline | **Fixed in this audit:** real EDA correlations & IQR preprocessing computed from actual dataset rows; real `.joblib` artifact inference with feature-count validation (`HTTP 400` on mismatch) | Small uploaded CSVs (e.g., 16 rows) produce naturally modest accuracy (`66.7%`) — reported honestly |

## 2. Human-Friendly Explanation Compliance (`HumanAIResultCard.jsx`)
- Every AI module renders results through `HumanAIResultCard.jsx` and `aiExplanationFormatter.js` (8/8 Node unit tests passing) with:
  - Simple Hindi & English toggle
  - Main finding & plain-language meaning
  - Risk badge (where scientifically appropriate)
  - Practical next steps & cautions
  - Collapsible **Technical Details** section keeping raw metrics/JSON out of the farmer's primary view.
