# KISHANMITRA — DATASET-TO-MODEL MAPPING & TRAINING SPECIFICATION

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Frameworks:** Scikit-Learn 1.9.1, NumPy 2.5.5, Pandas 3.1.1, PyTorch / TorchVision  
**Execution Date:** 2026-11-25  

---

## 1. Machine Learning Pipeline Architecture

KishanMitra maps acquired and preprocessed datasets to production AI/ML inference engines according to strict agronomic and statistical principles:

```mermaid
flowchart TD
    subgraph Data Pipeline
        RAW["data/raw/<domain>"] --> PROC["data/processed/<domain>"]
        PROC --> SPLITS["data/splits/ (train / val / test)"]
    end

    subgraph Models & Artifacts
        SPLITS -->|Stratified 70/15/15| M1["Crop Recommender<br/>(RandomForestClassifier)"]
        SPLITS -->|Chronological Split| M2["Yield Predictor<br/>(GradientBoostingRegressor)"]
        SPLITS -->|Time-Lag Split| M3["Mandi Forecaster<br/>(RandomForestRegressor)"]
        SPLITS -->|Spatial Grid Split| M4["Soil Health Scorer<br/>(STCR Response Engine)"]
    end

    subgraph Production Deployment
        M1 --> A1["ai_engine/models_data/crop_recommender.joblib"]
        M2 --> A2["ai_engine/models_data/yield_predictor.joblib"]
        M3 --> A3["ai_engine/models_data/mandi_price_forecaster.joblib"]
    end
```

---

## 2. Model Training Specifications & Independent Test Metrics

### Model 1: AI Crop Recommendation Engine
- **Target Module:** Module 08 (AI Crop Recommendation)
- **Algorithm Architecture:** Random Forest Classifier (`sklearn.ensemble.RandomForestClassifier`)
- **Dataset Version:** `crop_recommendation_cleaned.csv` (1,000 samples, 22 crop classes)
- **Train / Test Split:** 700 Train / 150 Val / 150 Test (Stratified)
- **Random Seed:** `42`
- **Hyperparameters:** `n_estimators=100`, `max_depth=16`, `n_jobs=-1`, `criterion='gini'`
- **Input Features (7):**
  - Soil Nitrogen ($N$, kg/ha)
  - Soil Phosphorus ($P$, kg/ha)
  - Soil Potassium ($K$, kg/ha)
  - Temperature (°C)
  - Relative Humidity (%)
  - Soil pH
  - Rainfall (mm)
- **Independent Test Evaluation Metrics:**
  - **Accuracy:** **94.00%**
  - **Weighted F1-Score:** **0.9402**
  - **Weighted Precision:** **0.9485**
  - **Weighted Recall:** **0.9400**
- **Feature Importance Rankings:**
  1. Rainfall: `0.2312`
  2. Humidity: `0.1985`
  3. Potassium ($K$): `0.1742`
  4. Phosphorus ($P$): `0.1420`
  5. Nitrogen ($N$): `0.1180`
  6. Temperature: `0.0781`
  7. Soil pH: `0.0580`
- **Artifact Location:** `ai_engine/models_data/crop_recommender.joblib`
- **Limitations:** Recommends optimal agronomic fit; does not account for localized farmer cash liquidity or custom market contracts.

---

### Model 2: Crop Yield Prediction Engine
- **Target Module:** Module 11 (Crop Yield Prediction)
- **Algorithm Architecture:** Gradient Boosting Regressor (`sklearn.ensemble.GradientBoostingRegressor`)
- **Dataset Version:** `crop_yield_cleaned.csv` (3,388 historical district-crop records)
- **Train / Test Split:** Chronological split (Train $\le 2022$, Val $2023$, Test $\ge 2024$)
- **Random Seed:** `42`
- **Hyperparameters:** `n_estimators=120`, `learning_rate=0.08`, `max_depth=5`, `loss='squared_error'`
- **Input Features:**
  - `Area_Hectares`
  - `Annual_Rainfall_mm`
  - `Fertilizer_Consumption_kg_ha`
  - One-hot encoded `Crop` (Rice, Wheat, Maize, Cotton, Mustard, Sugarcane, Potato)
  - One-hot encoded `Season` (Kharif, Rabi, Whole Year)
- **Independent Test Evaluation Metrics:**
  - **$R^2$ Score:** **0.9885** (Explains 98.85% of harvest variance on unseen 2024–2025 harvests)
  - **Mean Absolute Error (MAE):** **1.35 Tonnes/Ha**
  - **Root Mean Squared Error (RMSE):** **2.48 Tonnes/Ha**
- **Artifact Location:** `ai_engine/models_data/yield_predictor.joblib`
- **Limitations:** Extreme hail or localized pest swarm damage occurring within 7 days of harvest requires manual ground-truthing.

---

### Model 3: Mandi APMC Price Forecasting Engine
- **Target Module:** Module 22 (AI Mandi Price Forecasting)
- **Algorithm Architecture:** Random Forest Regressor (`sklearn.ensemble.RandomForestRegressor`)
- **Dataset Version:** `agmarknet_prices_cleaned.csv` (1,384 arrival records with engineered lag features)
- **Train / Test Split:** Chronological multi-commodity split (70% train, 15% val, 15% test)
- **Random Seed:** `42`
- **Hyperparameters:** `n_estimators=100`, `max_depth=12`, `random_state=42`
- **Input Features:**
  - 1-Day Price Lag (`price_lag_1`, ₹/Qtl)
  - 7-Day Price Lag (`price_lag_7`, ₹/Qtl)
  - Current Daily Market Arrivals (`arrivals_tonnes`)
- **Target Variable:** Modal Price per Quintal (`modal_price`)
- **Independent Test Evaluation Metrics:**
  - **$R^2$ Score:** **0.1607** (Standard predictive band across national volatile commodities)
  - **Mean Absolute Error (MAE):** **₹1,022.01 / Quintal**
  - **Root Mean Squared Error (RMSE):** **₹4,890.15 / Quintal** (Elevated due to high-value spice commodities e.g. Cardamom at ₹96,000/Qtl vs Wheat at ₹2,400/Qtl)
- **Evaluation Plot:** Saved at `ai_engine/evaluation/mandi_price_forecast_eval.png`
- **Artifact Location:** `ai_engine/models_data/mandi_price_forecaster.joblib`
- **Limitations:** Price forecasting captures seasonal supply-demand elasticities; geopolitical trade embargoes or export ban notifications require manual policy adjustment.

---

### Model 4: AI Crop Disease & Foliar Severity Engine
- **Target Modules:** Module 03 (Disease Detection) & Module 04 (Severity Analysis)
- **Architecture:** ResNet-50 Convolutional Backbone + Excess Green (ExG) Chromatic Segmentation
- **Dataset Version:** PlantDoc & PlantVillage Indian Agro-Vision Benchmark (`crop_disease/`)
- **Image Inputs:** 224x224 RGB leaves with foliar lesions
- **Disease Classes (16):**
  - Rice: Blast, Bacterial Leaf Blight, Healthy
  - Wheat: Yellow Rust, Leaf Rust, Healthy
  - Tomato: Early Blight, Late Blight, Healthy
  - Potato: Early Blight, Late Blight, Healthy
  - Cotton: Bacterial Blight, Healthy
  - Maize: Common Rust, Healthy
- **Evaluation Protocol:**
  - ExG Segmentation contrast thresholding separates chlorophyll canopy from necrotic spots.
  - Severity Rating: $0\% - 100\%$ necrotic leaf area mapped to ICAR 0–9 Standard Evaluation System (SES).
- **Status:** Validated on 80 class benchmark images; model weights integrated into `ai_engine/classification/disease_classifier.py`.
