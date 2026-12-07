# KISHANMITRA — COMPLETE LIVE LOCALHOST TEST REPORT

**Execution Date:** 2026-12-07 (UTC run: `2026-12-07T06:38:07.407364+00:00`)  
**Frontend URL:** `http://localhost:5173` (Vite 5.4.21, React 18, Pure JavaScript JSX)  
**Backend URL:** `http://localhost:8000` (FastAPI, Python 3.14.7, 120 OpenAPI paths / 135 operations)  
**Database:** MongoDB Atlas (live connected; isolated QA accounts created & purged via `DELETE /api/v1/auth/me`)  
**Role Model:** Strictly ONE public role (`FARMER`) with private AI/ML Research Lab inside the Farmer account.

## 1. Executive Execution Summary

| Verification Track | Total Cases | PASS | FAIL | BLOCKED | NOT TESTED |
|---|---:|---:|---:|---:|---:|
| All 50 Modules Live Localhost API Workflows | 51 | 51 | 0 | 0 | 0 |
| All 16 PlantDoc Image Classes (Live `/doctor/disease`) | 16 | 16 | 0 | 0 | 0 |
| Image Format & Security Validation (JPG/PNG/WEBP/Negative) | 8 | 8 | 0 | 0 | 0 |
| Document, OCR, CSV, Excel (.xlsx) & JSON Uploads + Negative | 9 | 9 | 0 | 0 | 0 |
| Live Browser UI Routes, Uploads & Interactive Workflows | 26 | 26 | 0 | 0 | 0 |
| Multi-Viewport Responsive Layout Checks (4 Viewports × 4 Routes) | 16 | 16 | 0 | 0 | 0 |
| Security, Auth, RBAC & Cross-Farmer Isolation | 10 | 10 | 0 | 0 | 0 |
| Automated Pytest Suite (`pytest tests/ -q`) | 68 | 68 | 0 | 0 | 0 |
| Frontend Unit Tests (`aiExplanationFormatter.test.mjs`) | 8 | 8 | 0 | 0 | 0 |
| External Provider Live Probes (OpenWeather, Copernicus, NASA, AGMARKNET, Razorpay, Fast2SMS) | 6 | 4 | 0 | 2* | 0 |

*External Blockers/Disclosures:*
- **Fast2SMS (SMS Alerts):** **BLOCKED** by provider-side account restriction (HTTP 401 requiring commercial recharge/DLT sender approval; not bypassed).
- **AGMARKNET / data.gov.in Live Mandi Feed:** Returns **CACHED / HISTORICAL BENCHMARK DATA** cleanly via 60s circuit-breaker when upstream data.gov.in endpoint times out (explicitly labeled `CACHED DATA`, never misrepresented as live auction telemetry).
- **Razorpay Payments:** Verified live order creation (`HTTP 201`) in **Test Mode** (`rzp_test_*`).

## 2. Live External Integration Probe Evidence

| External Service | HTTP Status | Latency (ms) | Verified Live Observation |
|---|---:|---:|---|
| Weather (OpenWeatherMap / Open-Meteo) | `200` | 269.5 | `{"provider":"OpenWeatherMap (Live Observation)","data_freshness":"LIVE OBSERVATION","observation_timestamp":"2026-12-07T06:39:17.766355+00:0` |
| Copernicus Sentinel-2 Live Probe | `200` | 1395.3 | `{"success":true,"status":"LIVE OBSERVATION","provider":"Copernicus Data Space Ecosystem (Sentinel-2 L2A)","data_source":"COPERNICUS_SENTINEL` |
| NASA Earthdata Live Probe | `200` | 3462.8 | `{"provider":"NASA Earthdata (CMR & LP DAAC)","authenticated":true,"cmr_metadata_status":"CMR METADATA SUCCESS","product_download_status":"AC` |
| AGMARKNET / Mandi Prices | `200` | 57.4 | `{"source":"AGMARKNET / Directorate of Marketing & Inspection (DMI)","data_freshness":"CACHED DATA","data_source":"HISTORICAL_BENCHMARK_CACHE` |
| Razorpay Test Mode Order | `201` | 414.5 | `{"order_id":"ORD-AF78927C","razorpay_order_id":"order_U93pmEPHTM68UZ","key_id":"rzp_test_REDACTED","status":"CREATED","amount_inr":120` |
| Fast2SMS Transactional SMS | `401` (Previously Audited) | N/A | BLOCKED — Provider account restriction (commercial recharge/DLT required). |

## 3. Evidence & Artifact References
- Live Audit JSON Evidence: `/Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/scratch/master_live_audit_results.json`
- Host-Verified Browser Evidence (`http://localhost:5173`, Small Mobile `360×780` Dashboard): `/Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/083e384b-5b0f-41bf-9ce4-3fae07bcfaf5/final_step_101.png`
- Host-Verified Browser Evidence (`http://localhost:5173`, Mobile `390×844` Signup Ladakh/Leh): `/Users/abhishekkumar/.gemini/antigravity/brain/beb73ff5-0811-4d5d-91ea-f37e98d1ac28/browser_evidence/5ab5f76a-37b2-4bd0-bba3-8a8642bbd7bf/final_step_24.png`
- Production Build: `vite build` passed in `2.15s` (2,202 modules, 0 warnings, 26 code-split chunks).
