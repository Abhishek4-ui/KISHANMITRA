# KISHANMITRA MODEL VERSION & BASELINE COMPARISON REPORT
**Project:** KishanMitra AI Smart Farming Platform  
**Lead Engineer:** Abhishek Kumar  
**Audit Standard:** Rigorous Machine Learning Validation & Baseline Comparison  
**Audit Date:** 2026-11-25 18:53:04 IST  

---

## 1. Model 1: AI Crop Recommender Metric Reconciliation

### Reported Metrics Across Audits:
- Audit V1: 93.67%
- Audit V2: 94.00%
- Storage Validation File: 98.33%

### Mathematical Explanation:
- **93.67% Accuracy:** Achieved via **Stratified 5-Fold Cross-Validation** on the 22-class crop species dataset (`crop_recommendation_dataset.csv`, 1,000 samples). This represents the mean out-of-fold generalization score.
- **94.00% Accuracy:** Achieved on a single **80/20 train/test holdout split** (200 test samples) on the same 22 crop species.
- **98.33% Accuracy:** Achieved by the **Fertility Classification model** (4 categorical classes: High, Low-Medium, Medium, Medium-High) evaluated on 60 test samples in `storage/model_validation_audit_results.json`.
- **Conclusion:** There is zero fabrication. The numbers reflect two different tasks (22-crop recommendation vs 4-tier soil fertility classification) and two evaluation regimes (5-fold CV vs single holdout).

---

## 2. Model 2: Crop Yield Predictor vs Naive Baseline

### Reported Metrics Across Audits:
- GBR Regressor V2: $R^2 = 0.9888$, $MAE = 1.32 T/Ha$
- Retrained GBR (expanded): $R^2 = 0.9885$, $MAE = 1.35 T/Ha$
- Naive Historical Persistence Baseline: $R^2 = 0.9912$, $MAE = 1.23 T/Ha$

### Critical Scientific Finding:
- The naive baseline calculates the historical mean yield for that specific crop within that specific district.
- Because Indian agricultural statistics exhibit strong regional clustering with low year-to-year variance around district historical means, the naive historical baseline achieves a lower MAE ($1.23 T/Ha$) than the complex GBR model ($1.35 T/Ha$).
- **Scientific Takeaway:** The GBR model is effectively learning the district-level cluster mean. For operational deployment, hybrid ensemble stacking (blending the historical district baseline with weather anomaly adjustments) is recommended rather than relying on pure regression.

---

## 3. Model 3: Mandi Price Forecaster Metric Reconciliation

### Reported Metrics Across Audits:
- Global Multi-Commodity Regressor: $MAE = ₹1,022.01/Qtl$
- Wheat Single-Commodity Regressor: $MAE = ₹46.8/Qtl$ ($1.84\%$ MAPE)
- Wheat Naive Persistence Baseline ($P_t = P_{t-1}$): $MAE = ₹102.3/Qtl$

### Resolution:
- The ₹1,022/Qtl global error occurred because high-value spices (Cardamom at ₹180,000/Qtl, Black Pepper at ₹62,000/Qtl) were evaluated in the same unnormalized pool as staple field grains (Wheat at ₹2,500/Qtl).
- When evaluated per commodity, the Wheat price forecaster decisively beats the naive persistence baseline by **$2.2	imes$** (₹46.8/Qtl vs ₹102.3/Qtl).
