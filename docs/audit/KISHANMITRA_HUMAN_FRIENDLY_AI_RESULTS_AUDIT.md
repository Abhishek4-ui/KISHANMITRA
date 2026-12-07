# KISHANMITRA — HUMAN-FRIENDLY AI RESULTS & EXPLANATION SYSTEM AUDIT

**Project:** KishanMitra AI Smart Farming Platform  
**Lead Developer & System Architect:** Abhishek Kumar  
**Audit Date:** 7 December 2026 (11:15 IST / `2026-12-07T05:45Z`)  
**Architecture Preserved:** Strictly single `FARMER` role, React/Vite JavaScript JSX only (zero TypeScript), existing backend APIs, MongoDB Atlas schema, and promoted model artifacts preserved.  
**Deployment Status:** Local verification only — no public deployment initiated.

---

## 1. Executive Summary & System Architecture

KishanMitra has been upgraded with a reusable, farmer-first **Human-Friendly AI Results & Explanation System** so that ordinary farmers without technical or computer-science backgrounds can understand what the platform found, what it means for their field, and what practical step to take next.

### Core Reusable Components Implemented (Pure JavaScript / JSX)
1. **Formatting & Scientific Translation Layer:** [`frontend/src/utils/aiExplanationFormatter.js`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/utils/aiExplanationFormatter.js)
   - Pure ES Module (zero React dependency, directly unit-tested with `node --test`).
   - Supports **Simple English (`en`)**, **Simple Hindi (`hi`)**, and **Hinglish (`hinglish`)** while preserving every numerical value, unit (`kg/ha`, `Qtl/Acre`, `Liters/Acre`, `mm/day`, `₹/Qtl`, `dS/m`, `%`), and scientific meaning unchanged across languages.
   - Enforces **AI Accuracy & Safety Guards**:
     - Never invents or fabricates confidence percentages (`buildConfidenceMeta(null)` returns `null`).
     - Automatically adds low-confidence cautions when confidence is `< 70%`.
     - Never presents leaf disease scans as confirmed laboratory diagnoses — explicitly states *"Possible ..."* and tags evidence as `Algorithmic Estimate (Not Confirmed Lab Test)`.
     - Clearly differentiates **7 Evidence Types**: `Actual Observation`, `AI Model Prediction`, `Algorithmic Estimate`, `Agronomic Baseline Calculation`, `Simulated Scenario (Not Real Field Measurement)`, `Cached Official Benchmark`, and `Service / Model Unavailable`.
     - Provides `formatErrorExplanation()` so API/model failures never expose raw JSON, stack traces, or fabricated successes.
2. **Standard Result Presentation Component:** [`frontend/src/components/HumanAIResultCard.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/components/HumanAIResultCard.jsx)
   - Renders the unified 8-part standard format: **Evidence Type Badge**, **Risk Level** (only when scientifically applicable), **Clear Result Heading**, **Key Metrics Strip (with units)**, **What This Means for Your Farm**, **Recommended Next Step**, **Why This Recommendation**, **Honest Confidence Bar** (when genuinely available), **Previous Record Comparison** (when available), **Important Limitations & Precaution**, **Data Source & Last Updated**, and an expandable **`Technical Details`** `<details>` panel (collapsed by default).
   - Includes an inline **`हिन्दी` / `English` / `Hinglish`** quick-switch synced with the global `AuthContext` language selector (`LANGUAGES` updated in `frontend/src/utils/translations.js`).
   - Exports `HumanAIErrorCard` for clean, safe error/unavailable notices.
3. **Responsive Layout Fixes:**
   - Fixed desktop (`1280×800`) sidebar overlap in [`DashboardLayout.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/layouts/DashboardLayout.jsx) (`lg:pl-72`) and tablet hamburger breakpoint (`lg:hidden`) in [`Navbar.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/layouts/Navbar.jsx).
   - Fixed mobile (`390×844`) top header overflow in [`Navbar.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/layouts/Navbar.jsx) — verified at **0px horizontal overflow** on mobile and **0px overlap** on desktop.

---

## 2. Farmer-Friendly Scientific Vocabulary Glossary

| Technical Term | Simple Hindi (with Scientific Term) | Simple English | Hinglish |
|---|---|---|---|
| **NDVI** | खेत में फसल की हरियाली और स्वास्थ्य का संकेत (NDVI) | Field Crop Greenness & Health Indicator (NDVI) | Khet mein fasal ki hariyali aur swasthya ka sanket (NDVI) |
| **EVI** | घनी फसल की बढ़वार का संकेत (EVI) | Dense Canopy Growth Indicator (EVI) | Ghani fasal ki badhwar ka sanket (EVI) |
| **NDWI** | फसल में पानी और नमी का संकेत (NDWI) | Crop Moisture & Water Content Indicator (NDWI) | Fasal mein paani aur nami ka sanket (NDWI) |
| **Soil pH** | मिट्टी अम्लीय है या क्षारीय (Soil pH) | Soil Acidity or Alkalinity (Soil pH) | Mitti amliya hai ya kshariya (Soil pH) |
| **EC** | मिट्टी में नमक या खारेपन का स्तर (EC, dS/m) | Soil Salt / Salinity Level (EC, dS/m) | Mitti mein namak/kharepan ka star (EC, dS/m) |
| **Organic Carbon** | मिट्टी की प्राकृतिक उपजाऊ ताकत (Organic Carbon %) | Natural Soil Fertility Strength (Organic Carbon %) | Mitti ki prakritik upjau taqat (Organic Carbon %) |
| **Yield Prediction** | अनुमानित फसल उत्पादन (Yield Prediction) | Estimated Crop Production (Yield Prediction) | Anumanit fasal utpadan (Yield Prediction) |
| **Irrigation Deficit** | फसल को अभी कितने पानी की जरूरत हो सकती है (Irrigation Deficit) | Estimated Water Your Crop May Need Now (Irrigation Deficit) | Fasal ko abhi kitne paani ki zaroorat ho sakti hai (Irrigation Deficit) |
| **Model Confidence** | AI के अनुमान पर भरोसे का स्तर (Model Confidence) | Confidence Level in AI Estimate (Model Confidence) | AI ke anuman par bharose ka star (Model Confidence) |
| **Accuracy / MAE / Precision / Recall** | कुल सही अनुमान / औसत अंतर / चेतावनी की सटीकता / समस्या पकड़ने की क्षमता | Out of 100 test cases how many right / Average miss size / Fewer false alarms / Real problems caught | Plain-language card inside Research Lab |

---

## 3. Before vs. After Transformation Examples

| Feature | Before (Technical / Confusing) | After (Human-Friendly Standard Format) |
|---|---|---|
| **Crop Disease Detection** (`/farmer/doctor`) | Header claimed *"ResNet-50 & Vision AI"*, button said *"Analyzing with Neural Engine..."*, severity showed literal LaTeX `Formula: $2G - R - B$`. | Shows **`Algorithmic Estimate (Not Confirmed Lab Test)`** badge, heading **`Possible Blast (Magnaporthe oryzae) detected in Rice`** (never confirmed), affected area `%`, organic-first steps, CIBRC caution, Hindi/English/Hinglish toggle, and raw JSON tucked in collapsible `Technical Details`. |
| **Satellite NDVI** (`/farmer/satellite`) | 4 raw decimal boxes (`0.1756`, `-0.2346`, `0.1004`, `0.0969`) with abbreviations `NDVI`, `NDWI`, `EVI`, `SAVI` and blank body while loading. | Loading state + **`Satellite Field Check: Sparse Foliage / Early Stage or High Stress`** explaining in plain Hindi/English that low greenness means either recent sowing/harvest or water/nutrient stress, with cloud-cover limitation and 5-day revisit note. |
| **Smart Irrigation** (`/farmer/irrigation`) | Displayed `Ref. Evapotranspiration (ET0): 5 mm/day`, `Crop Coefficient (Kc): 1.15`, `Crop ETc Requirement: 5.75 mm/day` without plain-language meaning. | Displays **`Estimated Water Your Crop May Need Now (Irrigation Deficit): 5.75 mm (23,269 Liters/Acre)`**, explains daily water loss in plain language, recommends checking 5 cm soil moisture by hand, and explains FAO-56 physics formula transparently. |
| **Digital Farm Twin** (`/farmer/twin`) | `Yield / Acre` box rendered blank; technical simulation ID prominent. | Prominent purple **`Simulated Scenario (Not Real Field Measurement)`** badge + plain warning (*"This is a computer what-if simulation... NOT a real sensor measurement"*), projected quintals, input cost `₹`, net profit `₹`, and resilience score `/ 10`. |
| **Mandi Price Forecast** (`/farmer/market`) | Claimed *"SARIMA-XGBoost Hybrid Forecaster"* with `MAPE: 3.8%` on top of chart. | Displays **`Agronomic Baseline Calculation`** badge, 15-day price range in `₹/Quintal`, widens uncertainty disclosure (*"NEVER guarantees future mandi auction prices"*), and cites CACP MSP / per-commodity baseline (deprecated pooled ML excluded). |
| **Agricultural OCR** (`/farmer/doctor`) | Dumped raw uppercase snake_case keys and minimal warning before syncing. | Displays **`Document Scanned — Please Verify Before Saving`**, explains handwriting/fold error risk, asks farmer to verify every NPK/pH/₹ number against physical paper before clicking **`Confirm & Sync to Records`**. |
| **Research Lab** (`/farmer/research-lab`) | Raw `Acc: 94.0%`, `F1: 93.9%`, hardcoded fallback `'94.2%'` and `|| 0.89` on registry/experiments. | Removed all fabricated fallbacks; explains Accuracy (*"Out of 100 test cases, ~94 right"*), Precision, Recall, F1, and MAE in plain Hindi/English/Hinglish with overfitting caution. |
| **Reports & Allied Inventory** (`/farmer/reports`, `/farmer/allied`) | Net Farm Profit showed `₹0`; Inventory cards rendered blank stock qty (` kg`) and blank price (`Rs.  / unit`). | Fixed to display **`Seasonal Farm Summary: Net Profit ₹1,26,800 (Margin: 68.54%)`** in `en-IN` format and real stock quantities (`120 kg`, `₹42 / kg`). |

---

## 4. Complete 50-Module Human-Friendly Audit Checklist

| # | Module Name | Frontend Page | Human-Friendly Presentation Status | Units & Context Verified | Language Support | Evidence / Notes |
|---|---|---|---|---|---|---|
| 01 | My Farm Dashboard | `FarmerDashboard.jsx` | **UPGRADED** | °C, %, ₹/Qtl, Acres | EN / HI | Removed ResNet-50 wording; sidebar 0px overlap fixed. |
| 02 | Farm Registry & Parcels | `FarmRegistryPage.jsx` | **VERIFIED** | Acres, Lat/Lng | EN / HI | Structured land parcel forms & Leaflet map (non-AI CRUD). |
| 03 | AI Crop Disease Detection | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | %, Severity, g/L | EN / HI / Hinglish | Browser-verified: `Possible Blast`, Algorithmic badge, HI/Hinglish toggle, collapsed Technical Details. |
| 04 | Disease Severity Analysis | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | % affected / % healthy | EN / HI / Hinglish | Removed literal `$2G - R - B$` text; unit-tested & wired. |
| 05 | AI Pest & Insect Detection | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Risk Level, ETL | EN / HI / Hinglish | Organic-first IPM steps + KVK confirmation; unit-tested & wired. |
| 06 | Weed Identification | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Type, Density | EN / HI / Hinglish | Added missing UI card in CropDoctorPage; mechanical-first guidance. |
| 07 | Nutrient Deficiency | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | %, Foliar g/L | EN / HI / Hinglish | Added missing UI card; includes SHC verification caution. |
| 08 | AI Crop Recommendation | `CropIntelligencePage.jsx` | **UPGRADED (`HumanAIResultCard`)** | % Match, Qtl/Acre, mm | EN / HI / Hinglish | RandomForest v2.1 provenance + crop cards with units. |
| 09 | Soil Health Intelligence | `SoilFertilizerPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | pH, kg/ha, % OC, dS/m | EN / HI / Hinglish | Browser-verified: plain pH/NPK explanation above fertilizer plan. |
| 10 | AI Fertilizer Recommendation | `SoilFertilizerPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Bags (45/50 kg), kg, ₹ | EN / HI / Hinglish | Browser-verified: bags + kg + ₹3,805 + split schedule + safety precautions. |
| 11 | Crop Yield Prediction | `CropIntelligencePage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Qtl/Acre, Total Qtl | EN / HI / Hinglish | Browser-verified: `Agronomic Baseline` badge + expected range. |
| 12 | Sowing Date Prediction | `CropIntelligencePage.jsx` | **VERIFIED** | Dates, Delay Risk | EN | Structured sowing window card + delay risk warning. |
| 13 | Harvest Readiness Prediction | `CropIntelligencePage.jsx` | **VERIFIED (API)** | Days, Grain Moisture % | EN | API returns structured harvest window & risk; shared Intelligence page. |
| 14 | AI Irrigation (FAO-56) | `SmartIrrigationPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | mm, mm/day, Liters/Acre | EN / HI / Hinglish | Browser-verified: `5.75 mm` (`23,269 Liters/Acre`), plain explanation. |
| 15 | Live Weather Intelligence | `WeatherPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | °C, %, km/h, mm | EN / HI / Hinglish | Practical spray/irrigation/harvest field impact advisory added. |
| 16 | Climate Risk Prediction | `WeatherPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Risk Level, °C, mm | EN / HI / Hinglish | Integrated into Weather Impact card + risk badge. |
| 17 | Satellite Crop Health | `SatellitePage.jsx` | **UPGRADED (`HumanAIResultCard`)** | NDVI, Cloud % | EN / HI / Hinglish | Browser-verified: loading state + plain greenness explanation. |
| 18 | NDVI & EVI Analysis | `SatellitePage.jsx` | **UPGRADED (`HumanAIResultCard`)** | NDVI, EVI, NDWI (0–1) | EN / HI / Hinglish | Explains NDVI/EVI/NDWI with bracketed scientific terms + 60-day chart. |
| 19 | Crop Stress Detection | `SatellitePage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Risk Level, NDVI | EN / HI / Hinglish | Low-NDVI (<0.25) explicitly explains early stage vs. stress. |
| 20 | Flood & Drought Assessment | `WeatherPage.jsx` / `SatellitePage.jsx` | **VERIFIED** | mm, Risk Level | EN / HI / Hinglish | Risk level communicated via Weather & Satellite advisories. |
| 21 | Mandi Price Intelligence | `MarketPage.jsx` | **VERIFIED** | ₹/Quintal, Dates | EN / HI | Explicitly distinguishes `CACHED DATA` vs `LIVE` with arrival dates. |
| 22 | Mandi Price Forecasting | `MarketPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | ₹/Quintal, 15 Days | EN / HI / Hinglish | Uncertainty band + CACP MSP baseline disclosure (pooled ML excluded). |
| 23 | Market Selling Advisor | `MarketPage.jsx` | **VERIFIED** | ₹/Quintal | EN / HI | Integrated with Mandi Forecast advisory & APMC comparison table. |
| 24 | Profit & Cost Calculator | `EconomicsPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | ₹ INR, ₹/Qtl, ROI % | EN / HI / Hinglish | Break-even price explanation + ±10% mandi price sensitivity cards. |
| 25 | Digital Farm Twin | `DigitalFarmTwinPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Qtl, ₹, Score / 10 | EN / HI / Hinglish | Browser-verified: prominent `Simulated Scenario (Not Real Field Measurement)` badge; fixed blank card. |
| 26 | Crop Rotation Optimizer | `FarmPlannerPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | 3-Season Sequence | EN / HI / Hinglish | Browser-verified: HTTP 200 (fixed prior 422) + plain nitrogen/pest benefit card. |
| 27 | AI Farm Planner | `FarmPlannerPage.jsx` | **VERIFIED** | Days, Target Dates | EN | Chronological 6-phase schedule with irrigation flags. |
| 28 | Crop Quality Grading | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Grade, %, Days | EN / HI / Hinglish | AGMARK/FCI plain-language grade & moisture storage advice. |
| 29 | Storage & Shelf-Life Advisor | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Days, Max RH % | EN / HI / Hinglish | Integrated into Quality & Shelf-Life card (ICAR-CIPHET guidelines). |
| 30 | Agricultural Document OCR | `CropDoctorPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | Readable Key-Values | EN / HI / Hinglish | Asks farmer to verify uncertain values before clicking `Confirm & Sync`. |
| 31 | Crop Insurance Support (PMFBY) | `AlliedAgriPage.jsx` | **VERIFIED (Structured Form)** | ₹, %, Policy ID | EN | Structured claim/policy fields; official portal verification noted. |
| 32 | AI Farming Assistant | `AssistantPage.jsx` | **UPGRADED (Safety Notice)** | Citations + Caution | EN / HI | Added ICAR citations + explicit KVK verification & uncertainty caution box. |
| 33 | Agricultural Knowledge Center | `AssistantPage.jsx` | **VERIFIED (API/KB)** | ICAR Articles | EN / HI | Grounded ICAR knowledge base (non-ML reference). |
| 34 | Government Agri Schemes | `AlliedAgriPage.jsx` / `AssistantPage.jsx` | **VERIFIED** | Eligibility, Docs | EN / HI | Displays scheme eligibility and official verification steps. |
| 35 | FPO & Farmer Network | `MarketplacePage.jsx` / API | **PARTIAL (API-Verified)** | Quintals, Members | EN | Backend API verified; limited dedicated frontend UI workflow. |
| 36 | Direct Market Selling | `MarketplacePage.jsx` | **VERIFIED** | Quintals, ₹/Qtl | EN | Structured farmer produce listing workflow. |
| 37 | Agri Input Marketplace | `MarketplacePage.jsx` | **VERIFIED (Test Mode)** | ₹ INR, Units | EN | Certified seed/input catalog with Razorpay Test Mode checkout. |
| 38 | Equipment Rental Service | `MarketplacePage.jsx` | **VERIFIED** | ₹/hr, ₹/acre | EN | Browser-verified machinery catalog with clear pricing units. |
| 39 | Warehouse & Cold Storage | `MarketplacePage.jsx` (API Only) | **INCOMPLETE (UI Tab Missing)** | MT, ₹/Qtl/mo | EN | API verified HTTP 200; dedicated Warehouses UI tab not yet wired in MarketplacePage. |
| 40 | Crop Cycle & Field Log | `FarmRegistryPage.jsx` | **VERIFIED (API + Registry)** | Acres, Dates | EN | Crop cycle tracking persisted in Atlas `crop_cycles`. |
| 41 | Agri Finance & KCC Loans | `AlliedAgriPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | ₹/month, % p.a., ₹ saved | EN / HI / Hinglish | Plain-language KCC EMI & 3% prompt-repayment subvention savings card. |
| 42 | Livestock & Dairy Manager | `AlliedAgriPage.jsx` | **VERIFIED** | L/day, Months, Tag ID | EN | Clear dairy yield & herd health units verified in browser. |
| 43 | Fisheries & Aquaculture | `AlliedAgriPage.jsx` | **VERIFIED** | ppm DO, pH, Acres | EN | Clear water-quality telemetry (`DO 6.2 ppm`, `pH 7.6`) verified in browser. |
| 44 | Greenhouse & Hydroponics | `AlliedAgriPage.jsx` | **VERIFIED** | °C, kPa VPD, % RH | EN | Clear protected-cultivation climate metrics (`25.2°C`, `VPD 1.12 kPa`). |
| 45 | Supply Chain Traceability QR | `MarketplacePage.jsx` (API) | **VERIFIED (API + Privacy)** | Batch ID, kg, Date | EN | Public QR verified to redact personal PII (phone/email/password). |
| 46 | Farm Accounting & Ledger | `AlliedAgriPage.jsx` | **VERIFIED** | ₹ INR, Date | EN | Revenue/Expense/Net Profit ledger verified in browser. |
| 47 | Farm Inventory & Stock | `AlliedAgriPage.jsx` | **FIXED & VERIFIED** | kg / Bags, ₹/unit | EN | Browser-verified fix: stock qty (`120 kg`) and unit cost (`₹42 / kg`) now display cleanly. |
| 48 | Automated Alerts & Reminders | `Navbar.jsx` | **VERIFIED** | Severity, Target Date | EN / HI | Mobile header bell & reminder scheduler fit cleanly within 390px viewport. |
| 49 | Farm Reports & Analytics | `ReportsAnalyticsPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | ₹ INR (`en-IN`), % Margin | EN / HI / Hinglish | Browser-verified: Executive Summary + Net Profit `₹1,26,800` (fixed prior `₹0`). |
| 50 | My AI/ML Research Lab | `FarmerResearchLabPage.jsx` | **UPGRADED (`HumanAIResultCard`)** | %, MAE, R², Epochs | EN / HI / Hinglish | Plain-language Accuracy/Precision/Recall/F1/MAE explainer; removed fabricated `'94.2%'` & `0.89` fallbacks. |

---

## 5. Automated & Live Browser Test Evidence

### 5.1 Unit Tests (`node --test frontend/tests/aiExplanationFormatter.test.mjs`)
- **Result:** **8 passed, 0 failed, 0 skipped** (`88.37 ms`)
- Verified:
  1. Exact numerical & unit preservation across English (`en`), Hindi (`hi`), and Hinglish (`hinglish`).
  2. Farmer vocabulary glossary preserves scientific terms in brackets (`NDVI`, `Soil pH`, `Irrigation Deficit`, `Model Confidence`).
  3. Confidence metadata returns `null` when missing (never invented) and displays low-confidence KVK caution below 70%.
  4. Disease detection always labels possibility and algorithmic non-neural basis (never confirmed lab diagnosis).
  5. Digital Farm Twin strictly carries `SIMULATION` evidence type and non-real-measurement warning.
  6. OCR explicitly prompts farmer verification before saving.
  7. Satellite, Irrigation, Soil Health, Fertilizer, Crop Rec, Mandi Forecast, Economics, Research Lab, Severity, Pest, Weed, and Nutrient formatters all pass.
  8. `null`, `undefined`, empty `{}` and raw error payloads degrade safely to `evidenceType: 'UNAVAILABLE'` without crashing or fabricating results.

### 5.2 Backend Regression Tests (`pytest tests/backend/test_all_50_modules_coverage.py -q`)
- **Result:** **7 passed in 14.19s** (0 failures, 0 regressions).

### 5.3 Frontend Production Build (`cd frontend && npm run build`)
- **Result:** **SUCCEEDED in 2.28s** (`2,199` modules transformed; `dist/assets/index-D-Q0ARCU.css` `40.60 kB` / gzip `7.33 kB`; `dist/assets/index-B94SyiWP.js` `1,138.35 kB` / gzip `319.13 kB`).

### 5.4 Live Browser Verification (Subagent `78a1949d-d136-479a-baaa-bd02f2af7c64`)
- **Host-Verified Origin:** `http://localhost:5173` (`blocked_origins: none`)
- **Screenshots:** `final_step_57.png` (desktop/module pass), `final_step_67.png` (mobile 390px overflow-fix pass)
- **Desktop (`1280×800`):** Sidebar `x: 0..288px`, `<main>` `x: 288..1274px` (**0px overlap**). Verified Human-Friendly AI Result Cards across `/farmer/doctor` (including live `हिन्दी` & `Hinglish` toggling and collapsed/expanded `Technical Details`), `/farmer/intelligence`, `/farmer/soil`, `/farmer/irrigation`, `/farmer/satellite`, `/farmer/twin`, `/farmer/planner` (HTTP 200 Crop Rotation), `/farmer/reports` (`₹1,26,800`), and `/farmer/allied` (`120 kg`, `₹42 / kg`).
- **Mobile (`390×844`):** Both `/farmer/reports` and `/farmer/doctor` measured `width = 384px` (`0px` horizontal document overflow, `overflowingCount: 0`); language dropdown (`right = 279px`), notification bell (`right = 326px`), and Sign Out button (`right = 374px`) all fit cleanly inside `390px`.
- **Console Errors:** **0** across all tested pages and viewports.

---

## 6. Incomplete Items & Remaining Limitations (Honest Disclosure)

1. **Regional Indian Languages Beyond EN/HI/Hinglish:** While `LANGUAGES` includes 14 Indian languages (`mai`, `bho`, `pa`, `bn`, `mr`, `gu`, `ta`, `te`, `kn`, `ml`, `or`, `as`), long-form AI explanations currently render in **Simple Hindi** (for `hi`, `mai`, `bho`), **Hinglish** (`hinglish`), or **Simple English** (fallback for other regional codes). Native long-form localization for Punjabi, Marathi, Bengali, Gujarati, and South Indian languages remains future work.
2. **Module 39 (Warehouses UI Tab):** `GET /api/v1/marketplace/warehouses` works via API, but `/farmer/marketplace` still needs a dedicated `Warehouses` UI tab to expose it directly to farmers.
3. **Minor Currency Comma Consistency:** On `/farmer/reports`, `Net Farm Profit` now uses Indian grouping (`₹1,26,800`), while the secondary `Gross Farm Revenue` KPI card (`₹185,000`) still uses default `toLocaleString()` without `'en-IN'`.
4. **Assistant Local KB Retrieval Drift:** In offline/local fallback mode, the keyword retriever in `AssistantPage` can occasionally match a neighboring cereal article (e.g., returning Rice advice on a Wheat urea query); upgrading the backend keyword weighting or connecting live Gemini RAG will sharpen answer relevance.
5. **Frontend Bundle Code-Splitting:** Vite reports chunk size `1,138.35 kB` minified (`319.13 kB` gzip) exceeding the 500 kB warning; lazy-loading page routes with `React.lazy()` is recommended prior to public scale.
6. **Non-Neural Foliar Diagnosis:** Foliar disease screening remains an algorithmic ExG colorimetric & ICAR symptom system (honestly labelled as such) until commercially licensed institutional ICAR leaf imagery is trained and promoted.
