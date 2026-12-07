# KISHANMITRA — PHASE 4.1: FIVE-STATE FIELD PILOT EXECUTION PLAN

**Author & Lead Architect:** Abhishek Kumar  
**Operational Scope:** Punjab, Haryana, Uttar Pradesh, Maharashtra, Madhya Pradesh  
**Readiness Level:** Multi-State Pilot Ready  
**Single Public Role Enforced:** `FARMER`  

---

## 1. Pilot Governance & Ethics Framework

Before enrolling real human farmers into the field evaluation, KishanMitra implements a strict ethical, legal, and operational protocol:
1. **Free, Prior & Informed Consent:** All participant farmers must review and execute written consent in their native language (Hindi, Punjabi, Marathi, or English).
2. **Advisory Non-Liability Boundary:** Platform recommendations are advisory and do not supersede local Krishi Vigyan Kendra (KVK) agronomists or State Agricultural University advisories.
3. **Data Sovereignty:** Farmer phone numbers, farm GPS coordinates, and financial records remain strictly confidential and protected under isolated database boundaries.

---

## 2. Standard Operating Templates for Field Pilot

### Template 1: Farmer Recruitment & Eligibility Checklist
- **Criteria:** Landholding between 1.0 and 15.0 acres; active cultivation of Wheat, Paddy, Mustard, Soybean, or Cotton; access to an Android smartphone; proximity to an APMC mandi.
- **Exclusions:** Commercial seed production plots; contested land titles.

### Template 2: Consent Record Form
```markdown
# KISHANMITRA FIELD PILOT CONSENT FORM
Farmer Name: _______________________ Mobile: _______________________
Village: ___________________________ District: _______________________ State: _______________________
Farm Parcel Area: _______ Acres       Primary Crop: __________________

I hereby give my informed consent to participate in the KishanMitra Agricultural Pilot Program.
I understand that:
1. Recommendations provided by KishanMitra are decision-support advisories.
2. My farm location and crop data will be kept strictly private.
3. I may withdraw from the pilot at any time without penalty.

Farmer Signature / Thumb Impression: _______________________ Date: _______________
Field Agronomist Witness: __________________________________ Date: _______________
```

### Template 3: Field Measurement & Ground-Truth Verification Form
- **Soil Baseline:** Laboratory Soil Health Card values (N, P, K, Organic Carbon, pH, EC).
- **In-Season Telemetry:** Bi-weekly soil moisture percentage, crop growth stage (BBCH scale), visual foliar disease incidence (0-100%).
- **Harvest Verification:** Square-meter crop-cutting yield measurement ($T/Ha$), grain moisture percentage at harvest.

### Template 4: Prediction vs Ground-Truth Observation Log
- **Yield Model:** Predicted Yield ($T/Ha$) vs Actual Measured Harvest ($T/Ha$) vs Baseline Mean.
- **Disease Engine:** Predicted Pathogen vs KVK Agronomist Visual Diagnosis.
- **Mandi Forecaster:** 15-day projected price vs actual realized APMC modal price.

### Template 5: Incident & Corrective Action Log (CAPA)
- Categorizes discrepancies: False positive disease alerts, irrigation over/under-estimates, mandi price variances exceeding $15\%$.
