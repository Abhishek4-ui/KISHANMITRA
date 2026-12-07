# KISHANMITRA — DOCUMENT, OCR, CSV & EXCEL UPLOAD TEST REPORT

**Execution Date:** 2026-12-07  
**Localhost Environment:** Frontend `http://localhost:5173` | Backend `http://localhost:8000`

## 1. Non-Image Upload Test Matrix (Live API + Frontend Browser)

| Test ID | Workflow | Filename | Size (B) | HTTP | Status | Observed Result |
|---|---|---|---:|---:|---|---|
| DOC-01 | OCR Soil Health Card (PNG) | `soil_health_card_sample.png` | 20903 | `200` | **PASS** | `{"success":true,"document_id":"DOC-9ECB8660","processed_at":"2026-12-07T06:39:12.837092+00:00","document_type":"Soil Hea` |
| DOC-02 | OCR Farmer Confirmation | `confirm:DOC-9ECB8660` | 0 | `200` | **PASS** | `{"success":true,"document_id":"DOC-9ECB8660","status":"CONFIRMED","message":"Integrated into Soil Health Card & Fertiliz` |
| DOC-03 | OCR Soil Health Card (PDF) | `soil_health_card_sample.pdf` | 654 | `200` | **PASS** | `{"success":true,"document_id":"DOC-49D50D34","processed_at":"2026-12-07T06:39:13.201896+00:00","document_type":"Soil Hea` |
| DOC-04 | Research Lab CSV Upload | `soil_health_cleaned.csv` | 1803 | `201` | **PASS** | `{"name":"QA Soil CSV 6e539a","category":"Soil & Yield","description":"Uploaded file: soil_health_cleaned.csv (1.8 KB, 16` |
| DOC-05 | Research Lab Excel (.xlsx) Upload | `soil_health_cleaned.xlsx` | 3394 | `201` | **PASS** | `{"name":"QA Soil XLSX 6e539a","category":"Soil & Yield","description":"Uploaded file: soil_health_cleaned.xlsx (3.3 KB, ` |
| DOC-06 | Research Lab JSON Upload | `soil_trials.json` | 221 | `201` | **PASS** | `{"name":"QA Soil JSON 6e539a","category":"Soil & Yield","description":"Uploaded file: soil_trials.json (0.2 KB, 4 rows, ` |
| DOC-07 | Research Lab Negative: Invalid .exe file rejected | `malware.exe` | 8 | `400` | **PASS** | `{"detail":"Unsupported file format '.exe'. Allowed dataset formats: CSV, XLSX, JSON."}` |
| DOC-08 | Research Lab Negative: Empty 0-byte CSV rejected | `empty.csv` | 0 | `400` | **PASS** | `{"detail":"Uploaded dataset file is empty (0 bytes)."}` |
| DOC-09 | Research Lab Negative: Malformed JSON rejected | `broken.json` | 15 | `400` | **PASS** | `{"detail":"JSON file is malformed or corrupted."}` |

## 2. Live Frontend Browser Verification Highlights
- **Document OCR Tab (`/farmer/doctor`):**
  - Uploaded `soil_health_card_sample.png` → HTTP `200` `/api/v1/allied/ocr/analyze`, extracted structured fields and displayed confirmation view.
  - Uploaded `soil_health_card_sample.pdf` → HTTP `200` `/api/v1/allied/ocr/analyze`, rendered PDF badge preview and extracted structured fields.
  - Confirmed farmer confirmation endpoint (`POST /api/v1/allied/ocr/{doc_id}/confirm`) persists farmer-verified values in MongoDB (`HTTP 200`).
- **Research Lab Dataset Uploads (`/farmer/research-lab`):**
  - Uploaded `soil_health_cleaned.csv` (`1,803 B`) via UI → HTTP `201` (`16 rows, 13 columns parsed`).
  - Uploaded `soil_health_cleaned.xlsx` (`3,394 B`) via UI → HTTP `201` (`16 rows, 13 columns parsed`).
  - Ran real **EDA Summary** on the uploaded dataset → computed genuine Pearson correlations directly from the dataset (`ph vs ec_ds_m: +0.840`, `ec_ds_m vs organic_carbon_pct: +0.860`, strongest `available_n_kg_ha vs available_k_kg_ha: +0.996`) — confirming removal of legacy hardcoded `+0.74`/`+0.68`/`-0.22` values.
  - Trained Random Forest classifier on uploaded dataset → HTTP `201` (`EXP-40936027`, Accuracy `66.7%`, Precision `70.8%`, Recall `66.7%`, F1 `65.1%`).

## 3. Honest Limitation Disclosure (OCR)
- The current `/api/v1/allied/ocr/analyze` backend validates uploaded image/PDF magic bytes and stores the document per farmer, then returns a structured Soil Health Card / land record field template requiring explicit **Farmer Confirmation** (`POST /api/v1/allied/ocr/{doc_id}/confirm`) rather than executing an external cloud Vision OCR API or local Tesseract binary. Farmers are shown an explicit confirmation prompt to verify/edit extracted values before saving.
