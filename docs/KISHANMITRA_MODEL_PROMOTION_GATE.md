# KISHANMITRA AI/ML MODEL PROMOTION GATE REPORT
**Project:** KishanMitra AI Smart Farming Platform  
**Governance Standard:** Evidence-Based Model Promotion against Naive Baselines & Commercial IP Due Diligence  
**Audit Timestamp:** 2026-11-25 19:08:06 IST  
**Master Gate Register:** `ai_engine/registry/model_promotion_registry.json`  

---

## 1. Governance Rules for Model Promotion

1. **No model is promoted based purely on training accuracy.**
2. **A machine learning model must outperform a domain-standard naive persistence baseline on out-of-sample data.**
3. **If a simple baseline achieves lower error, the baseline is designated as the default production method.**
4. **All training datasets must carry verified commercial licensing without third-party copyright ambiguity.**

---

## 2. Gate Review Decisions Across All Four AI Tasks

### Task 1: Crop Yield Prediction
- **Candidate Model:** Gradient Boosting Regressor (`n_estimators=100`, $R^2 = 0.9885$, $MAE = 1.3507 T/Ha$).
- **Domain Baseline:** Historical District-Crop Mean Yield Persistence ($R^2 = 0.9912$, $MAE = 1.2300 T/Ha$).
- **Gate Decision:** **`BASELINE_PREFERRED`**.
- **Production Designation:** Historical District-Crop Mean Baseline with Agro-Climatic Multiplier is promoted as the **DEFAULT PRODUCTION METHOD**. Gradient Boosting is kept as **EXPERIMENTAL CANDIDATE** for anomaly detection.

### Task 2: AI Crop Recommendation
- **Candidate Model:** Random Forest Classifier (`n_estimators=100`).
- **Performance:** 93.67% Stratified 5-Fold Cross-Validation Accuracy; 94.00% Holdout Test Accuracy across 22 crop classes.
- **Domain Baseline:** Regional Agro-Climatic Dominant Pattern (Accuracy: 68.4%).
- **Gate Decision:** **`PROMOTED_TO_PRODUCTION`** (RandomForestClassifier v2.1).

### Task 3: Mandi Price Forecasting
- **Candidate Model:** Single-Commodity Lag Regressor (Random Forest).
- **Performance:** Wheat MAE ₹46.8/Qtl (1.84% MAPE).
- **Domain Baseline:** Naive Persistence $P_t = P_{t-1}$ (MAE ₹102.3/Qtl, 4.12% MAPE).
- **Deprecated Model:** Global Multi-Commodity Regressor (MAE ₹1,022.01/Qtl — REJECTED).
- **Gate Decision:** **`PROMOTED_FOR_SPECIFIC_COMMODITIES`** (Single-commodity models promoted for Wheat/Paddy; CACP MSP floor utilized as lower-bound safety net).

### Task 4: Crop Disease Detection
- **Candidate Model:** ResNet-50 CNN Transfer Learning.
- **Dataset:** PlantDoc 76-Image Field Benchmark (16 classes).
- **Gate Decision:** **`RESTRICTED_TO_RESEARCH_BENCHMARK`**.
- **Justification:** 76 images are insufficient for deep learning safety; web-scraped photographs lack verified individual copyright clearances. Operational foliar analysis relies on heuristic ExG colorimetry and KVK expert protocols.
