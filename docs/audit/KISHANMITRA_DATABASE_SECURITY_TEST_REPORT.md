# KISHANMITRA — DATABASE, AUTHENTICATION & SECURITY TEST REPORT

**Execution Date:** 2026-12-07  
**Database Engine:** MongoDB Atlas (existing configuration preserved; zero real farmer accounts modified or deleted; all 9 pre-existing user records remain intact).

## 1. Security, RBAC & Cross-Farmer Isolation Test Matrix

| Test ID | Security / Isolation Case | Expected HTTP | Actual HTTP | Status |
|---|---|---:|---:|---|
| SEC-01 | Invalid login credentials rejected (401) | `[401]` | `401` | **PASS** |
| SEC-02 | Invalid JWT token rejected (401) | `[401]` | `401` | **PASS** |
| SEC-03 | Missing Authorization header rejected (401/403) | `[401, 403]` | `401` | **PASS** |
| SEC-04 | Farmer blocked from Admin health endpoint (403) | `[403]` | `403` | **PASS** |
| SEC-05 | Farmer blocked from Admin audit logs (403) | `[403]` | `403` | **PASS** |
| SEC-06 | Cross-farmer Farm isolation (Farmer B cannot see Farmer A's farm) | `[403, 404]` | `403` | **PASS** |
| SEC-07 | Cross-farmer Research artifact isolation (Farmer B blocked from Farmer A's model) | `[403, 404]` | `404` | **PASS** |
| SEC-08 | Cross-farmer Research prediction isolation (Farmer B blocked) | `[403, 404]` | `404` | **PASS** |
| SEC-09 | Duplicate farmer registration rejected (400) | `[400]` | `400` | **PASS** |
| SEC-10 | Mismatched State + District rejected (422) | `[422]` | `422` | **PASS** |

## 2. Database Persistence & Cleanup Verification
- Verified structured Farmer location fields (`state`, `state_code`, `district`, `district_code`, `block`, `village`, `country`, `latitude`, `longitude`) persisted in MongoDB Atlas on `POST /api/v1/auth/register` and updated cleanly on `PUT /api/v1/auth/me`.
- Verified diagnosis records persisted in `disease_analyses` (`GET /api/v1/doctor/history` returned all 16 live uploaded PlantDoc scans for the isolated QA farmer).
- Verified Research Lab datasets, `.joblib` artifacts, and farm parcels are strictly scoped to `farmer_id` — Farmer B received HTTP `403`/`404` when attempting to access Farmer A's farm (`GET /farms/{farm_id}`), model artifact (`GET /research/experiments/{id}/artifact`), or inference endpoint (`POST /research/experiments/{id}/predict`).
- Verified temporary QA accounts were purged via official `DELETE /api/v1/auth/me` (`HTTP 200`), preserving all original user accounts in MongoDB Atlas.
