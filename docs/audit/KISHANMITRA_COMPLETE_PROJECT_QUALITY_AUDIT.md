# KISHANMITRA — COMPLETE PROJECT TRANSFORMATION & QUALITY AUDIT

**Product:** KishanMitra  
**Lead Engineer & System Architect:** Abhishek Kumar  
**Audit Date:** 7 December 2026 (11:25 IST / `2026-12-07T05:55Z`)  
**Architecture Enforced:** Strictly single public role (`FARMER`), React + Vite + JavaScript JSX (zero TypeScript), Research Lab inside Farmer account, existing MongoDB Atlas records & promoted models preserved.  
**Final Readiness Classification:** **`MULTI-STATE PILOT / ADVANCED FUNCTIONAL PROTOTYPE`** *(Ready for controlled private staging after Atlas/JWT secret rotation; automatic public deployment disabled.)*

---

## 1. Executive Summary & Transformation Metrics (Before vs. After)

| Quality Dimension | Before Transformation | After Transformation | Verification Method |
|---|---|---|---|
| **Frontend Initial JS Transfer** | `1,138.35 kB` raw (`319.13 kB` gzip) monolithic chunk + Vite `>500 kB` warning | **`44.96 kB` (`12.95 kB` gzip)** app shell + `65.42 kB` gzip React vendor (**75% initial load cut**, **0 Vite warnings**) | `cd frontend && npm run build` (`2.44s`, 26 code-split chunks) |
| **Desktop (`1280×800`) Layout** | Fixed 288px sidebar overlapped `<main>` content | **0px overlap** (`aside: x 0..288`, `main: x 288..1274`) | Browser verifier (`final_step_57.png`) |
| **Tablet (`768×1024`) Layout** | Hamburger button hidden below `md` while sidebar hid below `lg` | Hamburger visible (`40×40`), sidebar drawer opens cleanly, **0px horizontal overflow** | Browser verifier (`final_step_98.png`) |
| **Mobile (`390×844`) Layout** | Top header overflowed by ~141px (bell & Sign Out clipped offscreen) | **0px horizontal overflow** across `html`, `body`, `banner`, `main`; all header controls fit `x ≤ 374px` | Browser verifier (`final_step_67.png`) |
| **AI/ML Correctness** | Foliar confidence fabricated via `hash()` (`0.88–0.97`); labelled `"ResNet-50"`; Assistant Wheat query returned Rice advice; Mandi labelled `"SARIMA-XGBoost"` | Deterministic evidence-weighted confidence (`0.66` text-only → auto KVK caution); labelled Algorithmic; Wheat query returns ICAR-IIWBR Wheat urea dosage (`120–150 kg N/ha`); pooled Mandi excluded | Live API probes + `pytest tests/ai_ml/test_ai_models.py` (**11/11 pass**) |
| **Human-Friendly AI Results** | Ad-hoc cards, raw LaTeX `$2G-R-B$`, raw JSON errors, hardcoded `'94.2%'` fallback in Lab | Unified `HumanAIResultCard.jsx` + `aiExplanationFormatter.js` (Simple Hindi / English / Hinglish toggle, 7 honest evidence badges, collapsible `Technical Details`) | `node --test` (**8/8 pass**) + live browser toggle checks |
| **Frontend UI & Dead Code** | 14 unreferenced Admin/Researcher pages; raw spec numbers (`29, 31, 35...`) in Sidebar; missing Warehouses UI tab; blank Inventory/Twin/Profile fields; Net Profit `₹0` | 14 dead multi-role files deleted; clean bilingual Sidebar & Landing Page; live **Warehouses & Storage** tab (booking HTTP `201`); pre-populated Profile; Inventory & `₹1,26,800` Reports fixed | Live browser + API tests |
| **Backend Performance & Security** | `/openapi.json` HTTP 500 (`Optional` missing); `/market/prices` P50 `9,869 ms`; `require_admin` allowed Farmers (200); wildcard CORS; hardcoded default secrets; no login rate limit | 114 OpenAPI paths HTTP 200; `/market/prices` P50 **`218 ms`** (45x faster, 92.8 req/s); `require_admin` HTTP `403`; 6/6 malicious uploads rejected (`400`/`413`); login brute-force HTTP `429`; explicit CORS; defaults scrubbed | Load test (200/200 OK, 0 errors) + security probes + `pytest` (**63/63 pass**) |

---

## 2. Frontend Before/After & UI/UX Improvements

### Reusable Design System & Explanation Layer Created (Pure JSX)
- [`frontend/src/components/HumanAIResultCard.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/components/HumanAIResultCard.jsx): Consistent 8-section AI explanation interface (Evidence Type Pill, Risk Level when applicable, Key Metrics with Units, Simple Explanation, Recommended Steps, Why Recommended, Calibrated Confidence only when available, Limitations & Precaution, Source & Timestamp, collapsible `Technical Details`, inline `हिन्दी` / `English` / `Hinglish` switcher) plus `HumanAIErrorCard`.
- [`frontend/src/utils/aiExplanationFormatter.js`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/utils/aiExplanationFormatter.js): Pure JS formatting & farmer-vocabulary translation engine (zero React dependencies) preserving exact numbers and units across languages.
- [`frontend/src/components/PageHeader.jsx`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/frontend/src/components/PageHeader.jsx): Reusable consistent page header with Back-to-Dashboard link, clean typography, subtitle, and action slot.

### UI/UX Clutter Removed & Functional Defects Resolved
- **`LandingPage.jsx`**: Removed `"ResNet-50"`, `"Section 49"`, `"Sections 1, 2, 25, 26, 27"`, and `"Major Project"` boilerplate; replaced with concise, trustworthy agritech product copy.
- **`Sidebar.jsx`**: Removed raw internal specification numbers (`"29, 31, 35, 38-39, 41, 43-46."`, `"3-7, 28, 30."`, `"47."`, `"50."`) and `"Role: Farmer (All-in-One)"` clutter; clean bilingual workflow groups (`Farm Operations`, `Crop Health & Soil`, `Weather & Satellite`, `Market, Storage & Profit`, `Allied Farming & Lab`, `Reports & Account`).
- **`MarketplacePage.jsx`**: Added live **`Warehouses & Storage`** tab connected to `GET /api/v1/marketplace/warehouses` and `POST /api/v1/marketplace/warehouses/bookings` (verified HTTP `201`, `WH-BOOK-834B56`), replaced `alert()` popups with clean inline banners, and fixed `All Categories` initial load.
- **`CropDoctorPage.jsx`**: Removed literal `$2G - R - B$` LaTeX bug, `"Analyzing with Neural Engine..."` text, and `"Zero Hallucination Grounding"` hype footer; added missing Weed and Nutrient Deficiency result cards.
- **`FarmPlannerPage.jsx`**: Fixed Crop Rotation payload (`irrigation_available: true` instead of `irrigation_type`), resolving HTTP 422 → HTTP 200 in browser.
- **`ReportsAnalyticsPage.jsx`**: Fixed `Net Farm Profit` (`₹0` → `₹1,26,800`) and standardized all currency KPIs (`Gross Farm Revenue ₹1,85,000`, `Operational Costs ₹58,200`, `Net Farm Profit ₹1,26,800`, `Inventory Valuation ₹25,290`) to `'en-IN'` grouping.
- **`AlliedAgriPage.jsx`**: Fixed blank Inventory card stock quantity (`120 kg`) and unit price (`₹42 / kg`); upgraded KCC Loan Calculator to `HumanAIResultCard`.
- **`FarmerProfilePage.jsx`**: Pre-populated form state immediately from authenticated user context (`Ramesh Kumar Farmer`, `Haryana`, `Karnal`).
- **`FarmerResearchLabPage.jsx`**: Removed fabricated `'94.2%'` and `0.89` fallback metrics; added plain-language Accuracy/Precision/Recall/F1/MAE explainer cards.
- **`AppRoutes.jsx` & `vite.config.js`**: Converted all 18 Farmer pages to `React.lazy()` + `Suspense` and configured `manualChunks` (`vendor-react`, `vendor-charts`, `vendor-maps`, `vendor-icons`).

---

## 3. Complete 50-Module Status Matrix (Correctness + Human-Understanding)

| # | Module Name | Route / Page | API & Logic Status | Human-Friendly UX Status | Final Module Classification |
|---|---|---|---|---|---|
| 01 | My Farm Dashboard | `/farmer` | HTTP 200 (`users`, live weather) | Clean bilingual overview; 0px sidebar overlap | **VERIFIED LIVE WORKING** |
| 02 | Farm Registry & Parcels | `/farmer/farms` | HTTP 201 (`farms` + 2dsphere) | Modal + Leaflet map; Farmer A/B 403 isolated | **VERIFIED LIVE WORKING** |
| 03 | AI Crop Disease Detection | `/farmer/doctor` | HTTP 200 (Deterministic `0.66` text-only, `disease_analyses`) | `HumanAIResultCard` (Algorithmic badge, HI/EN/Hinglish, Low-Conf KVK caution) | **VERIFIED LIVE WORKING** |
| 04 | Disease Severity Analysis | `/farmer/doctor` | HTTP 200 (ExG pixel math) | `HumanAIResultCard` (`% affected` / `% healthy`, no raw `$...$`) | **VERIFIED LIVE WORKING** |
| 05 | AI Pest & Insect Detection | `/farmer/doctor` | HTTP 200 (ICAR-NCIPM IPM) | `HumanAIResultCard` (Organic-first + ETL caution) | **VERIFIED LIVE WORKING** |
| 06 | Weed Identification | `/farmer/doctor` | HTTP 200 (ICAR-DWR) | `HumanAIResultCard` (Mechanical-first + selective caution) | **VERIFIED LIVE WORKING** |
| 07 | Nutrient Deficiency | `/farmer/doctor` | HTTP 200 (ICAR-IISS) | `HumanAIResultCard` (SHC cross-check + foliar option) | **VERIFIED LIVE WORKING** |
| 08 | AI Crop Recommendation | `/farmer/intelligence` | HTTP 200 (`crop_recommender.joblib`, 94.0% holdout) | `HumanAIResultCard` + ranked crop cards with units | **VERIFIED LIVE WORKING** |
| 09 | Soil Health Intelligence | `/farmer/soil` | HTTP 201 (`soil_reports`) | `HumanAIResultCard` (Soil pH/NPK/OC explained in plain Hindi/EN) | **VERIFIED LIVE WORKING** |
| 10 | AI Fertilizer Recommendation | `/farmer/soil` | HTTP 200 (STCR NPK balance) | `HumanAIResultCard` (Bags, kg, ₹, split schedule, precautions) | **VERIFIED LIVE WORKING** |
| 11 | Crop Yield Prediction | `/farmer/intelligence` | HTTP 200 (`BASELINE_PREFERRED`) | `HumanAIResultCard` (Qtl/Acre range + baseline disclosure) | **VERIFIED LIVE WORKING** |
| 12 | Sowing Date Prediction | `/farmer/intelligence` | HTTP 200 | Structured sowing window + delay penalty risk | **VERIFIED LIVE WORKING** |
| 13 | Harvest Readiness Prediction | `/farmer/intelligence` | HTTP 200 | API verified; shared Intelligence view | **API-VERIFIED / SHARED UI** |
| 14 | AI Irrigation (FAO-56) | `/farmer/irrigation` | HTTP 200 (Penman-Monteith) | `HumanAIResultCard` (`5.75 mm`, `23,269 Liters/Acre`, plain water advice) | **VERIFIED LIVE WORKING** |
| 15 | Live Weather Intelligence | `/farmer/weather` | HTTP 200 (Live Open-Meteo/OWM) | `HumanAIResultCard` (spray wind/rain/heat impact) | **VERIFIED LIVE WORKING** |
| 16 | Climate Risk Prediction | `/farmer/weather` | HTTP 200 | Risk pill & field contingency integrated | **VERIFIED LIVE WORKING** |
| 17 | Satellite Crop Health | `/farmer/satellite` | HTTP 200 (Live CDSE OAuth) | Loading state + `HumanAIResultCard` | **VERIFIED LIVE WORKING** |
| 18 | NDVI & EVI Analysis | `/farmer/satellite` | HTTP 200 (Sentinel-2 L2A) | Explains NDVI/EVI/NDWI with plain Hindi/EN + 60-day chart | **VERIFIED LIVE WORKING** |
| 19 | Crop Stress Detection | `/farmer/satellite` | HTTP 200 | Low-NDVI (<0.25) explicitly explains early stage vs. stress | **VERIFIED LIVE WORKING** |
| 20 | Flood & Drought Assessment | `/farmer/satellite` | HTTP 200 | Integrated in Weather/Satellite risk view | **VERIFIED LIVE WORKING** |
| 21 | Mandi Price Intelligence | `/farmer/market` | HTTP 200 (60s breaker, `CACHED DATA`) | Honest cached benchmark labelling (`2026-11-24`), ₹/Qtl | **VERIFIED IN CACHED FALLBACK** |
| 22 | Mandi Price Forecasting | `/farmer/market` | HTTP 200 (Pooled ML excluded) | `HumanAIResultCard` (15-day ₹/Qtl range + no-guarantee warning) | **VERIFIED LIVE WORKING** |
| 23 | Market Selling Advisor | `/farmer/market` | HTTP 200 | Storage vs. transport comparison guidance | **VERIFIED LIVE WORKING** |
| 24 | Profit & Cost Calculator | `/farmer/economics` | HTTP 200 | `HumanAIResultCard` (break-even ₹/Qtl + ±10% sensitivity) | **VERIFIED LIVE WORKING** |
| 25 | Digital Farm Twin | `/farmer/twin` | HTTP 200 (`SIMULATION`) | Prominent `Simulated Scenario (Not Real Field Measurement)` card | **VERIFIED LIVE WORKING** |
| 26 | Crop Rotation Optimizer | `/farmer/planner` | HTTP 200 (Fixed 422) | `HumanAIResultCard` (next crops + N-fixation + pest break) | **VERIFIED LIVE WORKING** |
| 27 | AI Farm Planner | `/farmer/planner` | HTTP 200 (`farm_plans`) | 6-phase chronological timeline with irrigation flags | **VERIFIED LIVE WORKING** |
| 28 | Crop Quality Grading | `/farmer/doctor` | HTTP 200 (AGMARK/FCI) | `HumanAIResultCard` (Grade + moisture/foreign-matter advice) | **VERIFIED LIVE WORKING** |
| 29 | Storage & Shelf-Life Advisor | `/farmer/doctor` | HTTP 200 (ICAR-CIPHET) | Integrated into Quality & Shelf-Life card (Days + Max RH %) | **VERIFIED LIVE WORKING** |
| 30 | Agricultural Document OCR | `/farmer/doctor` | HTTP 200 (`ocr_documents`, upload validated) | `HumanAIResultCard` prompting verification before `Confirm & Sync` | **VERIFIED LIVE WORKING** |
| 31 | Crop Insurance (PMFBY) | `/farmer/allied` | HTTP 201 (`crop_insurance_claims`) | Structured claim form & official PMFBY guidance | **VERIFIED API + DB** |
| 32 | AI Farming Assistant | `/farmer/assistant` | HTTP 200 (Fixed Wheat RAG!) | Returns ICAR-IIWBR Wheat urea dosage + KVK verification note | **VERIFIED LIVE WORKING** |
| 33 | Agricultural Knowledge Center | `/farmer/assistant` | HTTP 200 | Grounded ICAR articles (EN/HI) | **VERIFIED API + KB** |
| 34 | Government Agri Schemes | `/farmer/assistant` | HTTP 200 | PM-KISAN, PMFBY, PM-KUSUM eligibility & documents | **VERIFIED API + UI** |
| 35 | FPO & Farmer Network | `/farmer/marketplace` | HTTP 200 | API verified; dedicated FPO directory UI tab still pending | **API-VERIFIED ONLY** |
| 36 | Direct Market Selling | `/farmer/marketplace` | HTTP 201 (`buyer_seller_listings`) | API + Atlas persisted; Marketplace inputs live | **VERIFIED API + DB** |
| 37 | Agri Input Marketplace | `/farmer/marketplace` | HTTP 200 (`marketplace_products`, Razorpay `TEST_MODE`) | 4 products load immediately on `All Categories` | **VERIFIED IN TEST MODE** |
| 38 | Equipment Rental Service | `/farmer/marketplace` | HTTP 200 (`equipment_rentals`) | Custom-hire cards with inline booking confirmation | **VERIFIED LIVE WORKING** |
| 39 | Warehouse & Cold Storage | `/farmer/marketplace` | HTTP 201 (`WH-BOOK-834B56`) | **NEW** `Warehouses & Storage` tab wired & verified | **VERIFIED LIVE WORKING** |
| 40 | Crop Cycle & Activity Log | `/farmer/farms` | HTTP 201 (`crop_cycles`) | API + Atlas persisted | **VERIFIED API + DB** |
| 41 | Agri Finance & KCC Loans | `/farmer/allied` | HTTP 200 | `HumanAIResultCard` (KCC EMI, 3% subvention savings, bank checklist) | **VERIFIED LIVE WORKING** |
| 42 | Livestock & Dairy Manager | `/farmer/allied` | HTTP 201 (`livestock_animals`) | Dairy yield (`30.5 L/day`) & herd cards verified | **VERIFIED LIVE WORKING** |
| 43 | Fisheries & Aquaculture | `/farmer/allied` | HTTP 201 (`aquaculture_ponds`) | Pond telemetry (`DO 6.2 ppm`, `pH 7.6`) verified | **VERIFIED LIVE WORKING** |
| 44 | Greenhouse & Hydroponics | `/farmer/allied` | HTTP 201 (`greenhouse_zones`) | Polyhouse metrics (`25.2°C`, `VPD 1.12 kPa`) verified | **VERIFIED LIVE WORKING** |
| 45 | Supply Chain Traceability QR | `/farmer/marketplace` | HTTP 201 (`qr_traceability_batches`) | Public QR PII redaction verified; UI generator tab pending | **VERIFIED API + DB** |
| 46 | Farm Accounting & Ledger | `/farmer/allied` | HTTP 201 (`farm_transactions`) | Revenue/Expense/Net Profit ledger verified | **VERIFIED LIVE WORKING** |
| 47 | Farm Inventory & Stock | `/farmer/allied` | HTTP 201 (`farm_inventory`) | Fixed blank qty/price (`120 kg`, `₹42 / kg`) | **VERIFIED LIVE WORKING** |
| 48 | Alerts & Reminders | Navbar Bell | HTTP 200 (`notifications`) | Unread badge + quick reminder scheduler fits 390px mobile | **VERIFIED LIVE WORKING** |
| 49 | Farm Reports & Analytics | `/farmer/reports` | HTTP 200 + CSV export | `HumanAIResultCard` + `en-IN` KPIs (`₹1,85,000`, `₹1,26,800`) | **VERIFIED LIVE WORKING** |
| 50 | My AI/ML Research Lab | `/farmer/research-lab` | HTTP 201 (`research_datasets`) | DOM file upload + EDA + plain-language ML metric explainer | **VERIFIED LIVE WORKING** |

---

## 4. AI/ML Correctness Findings & Fixes

1. **Eliminated Arbitrary `hash()` Confidence Fabrication (`ai_engine/classification/disease_classifier.py`):**
   - Previously computed `0.88 + (hash(top_disease_name) % 10) * 0.01`, producing arbitrary randomized percentages (88%–97%) even without an uploaded photo!
   - Replaced with deterministic, evidence-weighted scoring (`0.78` when both real image and strong symptom match exist; `0.66` when only image OR text symptoms exist — triggering automatic Low-Confidence KVK caution; `0.45` when neither matches).
2. **Fixed AI Assistant Wheat RAG Drift (`ai_engine/rag/knowledge_retriever.py` & `backend/app/api/v1/assistant.py`):**
   - Previously prepended `[Primary Crops=Wheat, Paddy]` to the search query, causing Wheat urea queries to match the Rice document!
   - Separated raw user query from farmer profile context, added punctuation-safe tokenization + crop-keyword weighting, and added authentic ICAR-IIWBR Wheat nitrogen dosage (`120–150 kg N/ha`, ~2.5 bags Neem-Coated Urea/acre across 3 splits).
3. **Model Promotion Gate Alignment:**
   - `crop_recommender.joblib` (`9ca3f660...`, 94.00% holdout test accuracy) is loaded and active.
   - Yield Prediction uses `BASELINE_PREFERRED` (historical district-crop mean with agro-climatic adjustment, beating GBR MAE 1.23 vs 1.35 t/ha).
   - Deprecated pooled `mandi_price_forecaster.joblib` (`R²=0.1607`, MAE `₹1,022/Qtl`) is excluded from production.
   - Foliar screening is honestly labelled Algorithmic Colorimetric (ExG) & ICAR Symptom Diagnosis (Non-Neural).

---

## 5. Backend, Database & Security Findings

- **Backend API Contracts:** Fixed missing `Optional` import in `intelligence.py` (114 OpenAPI paths live), missing `HTTPException` import in `allied.py`, and `WarehouseBookingCreate` payload (`quantity_bags`, `expected_entry_date`) in `MarketplacePage.jsx`.
- **Performance:** Added 60s circuit breaker cooldown to `mandi_service.py` — 20-concurrency / 200-request load test dropped from `21.54s` (`9.3 req/s`) to **`2.15s` (`92.8 req/s`, 0 errors, P50 `171.3 ms`, P95 `463.4 ms`)**.
- **Security Controls Verified (No Blanket OWASP Claim):**
  - Unauthenticated (`401`), malformed JWT (`401`), expired JWT (`401`), Farmer → `/api/v1/admin/*` (`403` after `deps.py` fix).
  - Farmer A vs Farmer B isolation on live Atlas records (`403`/`404`, zero cross-tenant leaks).
  - 6/6 malicious upload tests rejected (`400` PHP/XSS/traversal/`.exe`, `413` >10 MB).
  - **New:** Sliding-window brute-force login rate limiter in `backend/app/api/v1/auth.py` verified returning **HTTP `429 Too Many Requests`** on 16th failed attempt.
  - Public QR traceability leaks zero email, phone, or password fields.
  - Hardcoded default secrets scrubbed from `backend/app/config/settings.py`; explicit `settings.CORS_ORIGINS` enforced in `backend/app/main.py`.

---

## 6. Codebase Cleanup Log

Safely verified zero references before deleting **14 dead multi-role frontend files** left over from before the Single-Role `FARMER` architecture:
- Removed `frontend/src/pages/admin/` (7 files): `AdminDashboard.jsx`, `AuditLogsPage.jsx`, `IntegrationCenterPage.jsx`, `ModelGovernancePage.jsx`, `ResearcherApprovalsPage.jsx`, `SystemHealthPage.jsx`, `UserManagementPage.jsx`.
- Removed `frontend/src/pages/researcher/` (5 files): `DatasetsPage.jsx`, `EvaluationPage.jsx`, `ExperimentsPage.jsx`, `PromotionPage.jsx`, `ResearcherDashboard.jsx`.
- Removed `frontend/src/pages/auth/AdminBootstrapPage.jsx` and `frontend/src/pages/auth/ResearcherApplyPage.jsx` (2 files).
- Removed dead `applyResearcher` and `bootstrapAdmin` functions from `frontend/src/context/AuthContext.jsx`.
- **Preserved intact:** All datasets (`data/`), trained model artifacts (`ai_engine/models_data/`), audit docs (`docs/`), deployment configs, backend routers, and existing Farmer database records (`9` users preserved in MongoDB Atlas).

---

## 7. Actual Test & Responsive Browser Evidence

| Test Suite / Check | Command / Tool | Observed Result |
|---|---|---|
| **Frontend Explanation Unit Tests** | `node --test frontend/tests/aiExplanationFormatter.test.mjs` | **8 passed, 0 failed** (`74.95 ms`) |
| **Backend + AI/ML Regression Suite** | `PYTHONPATH=. .venv/bin/pytest tests/ -q` + `tests/ai_ml/test_ai_models.py -v` | **63 passed, 0 failed** (11/11 AI/ML + 52/52 backend/workflow tests) |
| **Frontend Production Build** | `cd frontend && npm run build` | **Passed in `2.44s`** (`2,201` modules, 26 code-split chunks, **0 chunk warnings**) |
| **Live AI & Security Probe** | Wheat RAG + Deterministic Confidence + 429 Rate Limiter + Warehouse HTTP 201 | **4/4 Passed** (`WH-BOOK-834B56`, `0.66 == 0.66`, `HTTP 429`) |
| **Desktop (`1280×800`) Browser** | Subagent `78a1949d` (`final_step_57.png`, `final_step_98.png`) | **0px sidebar overlap**, clean Landing/Sidebar/Profile/Reports/Assistant/Doctor/Twin/Soil/Irrigation/Satellite |
| **Tablet (`768×1024`) Browser** | Subagent `78a1949d` (`final_step_98.png`) | Hamburger menu opens `288px` drawer cleanly; **0px horizontal overflow** |
| **Mobile (`390×844`) Browser** | Subagent `78a1949d` (`final_step_67.png`) | **0px horizontal overflow** (`overflowingCount: 0`); all navbar controls fit `x ≤ 374px` |

### Host-Verified Browser Screenshots (Before vs. After)
- **Before Transformation:** [final_step_55.png](file:///Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/ba05a198-f82d-41d3-aff3-869b6f7e80c2/final_step_55.png)
- **After Human-Friendly Upgrade (Desktop `1280×800`):** [final_step_57.png](file:///Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/78a1949d-d136-479a-baaa-bd02f2af7c64/final_step_57.png)
- **After Mobile Header Fix (`390×844`, 0px Overflow):** [final_step_67.png](file:///Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/78a1949d-d136-479a-baaa-bd02f2af7c64/final_step_67.png)
- **After Complete Transformation (Desktop & Tablet `768×1024`):** [final_step_98.png](file:///Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/78a1949d-d136-479a-baaa-bd02f2af7c64/final_step_98.png)

---

## 8. Remaining Defects, Incomplete Features & Limitations (Honest List)

1. **Credential Rotation Required Before Staging:** MongoDB Atlas password & `APP_SECRET_KEY` that existed in earlier Git commits of `settings.py` must be rotated in Atlas & Render dashboards.
2. **External Provider Restrictions:** Fast2SMS (HTTP 401 IP whitelist + TRAI DLT), Brevo SMTP (SMTP 525 IP whitelist), AGMARKNET `data.gov.in` (upstream timeout → honest `CACHED DATA`), Razorpay (`TEST_MODE` only), Open-Meteo free tier (**non-commercial use only**).
3. **Staging Packaging:** `ai_engine/models_data/*.joblib` is git-ignored; Render staging requires allow-listing `crop_recommender.joblib` or training it in `buildCommand`, plus a Persistent Disk for farmer-trained Research Lab models.
4. **Minor UI Polish Remaining:**
   - At `768px` tablet width, the navbar brand text (`KISHANMITRA`) truncates slightly beside the hamburger icon.
   - Modules 35 (FPO Directory) and 45 (QR Batch UI generator) are backend API + DB verified but do not yet have dedicated tabs inside `MarketplacePage.jsx`.
   - Native long-form AI explanations cover Simple English, Simple Hindi, and Hinglish; other regional Indian language codes (`pa`, `mr`, `bn`, `gu`, `ta`, `te`, `kn`, `ml`, `or`, `as`) fall back cleanly to Hindi or English.
5. **Foliar Vision Model Scope:** Foliar disease screening remains algorithmic colorimetric + symptom matching until commercially licensed ICAR field datasets are trained and promoted.

---

## 9. Final Classification & Deployment Hold

- **Classification:** `MULTI-STATE PILOT / ADVANCED FUNCTIONAL PROTOTYPE`
- **Public Deployment:** **STOPPED (`autoDeploy: false`) — Explicit human approval required before any staging or public deployment.**
