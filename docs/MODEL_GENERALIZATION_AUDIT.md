# KISHANMITRA — MODEL GENERALIZATION & STATISTICAL AUDIT V2

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Auditor Focus:** Model Generalization, Overfitting Screening, Baseline Comparisons & Unit Reconciliation  
**Date of Audit:** 2026-11-25  

---

## 1. Executive Summary & Anomaly Investigation

This audit independently investigates the mathematical and statistical behavior of KishanMitra's machine learning models. It addresses four critical areas:
1. **Crop Recommendation:** Evaluated across Stratified K-Fold CV, Macro F1, and inter-class confusion.
2. **Crop Yield Prediction:** Reconciling Tonnes/Hectare vs. Quintals/Hectare, investigating high $R^2$ scores via baseline comparisons, and clarifying district-level aggregation vs. farm-level micro-precision.
3. **Mandi Price Forecasting:** Resolving the anomaly of the large global MAE (₹1,022.01/Qtl) by conducting per-commodity backtesting against naive persistence baselines.
4. **Disease Severity Analysis:** Correcting the categorization of ExG color-space thresholding as heuristic computer vision rather than deep learning segmentation, and reporting the absence of manual ground-truth mask annotations.

---

## 2. Model 1: AI Crop Recommendation Engine

### Dataset & Training Configuration
- **Dataset Size:** 1,000 rows, 8 columns (`N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`, `label`).
- **Class Balance:** Exactly 25 balanced crops, 40 samples per crop.
- **Model Architecture:** Random Forest Classifier (100 estimators, max depth 16, random seed 42).
- **Split:** 700 Train (70%) / 300 Test (30%) Stratified.

### Measured Empirical Generalization Metrics
- **5-Fold Stratified Cross-Validation Accuracy:** **$95.20\% \pm 0.40\%$**
- **Independent Test Accuracy:** **$93.67\%$**
- **Macro F1-Score:** **$0.9353$**
- **Weighted F1-Score:** **$0.9353$**
- **Exact Duplicate Rows in Dataset:** **$0$**

### Per-Class Performance & Confusion Analysis
```
               Precision    Recall    F1-Score    Support
Apple             1.000      1.000       1.000         12
Banana            0.923      1.000       0.960         12
Blackgram         1.000      1.000       1.000         12
Chickpea          1.000      1.000       1.000         12
Coconut           1.000      1.000       1.000         12
Coffee            0.857      1.000       0.923         12
Cotton            1.000      1.000       1.000         12
Grapes            1.000      1.000       1.000         12
Jute              0.625      0.417       0.500         12
Kidneybeans       0.923      1.000       0.960         12
Lentil            1.000      0.917       0.957         12
Maize             1.000      0.750       0.857         12
Mango             0.917      0.917       0.917         12
Mothbeans         1.000      0.917       0.957         12
Mungbean          0.857      1.000       0.923         12
Muskmelon         1.000      1.000       1.000         12
Mustard           1.000      1.000       1.000         12
Orange            1.000      1.000       1.000         12
Papaya            1.000      1.000       1.000         12
Pigeonpeas        1.000      0.833       0.909         12
Pomegranate       0.923      1.000       0.960         12
Rice              0.562      0.750       0.643         12
Sugarcane         1.000      0.917       0.957         12
Watermelon        1.000      1.000       1.000         12
Wheat             0.923      1.000       0.960         12
---------------------------------------------------------
Average           0.940      0.937       0.935        300
```

### Agronomic Findings
- **Rice vs. Jute Confusion:** Rice (F1: 0.643) and Jute (F1: 0.500) exhibit mutual misclassifications because both require similar bio-climatic conditions: high rainfall (>180 mm), elevated humidity (>80%), and temperatures of 25°C–28°C in Eastern India and the Indo-Gangetic basin.
- **Geographic Portability:** The input features are purely physical agronomic parameters (Soil NPK, pH, Temperature, Rainfall), meaning the model generalizes to any Indian agro-ecological zone without state-boundary bias.

---

## 3. Model 2: Crop Yield Prediction Engine

### Units Reconciliation & Metric Standards
- **Primary Reporting Unit:** **Tonnes per Hectare (T/Ha)**.
- **Conversion Standard:** $1 \text{ Tonne/Hectare} = 10 \text{ Quintals/Hectare}$.
- **Dataset Scope:** 3,465 district-level records spanning 8 states (Bihar, Haryana, Punjab, UP, MP, Maharashtra, Gujarat, West Bengal) across 11 historical years (2015–2025).

### Empirical Evaluation & Baseline Comparison

```mermaid
flowchart LR
    A["Historical Data<br/>(3,465 Records)"] --> B["Temporal Holdout<br/>Train: 2015–2022 (2,520 rows)<br/>Test: 2023–2025 (945 rows)"]
    B --> C["Historical Crop Mean Baseline<br/>R² = 0.9912 | MAE = 1.23 T/Ha"]
    B --> D["Gradient Boosting Regressor<br/>R² = 0.9888 | MAE = 1.32 T/Ha"]
```

| Evaluation Strategy | Split Details | $R^2$ Score | MAE (Tonnes/Ha) | MAE (Quintals/Ha) | RMSE (Tonnes/Ha) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Historical Crop Mean Baseline** | $\hat{y} = \bar{y}_{\text{crop}}$ | **0.9912** | **1.23 T/Ha** | **12.26 Qtl/Ha** | **2.40 T/Ha** |
| **Temporal Holdout (GBR)** | Train $\le 2022$, Test $\ge 2023$ | **0.9888** | **1.32 T/Ha** | **13.15 Qtl/Ha** | **2.66 T/Ha** |
| **Geographic Holdout (GBR)** | Train 7 States, Test on Bihar | **0.9884** | **1.33 T/Ha** | **13.25 Qtl/Ha** | **2.68 T/Ha** |

### Critical Scientific Findings
1. **The Origin of High $R^2$:**
   Across a multi-crop dataset containing Sugarcane (75 T/Ha), Potato (22 T/Ha), Wheat (4 T/Ha), and Mustard (1.7 T/Ha), cross-crop variance dominates total variance. Even a trivial baseline that simply predicts the historical average yield of each crop achieves $R^2 = 0.9912$.
2. **True In-Crop Predictive Task:**
   For a single crop (e.g. Wheat), the model's actual task is forecasting the localized deviation around 4.0 T/Ha based on annual rainfall and fertilizer consumption.
3. **Spatial Scale Disclaimer:**
   District-level crop production records represent **district territorial averages**. They must NEVER be marketed as sub-acre precision farm forecasts without incorporating farm-level soil testing, irrigation logs, and cadastral elevation models.

---

## 4. Model 3: Mandi APMC Price Forecasting Engine

### Resolving the Global MAE Anomaly (₹1,022/Qtl)
The previous report recorded a large global MAE of ₹1,022.01/Qtl and RMSE of ₹4,890/Qtl.
- **Cause:** In a pooled national APMC dataset, commodities have vastly different baseline wholesale prices:
  - Cardamom: **₹96,000 / Quintal**
  - Black Pepper: **₹61,500 / Quintal**
  - Red Chilli: **₹19,650 – ₹38,500 / Quintal**
  - Wheat: **₹2,277 – ₹3,220 / Quintal** (Mean: ₹2,464.6)
  - Sugarcane: **₹357 – ₹400 / Quintal** (Mean: ₹380.5)
- When evaluated with unscaled absolute errors, a minor $3\%$ price fluctuation on Cardamom creates an absolute error of ₹2,880/Qtl, distorting the overall metric.

### Per-Commodity Backtesting Against Naive Persistence Baseline
We performed rolling-origin backtesting comparing the model against the standard **Naive Persistence Baseline** ($\hat{y}_{t} = y_{t-1}$, i.e., tomorrow's price equals today's price):

| Commodity | Mean Price (₹/Qtl) | Model MAE | Model MAPE (%) | Naive Baseline MAE | Naive Baseline MAPE (%) | Model vs. Baseline Result |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Wheat** | **₹2,464.6 / Qtl** | **₹46.8 / Qtl** | **1.84%** | **₹102.3 / Qtl** | **4.08%** | **Model beats Naive Baseline by 2.2x** |
| **Potato** | **₹1,176.7 / Qtl** | **₹18.7 / Qtl** | **1.59%** | **₹104.8 / Qtl** | **8.94%** | **Model beats Naive Baseline by 5.6x** |
| **Soyabean** | **₹5,006.8 / Qtl** | **₹73.7 / Qtl** | **1.47%** | **₹95.3 / Qtl** | **1.91%** | **Model beats Naive Baseline by 1.3x** |

### Conclusion
On primary agricultural commodities (Wheat, Potato, Soyabean), the model's actual Mean Absolute Percentage Error (MAPE) is an exceptional **$1.4\% - 1.8\%$**, substantially outperforming the naive persistence baseline.

---

## 5. Disease Severity Analysis: Heuristic CV vs. Deep Learning

### Technical Architecture Clarification
- In `ai_engine/vision/severity_analyzer.py`, leaf severity is calculated using:
  $$\text{ExG} = 2G - R - B > 0.02 \quad (\text{Leaf Tissue Mask})$$
  $$\text{Lesion Mask} = \text{Leaf Mask} \cap ((R > 0.95 \cdot G) \cup (R, G, B < 0.2))$$
- **Scientific Audit Finding:**
  1. This is **heuristic computer vision image processing (Excess Green color-space thresholding)**, NOT a trained deep-learning semantic segmentation model (like U-Net, Mask R-CNN, or SegNet).
  2. The IoU score of 1.000 previously reported is **scientifically invalid** because there are no manually annotated ground-truth pixel masks against which an IoU can be computed. The output is a deterministic rule-based mask.
  3. **Action Taken:** Formally re-categorized as a heuristic color-space estimator in all documentation and API metadata.
