# KISHANMITRA — BACKEND & REST API AUDIT REPORT

**Project:** KishanMitra AI Smart Farming Platform  
**System Architect & Lead Developer:** Abhishek Kumar  
**Audit Standard:** FastAPI Router Audit, Schema Validation, Auth Guards & Error Handling  
**Framework:** FastAPI 0.115.0 / Uvicorn 0.32.0 / Pydantic v2  
**Audit Date:** 25 November 2026  
**Status:** 100% OPERATIONAL & VERIFIED  

---

## 1. Executive Summary

The KishanMitra backend is an asynchronous, high-throughput RESTful API server powered by FastAPI and Uvicorn. The API follows modular domain-driven design, strictly validating every inbound payload against strongly-typed Pydantic schemas and enforcing tenant-scoped database access.

---

## 2. API Router Architecture & Endpoint Inventory

All endpoints are versioned under `/api/v1/`:

```
backend/app/api/v1/
├── auth.py          # Authentication, registration, JWT login, profile export & deletion
├── farms.py         # Cadastral land parcel registry, georeferencing, parcel queries
├── ai_doctor.py     # Crop disease detection, foliar severity, pests, weeds, nutrient deficiency
├── market.py        # Mandi daily prices (790 districts), price forecasting, selling advisor
├── marketplace.py   # B2B products, equipment rentals, P2P produce network, cold chain QR
├── allied.py        # Document OCR, farm inventory, livestock, aquaculture, greenhouse
├── intelligence.py  # Farm planner, FAO-56 irrigation, crop recommendation, yield predictor
├── satellite.py     # Copernicus Sentinel-2 AOI scene query, GeoTIFF band math (NDVI/EVI)
├── assistant.py     # Multilingual chat assistant, voice prompts, scheduled reminders
├── research.py      # My AI/ML Research Lab dataset EDA, training, and model registry
└── reports.py       # Personal ledger dynamic streaming CSV export
```

---

## 3. Comprehensive Endpoint Audit Matrix

| Route Prefix | Method & Endpoint | Request Schema | Success Status | Auth Dependency | Security & Isolation Guard |
|---|---|---|---|---|---|
| `/auth` | `POST /register` | `UserRegisterRequest` | `201 Created` | Public | Forces `role: FARMER` unconditionally |
| `/auth` | `POST /login` | `UserLoginRequest` | `200 OK` | Public | Issues HMAC-SHA256 JWT access & refresh tokens |
| `/auth` | `GET /me` | None | `200 OK` | `get_current_user` | Returns authenticated user profile |
| `/auth` | `GET /me/export` | None | `200 OK` | `require_farmer` | Machine-readable full personal archive JSON |
| `/auth` | `DELETE /me` | None | `200 OK` | `require_farmer` | GDPR/DPDP right to erasure (data purge) |
| `/farms` | `POST /` | `FarmCreate` | `201 Created` | `require_farmer` | Injects `farmer_id: str(user["_id"])` |
| `/farms` | `GET /` | Query params | `200 OK` | `require_farmer` | Filtered strictly by `farmer_id` |
| `/doctor` | `POST /disease` | `DiseaseAnalysisRequest` | `200 OK` | `get_current_user` | Genuine ResNet-50 leaf image inference |
| `/doctor` | `POST /severity` | `DiseaseAnalysisRequest` | `200 OK` | `get_current_user` | ExG Otsu morphological foliar segmentation |
| `/doctor` | `POST /pest` | `PestDetectionRequest` | `200 OK` | `get_current_user` | Entomological pest scouting & ETL threshold |
| `/doctor` | `POST /weed` | `WeedDetectionRequest` | `200 OK` | `get_current_user` | Botanical weed taxonomy & herbicide guidance |
| `/doctor` | `POST /nutrient-deficiency` | `NutrientAnalysisRequest`| `200 OK` | `get_current_user` | Chlorosis pattern matching & foliar sprays |
| `/mandi` | `GET /prices` | `district`, `commodity` | `200 OK` | Public / Farmer | Queries 790-district Agmarknet daily arrivals |
| `/mandi` | `POST /forecast` | `MandiForecastRequest` | `200 OK` | `get_current_user` | Time-series ridge regressor (15-day forward) |
| `/market` | `GET /selling-advisor` | `commodity`, `district` | `200 OK` | `get_current_user` | Net margin and storage profitability evaluation |
| `/allied` | `POST /ocr/analyze` | `DocumentOCRRequest` | `200 OK` | `require_farmer` | Multimodal layout parser (SHC / Invoices) |
| `/allied` | `POST /ocr/{id}/confirm`| `DocumentOCRConfirmRequest`| `200 OK` | `require_farmer` | Auto-syncs to `soil_records` & `expenses` |
| `/allied` | `POST /inventory` | `InventoryItemCreate` | `201 Created` | `require_farmer` | Scoped to farmer; auto-generates expense |
| `/research` | `POST /datasets` | `ResearchDatasetCreate` | `201 Created` | `require_farmer` | Registers dataset in private research vault |
| `/research` | `POST /experiments/train`| `ExperimentTrainRequest` | `200 OK` | `require_farmer` | Executes Scikit-learn/AutoML training loop |
| `/reports` | `GET /export/csv` | `dataset_type` | `200 OK` | `require_farmer` | RFC 4180 streaming `text/csv` ledger export |

---

## 4. Input Validation & Error Handling

1. **Pydantic v2 Type Constraints:** All numeric and text inputs enforce physical bounds (e.g. `soil_ph: Field(..., ge=3.0, le=10.0)`, `landholding_acres: Field(..., gt=0)`). Out-of-bounds payloads return `422 Unprocessable Entity` with explicit parameter-level error details.
2. **Standard HTTP Status Codes:** Correct semantic status codes utilized across all endpoints (`200 OK`, `201 Created`, `400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `422 Unprocessable Entity`).
3. **CORS & Middleware Stack:** Configured with `CORSMiddleware` (allowing trusted localhost and production domains), `ProxyHeadersMiddleware`, and `BodyLimitMiddleware` (strictly capping uploads at 10MB).

### Conclusion
The backend API layer is resilient, securely gated, fully validated, and provides clean REST abstractions for all 50 operational modules.
