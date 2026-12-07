"""
KishanMitra — Final Pre-Staging Release Gate Empirical Verification Script.
Executes isolated, non-destructive live verification across Tasks 1-5:
- Task 1: All 50 modules API + MongoDB Atlas persistence check
- Task 2: External APIs live connectivity, timestamps & provider classification
- Task 3: AI/ML Release Gate (registry alignment, live inference labels & artifacts)
- Task 4: Security (Auth, Farmer A/B isolation, malicious uploads, QR privacy, secrets scan) & Concurrent Load Test (P50/P95)
- Task 5: Staging deployment artifact & MongoDB Atlas check

Preserves all existing Farmer data; cleans up isolated test accounts & records on exit.
"""

import asyncio
import base64
import datetime
import hashlib
import io
import json
import os
import re
import ssl
import statistics
import time
import urllib.request
import uuid
from typing import Any, Dict, List

import certifi
import httpx
import jwt
from PIL import Image

from backend.app.config.settings import settings
from backend.app.database.connection import db_manager

API_BASE = "http://localhost:8000/api/v1"
ROOT_BASE = "http://localhost:8000"


def make_valid_png_b64() -> str:
    img = Image.new("RGB", (128, 128), color=(45, 130, 55))
    # Draw small brown lesion patch
    for x in range(40, 65):
        for y in range(40, 65):
            img.putpixel((x, y), (145, 85, 45))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


async def run_all_checks() -> Dict[str, Any]:
    report: Dict[str, Any] = {
        "executed_at_utc": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "task1_modules": [],
        "task2_external_apis": {},
        "task3_aiml_gate": {},
        "task4_security": {},
        "task4_performance": {},
        "task5_staging": {},
    }

    await db_manager.connect()
    db = db_manager.db

    run_tag = uuid.uuid4().hex[:8]
    email_a = f"gate_farmer_a_{run_tag}@kishanmitra.in"
    email_b = f"gate_farmer_b_{run_tag}@kishanmitra.in"
    pwd = f"GatePass@{run_tag}99"

    farmer_a_id = None
    farmer_b_id = None
    created_ids: Dict[str, List[Any]] = {}

    def track(col: str, doc_id: Any):
        if doc_id:
            created_ids.setdefault(col, []).append(doc_id)

    async with httpx.AsyncClient(timeout=20.0) as client:
        # 0. Health check
        h_resp = await client.get(f"{ROOT_BASE}/health")
        report["task5_staging"]["health_endpoint"] = {
            "status_code": h_resp.status_code,
            "body": h_resp.json() if h_resp.status_code == 200 else h_resp.text,
        }

        # Register isolated Farmer A and Farmer B, then login to obtain JWT tokens
        reg_a = await client.post(
            f"{API_BASE}/auth/register",
            json={
                "email": email_a,
                "password": pwd,
                "full_name": "Gate Test Farmer A",
                "phone": f"98{str(uuid.uuid4().int)[:8]}",
                "state": "Haryana",
                "district": "Karnal",
                "village": "Taraori",
            },
        )
        reg_b = await client.post(
            f"{API_BASE}/auth/register",
            json={
                "email": email_b,
                "password": pwd,
                "full_name": "Gate Test Farmer B",
                "phone": f"97{str(uuid.uuid4().int)[:8]}",
                "state": "Punjab",
                "district": "Ludhiana",
                "village": "Sahnewal",
            },
        )
        log_a = await client.post(f"{API_BASE}/auth/login", json={"email": email_a, "password": pwd})
        log_b = await client.post(f"{API_BASE}/auth/login", json={"email": email_b, "password": pwd})
        tok_a = log_a.json().get("access_token")
        tok_b = log_b.json().get("access_token")
        user_a = log_a.json().get("user", {})
        user_b = log_b.json().get("user", {})
        if not tok_a or not tok_b:
            raise RuntimeError(f"Login failed: reg_a={reg_a.status_code} {reg_a.text[:150]}, log_a={log_a.status_code} {log_a.text[:150]}")
        farmer_a_id = user_a.get("id") or user_a.get("_id")
        farmer_b_id = user_b.get("id") or user_b.get("_id")
        hdr_a = {"Authorization": f"Bearer {tok_a}"}
        hdr_b = {"Authorization": f"Bearer {tok_b}"}

        valid_png_b64 = make_valid_png_b64()

        # ==========================================================
        # TASK 1 — ALL 50 MODULES API + DB PERSISTENCE CHECK
        # ==========================================================
        async def test_mod(num: int, name: str, method: str, path: str, payload=None, params=None, db_check=None):
            t0 = time.perf_counter()
            try:
                resp = await client.request(
                    method,
                    f"{API_BASE}{path}",
                    headers=hdr_a,
                    json=payload,
                    params=params,
                )
                lat_ms = round((time.perf_counter() - t0) * 1000, 1)
                body = None
                try:
                    body = resp.json()
                except Exception:
                    body = resp.text[:200]
                persisted = "N/A"
                if db_check and resp.status_code in (200, 201):
                    persisted = await db_check(body)
                entry = {
                    "module_num": num,
                    "module_name": name,
                    "method": method,
                    "endpoint": f"/api/v1{path}",
                    "status_code": resp.status_code,
                    "latency_ms": lat_ms,
                    "db_persisted": persisted,
                    "ok": resp.status_code in (200, 201),
                    "sample": str(body)[:220],
                }
                report["task1_modules"].append(entry)
                return body
            except Exception as e:
                report["task1_modules"].append(
                    {
                        "module_num": num,
                        "module_name": name,
                        "method": method,
                        "endpoint": f"/api/v1{path}",
                        "status_code": 0,
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                        "db_persisted": False,
                        "ok": False,
                        "error": str(e),
                    }
                )
                return None

        # 1. Farmer Auth & Profile (Dashboard / Me)
        await test_mod(1, "My Farm Dashboard & Auth Profile", "GET", "/auth/me",
                       db_check=lambda b: db.users.find_one({"email": email_a}).__await__())
        # Fix db_check helper cleanly:
        report["task1_modules"].pop()

        async def check_doc(col_name: str, query: dict, track_id=None) -> bool:
            doc = await db[col_name].find_one(query)
            if doc and track_id:
                track(col_name, doc.get("_id"))
            return doc is not None

        await test_mod(1, "My Farm Dashboard & Auth Profile", "GET", "/auth/me",
                       db_check=lambda b: check_doc("users", {"email": email_a}))

        # 2. Farm Registry & Management
        farm_res = await test_mod(
            2, "Farm Registry & Management", "POST", "/farms",
            payload={
                "name": f"Gate Test Farm {run_tag}",
                "area_acres": 5.5,
                "state": "Haryana",
                "district": "Karnal",
                "village": "Taraori",
                "soil_type": "Alluvial",
                "water_source": "Tube Well",
                "latitude": 29.6857,
                "longitude": 76.9905,
            },
            db_check=lambda b: check_doc("farms", {"_id": b.get("id") or b.get("_id")}, track_id=True)
            if isinstance(b, dict) else asyncio.sleep(0, result=False),
        )
        farm_id = (farm_res or {}).get("id") or (farm_res or {}).get("_id") or "FARM-FALLBACK"

        # 3. AI Crop Disease Detection
        dis_res = await test_mod(
            3, "AI Crop Disease Detection", "POST", "/doctor/disease",
            payload={"crop": "Rice", "farm_id": farm_id, "image_base64": valid_png_b64, "symptoms_observed": "spindle lesions brown borders"},
            db_check=lambda b: check_doc("disease_analyses", {"_id": b.get("id")}, track_id=True) if isinstance(b, dict) else asyncio.sleep(0, result=False),
        )
        # 4. Disease Severity Analysis
        sev_res = await test_mod(
            4, "Disease Severity Analysis", "POST", "/doctor/severity",
            payload={"crop": "Rice", "image_base64": valid_png_b64},
        )
        # 5. AI Pest & Insect Detection
        await test_mod(5, "AI Pest & Insect Detection", "POST", "/doctor/pest",
                       payload={"crop": "Rice", "observations": "dead heart stem borer"})
        # 6. Weed Identification
        await test_mod(6, "Weed Identification", "POST", "/doctor/weed",
                       payload={"crop": "Wheat"})
        # 7. Nutrient Deficiency Diagnosis
        await test_mod(7, "Nutrient Deficiency Diagnosis", "POST", "/doctor/nutrient-deficiency",
                       payload={"crop": "Wheat", "leaf_symptoms": "yellowing on lower older leaves"})
        # 8. AI Crop Recommendation
        rec_res = await test_mod(
            8, "AI Crop Recommendation", "POST", "/intelligence/crop-recommendations",
            payload={"soil_ph": 6.8, "nitrogen": 90, "phosphorus": 42, "potassium": 43, "temperature_celsius": 25.0, "humidity_percent": 80.0, "rainfall_mm": 200.0},
        )
        # 9. Soil Health Intelligence
        soil_res = await test_mod(
            9, "Soil Health Intelligence", "POST", "/farms/soil-reports",
            payload={
                "farm_id": farm_id, "sample_date": "2026-12-01", "soil_ph": 7.2,
                "nitrogen_kg_ha": 220, "phosphorus_kg_ha": 18, "potassium_kg_ha": 280,
                "organic_carbon_percent": 0.55, "electrical_conductivity": 0.4, "soil_texture": "Loamy",
            },
            db_check=lambda b: check_doc("soil_reports", {"_id": b.get("id") or b.get("_id")}, track_id=True) if isinstance(b, dict) else asyncio.sleep(0, result=False),
        )
        # 10. AI Fertilizer Recommendation
        await test_mod(
            10, "AI Fertilizer Recommendation", "POST", "/intelligence/fertilizer-plan",
            payload={"crop": "Wheat", "farm_area_acres": 5.5, "growth_stage": "Basal", "soil_n": 220, "soil_p": 18, "soil_k": 280},
        )
        # 11. Crop Yield Prediction
        yield_res = await test_mod(
            11, "Crop Yield Prediction", "POST", "/intelligence/yield-prediction",
            payload={"crop": "Wheat", "farm_area_acres": 5.5, "soil_type": "Alluvial", "irrigation_type": "Drip", "rainfall_mm": 180, "fertilizer_used_kg": 450, "season": "Rabi"},
        )
        # 12. Sowing Date Prediction
        await test_mod(12, "Sowing Date Prediction", "POST", "/intelligence/sowing-date",
                       payload={"crop": "Wheat", "state": "Haryana", "district": "Karnal", "soil_moisture_percent": 32.0})
        # 13. Harvest Readiness Prediction
        await test_mod(13, "Harvest Readiness Prediction", "POST", "/intelligence/harvest-prediction",
                       payload={"crop": "Wheat", "sowing_date": "2026-11-10", "current_growth_stage": "Ripening", "expected_duration_days": 125})
        # 14. AI Irrigation Intelligence
        await test_mod(14, "AI Irrigation Intelligence (FAO-56)", "POST", "/intelligence/smart-irrigation",
                       payload={"crop": "Wheat", "growth_stage": "Mid-Season", "soil_type": "Loamy", "daily_temp_c": 24.0, "humidity_percent": 55.0, "wind_speed_kmh": 8.0, "daily_rainfall_mm": 0.0})
        # 15. Live Weather Intelligence
        w_res = await test_mod(15, "Live Weather Intelligence", "GET", "/weather/forecast",
                               params={"latitude": 29.6857, "longitude": 76.9905, "district": "Karnal"})
        # 16. Climate Risk Prediction
        await test_mod(16, "Climate Risk Prediction", "GET", "/weather/climate-risk",
                       params={"latitude": 29.6857, "longitude": 76.9905, "crop": "Wheat"})
        # 17. Satellite Crop Health (Copernicus)
        await test_mod(17, "Satellite Crop Health (Copernicus Live)", "GET", "/satellite/copernicus-live",
                       params={"latitude": 29.6857, "longitude": 76.9905})
        # 18. NDVI & EVI Vegetation Indices
        await test_mod(18, "NDVI & EVI Vegetation Analysis", "GET", "/satellite/observe",
                       params={"latitude": 29.6857, "longitude": 76.9905, "farm_id": farm_id})
        # 19. Crop Stress Detection
        await test_mod(19, "Satellite Crop Stress Detection", "GET", "/satellite/crop-stress",
                       params={"latitude": 29.6857, "longitude": 76.9905})
        # 20. Flood & Drought Assessment
        await test_mod(20, "Flood & Drought Assessment", "GET", "/satellite/flood-drought",
                       params={"latitude": 29.6857, "longitude": 76.9905})
        # 21. Mandi Price Intelligence
        await test_mod(21, "Mandi Price Intelligence", "GET", "/market/prices",
                       params={"state": "Haryana", "commodity": "Wheat"})
        # 22. Mandi Price Forecasting
        mf_res = await test_mod(22, "Mandi Price Forecasting", "POST", "/market/forecast",
                                payload={"commodity": "Wheat", "market": "Karnal", "state": "Haryana"})
        # 23. Market Selling Advisor
        await test_mod(23, "Market Selling Advisor", "GET", "/market/selling-advisor",
                       params={"commodity": "Wheat", "state": "Haryana", "district": "Karnal"})
        # 24. Profit & Cost Calculator (Economics)
        await test_mod(24, "Profit & Cost Calculator", "POST", "/market/economics",
                       payload={"crop": "Wheat", "farm_area_acres": 5.5, "seed_cost": 4000, "fertilizer_cost": 7000, "pesticide_cost": 2500, "labor_cost": 12000, "machinery_fuel_cost": 6000, "irrigation_electricity_cost": 2000, "expected_yield_quintals_per_acre": 22.0, "expected_selling_price_per_quintal": 2350})
        # 25. Digital Farm Twin
        await test_mod(25, "Digital Farm Twin Simulation", "POST", "/intelligence/twin/simulate",
                       payload={"farm_id": farm_id, "target_crop": "Wheat", "simulated_sowing_date": "2026-11-15", "fertilizer_intensity": "Standard", "rainfall_scenario": "Deficit (-25%)"})
        # 26. Crop Rotation Optimizer
        await test_mod(26, "Crop Rotation Optimizer", "POST", "/intelligence/crop-rotation",
                       payload={"previous_crops": ["Rice", "Wheat"], "soil_type": "Alluvial", "irrigation_available": True})
        # 27. AI Farm Planner
        plan_res = await test_mod(
            27, "AI Farm Planner", "POST", "/intelligence/farm-planner",
            params={"crop": "Wheat", "farm_area_acres": 5.5, "sowing_date": "2026-11-20", "farm_id": farm_id},
            db_check=lambda b: check_doc("farm_plans", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 28. Crop Quality Grading
        await test_mod(28, "Crop Quality Grading", "POST", "/allied/quality/grade",
                       payload={"commodity": "Wheat", "moisture_content_pct": 12.2, "foreign_matter_pct": 0.6, "broken_damaged_pct": 1.2})
        # 29. Storage & Shelf-Life Advisor
        await test_mod(29, "Storage & Shelf-Life Advisor", "GET", "/allied/quality/shelf-life-advisor",
                       params={"crop": "Wheat"})
        # 30. Agricultural Document OCR
        ocr_res = await test_mod(
            30, "Agricultural Document OCR", "POST", "/allied/ocr/analyze",
            payload={"document_type": "Soil Health Card", "file_name": "shc_karnal.jpg", "file_format": "JPG", "document_base64": valid_png_b64},
            db_check=lambda b: check_doc("ocr_documents", {"_id": b.get("document_id")}, track_id=True) if isinstance(b, dict) else asyncio.sleep(0, result=False),
        )
        ocr_doc_id = (ocr_res or {}).get("document_id")
        # 31. Crop Insurance Support (PMFBY)
        await test_mod(
            31, "Crop Insurance Support (PMFBY)", "POST", "/allied/insurance/claims",
            payload={"policy_number": f"PMFBY-{run_tag}", "crop_name": "Wheat", "affected_farm_id": farm_id, "damage_cause": "Hailstorm", "estimated_yield_loss_pct": 35.0, "incident_date": "2026-12-01"},
            db_check=lambda b: check_doc("crop_insurance_claims", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 32. AI Farming Assistant (RAG Chat)
        await test_mod(32, "AI Farming Assistant", "POST", "/assistant/chat",
                       payload={"message": "What is the recommended dosage for Wheat yellow rust?", "language": "en"})
        # 33. Agricultural Knowledge Center
        await test_mod(33, "Agricultural Knowledge Center", "GET", "/assistant/knowledge")
        # 34. Government Agri Schemes
        await test_mod(34, "Government Agri Schemes", "GET", "/assistant/schemes")
        # 35. FPO / Farmer Community Network
        await test_mod(35, "FPO & Farmer Community Network", "GET", "/marketplace/fpo/profiles")
        # 36. Direct Market Selling / Trade Network
        await test_mod(
            36, "Direct Market Selling (Trade Network)", "POST", "/marketplace/network/listings",
            payload={"commodity": "Wheat", "variety": "HD-2967", "quantity_quintals": 25.0, "expected_price_per_quintal": 2400.0, "location_district": "Karnal", "location_state": "Haryana", "quality_grade": "Grade A"},
            db_check=lambda b: check_doc("trade_listings", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 37. Agri Input Marketplace
        await test_mod(37, "Agri Input Marketplace", "GET", "/marketplace/products")
        # 38. Equipment Rental Service
        await test_mod(38, "Equipment Rental Service", "GET", "/marketplace/equipment")
        # 39. Warehouse & Cold Storage Booking
        await test_mod(39, "Warehouse & Cold Storage", "GET", "/marketplace/warehouses")
        # 40. Crop Cycle & Farm Activity Tracking
        await test_mod(
            40, "Crop Cycle & Field Activity Log", "POST", "/farms/crop-cycles",
            payload={"farm_id": farm_id, "crop_name": "Wheat", "variety": "HD-2967", "season": "Rabi", "sowing_date": "2026-11-15", "expected_harvest_date": "2027-04-10"},
            db_check=lambda b: check_doc("cropcycles", {"farm_id": farm_id}, track_id=True),
        )
        # 41. Agri Finance, Loans & Working Capital
        await test_mod(41, "Agri Finance & Loan Calculator", "POST", "/allied/finance/loan-calculator",
                       payload={"principal_inr": 200000, "annual_interest_rate_pct": 7.0, "tenure_months": 12, "is_kcc_prompt_repayment": True})
        # 42. Livestock & Dairy Management
        await test_mod(
            42, "Livestock & Dairy Management", "POST", "/allied/livestock",
            payload={"tag_id": f"BUF-{run_tag}", "animal_type": "Buffalo", "breed": "Murrah", "age_months": 48, "daily_milk_liters": 12.5, "health_status": "Healthy"},
            db_check=lambda b: check_doc("livestock_animals", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 43. Fisheries & Aquaculture Management
        await test_mod(
            43, "Fisheries & Aquaculture Management", "POST", "/allied/fisheries/ponds",
            payload={"pond_name": f"Pond-{run_tag}", "area_acres": 1.0, "water_source": "Tube Well", "species_stocked": ["Rohu", "Catla"], "stocking_density": 4000, "avg_weight_grams": 250.0},
            db_check=lambda b: check_doc("fisheries_ponds", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 44. Greenhouse & Protected Cultivation
        await test_mod(
            44, "Greenhouse & Protected Cultivation", "POST", "/allied/greenhouse/zones",
            payload={"zone_name": f"Polyhouse-{run_tag}", "system_type": "Naturally Ventilated Polyhouse", "crop": "Capsicum"},
            db_check=lambda b: check_doc("greenhouse_zones", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 45. Supply Chain Traceability & Public QR
        qr_res = await test_mod(
            45, "Supply Chain Traceability & QR", "POST", "/marketplace/qr-batches",
            payload={"farm_id": farm_id, "crop_name": "Basmati Rice", "variety": "PB-1121", "harvest_date": "2026-10-25", "quantity_kg": 1000, "organic_certified": True},
            db_check=lambda b: check_doc("qr_batches", {"farmer_id": farmer_a_id}, track_id=True),
        )
        qr_batch_id = (qr_res or {}).get("batch_id") or (qr_res or {}).get("id") or (qr_res or {}).get("_id")
        # 46. Farm Accounting & Expense Ledger
        await test_mod(
            46, "Farm Accounting & Expense Ledger", "POST", "/allied/finance/transactions",
            payload={"transaction_type": "EXPENSE", "category": "Seeds", "amount_inr": 4500, "payment_mode": "UPI", "description": "HD-2967 Certified Seed", "date": "2026-12-01"},
            db_check=lambda b: check_doc("farm_transactions", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 47. Farm Inventory & Stock Management
        await test_mod(
            47, "Farm Inventory & Stock Management", "POST", "/allied/inventory/items",
            payload={"item_name": f"Urea Bags {run_tag}", "item_category": "Fertilizer", "quantity": 10.0, "unit": "Bags", "reorder_level": 3.0, "storage_location": "Main Barn"},
            db_check=lambda b: check_doc("inventory_items", {"farmer_id": farmer_a_id}, track_id=True),
        )
        # 48. Automated Alerts & Notifications
        await test_mod(48, "Automated Alerts & Notifications", "GET", "/assistant/notifications")
        # 49. Reports & Analytics Export
        await test_mod(49, "Reports & Analytics Export", "GET", "/reports/export/summary")
        # 50. My AI/ML Research Lab (Dataset Registration + Model Registry)
        ds_res = await test_mod(
            50, "My AI/ML Research Lab", "POST", "/research/datasets",
            payload={"name": f"gate_soil_{run_tag}", "category": "Soil & Nutrients", "description": "Isolated staging gate dataset", "source_organization": "Farmer Research Lab", "num_samples": 120, "data_format": "CSV", "license_type": "CC BY 4.0"},
            db_check=lambda b: check_doc("research_datasets", {"_id": b.get("id") or b.get("dataset_id")}, track_id=True) if isinstance(b, dict) else asyncio.sleep(0, result=False),
        )

        # ==========================================================
        # TASK 2 — EXTERNAL APIS LIVE CONNECTIVITY & FRESHNESS
        # ==========================================================
        ssl_ctx = ssl.create_default_context(cafile=certifi.where())

        def probe_http(url: str, headers=None) -> Dict[str, Any]:
            t0 = time.perf_counter()
            try:
                req = urllib.request.Request(url, headers=headers or {"User-Agent": "KishanMitra-ReleaseGate/1.0"})
                with urllib.request.urlopen(req, context=ssl_ctx, timeout=8) as r:
                    raw = r.read(2048)
                    return {
                        "http_status": r.status,
                        "latency_ms": round((time.perf_counter() - t0) * 1000, 1),
                        "content_type": r.headers.get("Content-Type"),
                        "preview": raw[:300].decode("utf-8", errors="ignore") if "image" not in (r.headers.get("Content-Type") or "") else f"<binary {len(raw)} bytes>",
                    }
            except urllib.error.HTTPError as e:
                return {"http_status": e.code, "latency_ms": round((time.perf_counter() - t0) * 1000, 1), "error": str(e)}
            except Exception as e:
                return {"http_status": 0, "latency_ms": round((time.perf_counter() - t0) * 1000, 1), "error": str(e)}

        report["task2_external_apis"]["open_meteo_direct"] = probe_http(
            "https://api.open-meteo.com/v1/forecast?latitude=29.6857&longitude=76.9905&current=temperature_2m,relative_humidity_2m&timezone=auto"
        )
        report["task2_external_apis"]["copernicus_stac_direct"] = probe_http(
            "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a"
        )
        report["task2_external_apis"]["osm_tiles_direct"] = probe_http(
            "https://tile.openstreetmap.org/10/512/512.png"
        )

        # Test configured backend integration providers directly via ProviderStatusTracker
        from backend.app.integrations.status_tracker import ProviderStatusTracker
        tracker = ProviderStatusTracker()
        all_statuses = tracker.get_all_provider_statuses()
        provider_tests = {}
        for pid in ["open_meteo", "openweather", "agmarknet", "mongodb_atlas", "cloudinary", "razorpay", "fast2sms", "brevo_smtp", "copernicus", "gemini", "nasa_earthdata", "isro_bhuvan", "mapbox"]:
            try:
                res = await tracker.test_provider_connection(pid)
                # Scrub any key_id or secrets before logging
                res_str = json.dumps(res, default=str)
                res_str = re.sub(r"rzp_(test|live)_[A-Za-z0-9]+", "rzp_***_REDACTED", res_str)
                provider_tests[pid] = json.loads(res_str)
            except Exception as e:
                provider_tests[pid] = {"status": "ERROR", "error": str(e)}
        report["task2_external_apis"]["provider_status_summary"] = [
            {"provider_id": p["provider_id"], "name": p["name"], "is_configured": p["is_configured"], "status": p["status"]}
            for p in all_statuses
        ]
        report["task2_external_apis"]["provider_live_tests"] = provider_tests

        # ==========================================================
        # TASK 3 — AI/ML RELEASE GATE VERIFICATION
        # ==========================================================
        reg_resp = await client.get(f"{API_BASE}/research/models/registry", headers=hdr_a)
        artifact_hashes = {}
        for fname in ["crop_recommender.joblib", "yield_predictor.joblib", "mandi_price_forecaster.joblib"]:
            fpath = os.path.join("ai_engine/models_data", fname)
            if os.path.exists(fpath):
                h = hashlib.sha256(open(fpath, "rb").read()).hexdigest()
                artifact_hashes[fname] = {"exists": True, "size_bytes": os.path.getsize(fpath), "sha256": h}
            else:
                artifact_hashes[fname] = {"exists": False}

        with open("ai_engine/registry/model_promotion_registry.json") as f:
            promo_reg = json.load(f)

        report["task3_aiml_gate"] = {
            "artifact_hashes": artifact_hashes,
            "promotion_registry_gates": {
                k: {
                    "gate_decision": v.get("gate_decision"),
                    "default_production_method": v.get("default_production_method"),
                }
                for k, v in promo_reg.get("models", {}).items()
            },
            "runtime_registry_count": len(reg_resp.json()) if reg_resp.status_code == 200 else 0,
            "live_disease_source_model": (dis_res or {}).get("source_model"),
            "live_disease_is_labeled_algorithmic": "algorithmic" in str((dis_res or {}).get("source_model", "")).lower() and "resnet" not in str((dis_res or {}).get("source_model", "")).lower(),
            "live_crop_rec_model_version": (rec_res or {}).get("model_version"),
            "live_crop_rec_top_crop": ((rec_res or {}).get("recommended_crops") or [{}])[0].get("crop_name"),
            "live_yield_model_name": (yield_res or {}).get("model_name"),
            "live_yield_promotion_gate": (yield_res or {}).get("promotion_gate"),
            "live_mandi_model_name": (mf_res or {}).get("model_name"),
            "pooled_mandi_excluded": "deprecated" in str((mf_res or {}).get("model_name", "")).lower() and "sarima" not in str((mf_res or {}).get("model_name", "")).lower(),
            "live_severity_output": sev_res,
        }

        # ==========================================================
        # TASK 4 — SECURITY TESTS
        # ==========================================================
        sec = {}
        # 4a. Controlled Authorization Tests
        r_unauth = await client.get(f"{API_BASE}/farms")
        r_bad_jwt = await client.get(f"{API_BASE}/farms", headers={"Authorization": "Bearer invalid.jwt.token"})
        expired_tok = jwt.encode(
            {"sub": str(farmer_a_id), "role": "FARMER", "exp": datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=10)},
            settings.APP_SECRET_KEY or "wrong",
            algorithm="HS256",
        )
        r_exp_jwt = await client.get(f"{API_BASE}/farms", headers={"Authorization": f"Bearer {expired_tok}"})
        r_admin_as_farmer = await client.get(f"{API_BASE}/admin/users/pending", headers=hdr_a)
        sec["authorization"] = {
            "unauthenticated_farms_status": r_unauth.status_code,
            "malformed_jwt_status": r_bad_jwt.status_code,
            "expired_jwt_status": r_exp_jwt.status_code,
            "farmer_accessing_admin_endpoint_status": r_admin_as_farmer.status_code,
            "all_passed": (
                r_unauth.status_code == 401
                and r_bad_jwt.status_code == 401
                and r_exp_jwt.status_code == 401
                and r_admin_as_farmer.status_code in (401, 403)
            ),
        }

        # 4b. Farmer A vs Farmer B Isolation Tests
        iso_farm_get = await client.get(f"{API_BASE}/farms/{farm_id}", headers=hdr_b)
        iso_farm_put = await client.put(f"{API_BASE}/farms/{farm_id}", headers=hdr_b, json={"farm_name": "HACKED"})
        iso_ocr_confirm = await client.post(f"{API_BASE}/allied/ocr/{ocr_doc_id}/confirm", headers=hdr_b, json={"confirmed_fields": {"ph": 1.0}}) if ocr_doc_id else None
        iso_ocr_del = await client.delete(f"{API_BASE}/allied/ocr/{ocr_doc_id}", headers=hdr_b) if ocr_doc_id else None
        sec["farmer_isolation"] = {
            "farmer_b_get_farmer_a_farm": iso_farm_get.status_code,
            "farmer_b_put_farmer_a_farm": iso_farm_put.status_code,
            "farmer_b_confirm_farmer_a_ocr": iso_ocr_confirm.status_code if iso_ocr_confirm else None,
            "farmer_b_delete_farmer_a_ocr": iso_ocr_del.status_code if iso_ocr_del else None,
            "isolated": all(
                code in (403, 404)
                for code in [
                    iso_farm_get.status_code,
                    iso_farm_put.status_code,
                    iso_ocr_confirm.status_code if iso_ocr_confirm else 404,
                    iso_ocr_del.status_code if iso_ocr_del else 404,
                ]
            ),
        }

        # 4c. Malicious Upload Rejection Tests
        php_b64 = base64.b64encode(b"<?php system($_GET['cmd']); ?>").decode("ascii")
        xss_b64 = base64.b64encode(b"<script>alert('xss')</script>").decode("ascii")
        oversized_b64 = base64.b64encode(b"A" * (10 * 1024 * 1024 + 50000)).decode("ascii")

        u_php_dis = await client.post(f"{API_BASE}/doctor/disease", headers=hdr_a, json={"crop": "Rice", "image_base64": php_b64})
        u_xss_dis = await client.post(f"{API_BASE}/doctor/disease", headers=hdr_a, json={"crop": "Rice", "image_base64": xss_b64})
        u_big_dis = await client.post(f"{API_BASE}/doctor/disease", headers=hdr_a, json={"crop": "Rice", "image_base64": oversized_b64})
        u_trav_ocr = await client.post(f"{API_BASE}/allied/ocr/analyze", headers=hdr_a, json={"document_type": "Soil Health Card", "file_name": "../../etc/passwd.jpg", "file_format": "JPG"})
        u_exe_ocr = await client.post(f"{API_BASE}/allied/ocr/analyze", headers=hdr_a, json={"document_type": "Soil Health Card", "file_name": "malware.exe", "file_format": "EXE"})
        u_php_ocr = await client.post(f"{API_BASE}/allied/ocr/analyze", headers=hdr_a, json={"document_type": "Soil Health Card", "file_name": "shell.jpg", "file_format": "JPG", "document_base64": php_b64})

        sec["malicious_uploads"] = {
            "php_shell_as_disease_image": u_php_dis.status_code,
            "xss_script_as_disease_image": u_xss_dis.status_code,
            "oversized_10mb_disease_image": u_big_dis.status_code,
            "path_traversal_ocr_filename": u_trav_ocr.status_code,
            "exe_extension_ocr": u_exe_ocr.status_code,
            "php_payload_inside_ocr_jpg": u_php_ocr.status_code,
            "all_rejected": (
                u_php_dis.status_code == 400
                and u_xss_dis.status_code == 400
                and u_big_dis.status_code == 413
                and u_trav_ocr.status_code == 400
                and u_exe_ocr.status_code == 400
                and u_php_ocr.status_code == 400
            ),
        }

        # 4d. Public QR Endpoint Privacy Check
        if qr_batch_id:
            qr_pub = await client.get(f"{API_BASE}/marketplace/trace/{qr_batch_id}")
            qr_txt = qr_pub.text.lower()
            sec["public_qr_privacy"] = {
                "status_code": qr_pub.status_code,
                "leaks_email": email_a.lower() in qr_txt,
                "leaks_password": "password" in qr_txt or "hashed_password" in qr_txt,
                "leaks_phone": user_a.get("phone", "NONE") in qr_txt if user_a.get("phone") else False,
            }

        # 4e. Secrets Exposure Scan (settings.py, frontend/dist, /health)
        secret_patterns = [r"mongodb\+srv://[^\"\s]+:[^\"\s]+@", r"rzp_(test|live)_[A-Za-z0-9]{10,}", r"AIza[0-9A-Za-z\-_]{30,}"]
        leaks_found = []
        scan_targets = ["backend/app/config/settings.py"]
        if os.path.isdir("frontend/dist/assets"):
            for fn in os.listdir("frontend/dist/assets"):
                scan_targets.append(os.path.join("frontend/dist/assets", fn))
        for path in scan_targets:
            if os.path.isfile(path):
                txt = open(path, "r", errors="ignore").read()
                for pat in secret_patterns:
                    if re.search(pat, txt):
                        leaks_found.append({"file": path, "pattern": pat})
        sec["secrets_scan"] = {
            "files_scanned": len(scan_targets),
            "hardcoded_secrets_found": leaks_found,
            "clean": len(leaks_found) == 0,
        }
        report["task4_security"] = sec

        # ==========================================================
        # TASK 4 — CONTROLLED CONCURRENT LOAD TEST
        # ==========================================================
        endpoints_load = [
            ("GET", f"{ROOT_BASE}/health", None, None),
            ("GET", f"{API_BASE}/auth/me", hdr_a, None),
            ("POST", f"{API_BASE}/intelligence/crop-recommendations", hdr_a,
             {"soil_ph": 6.8, "nitrogen": 90, "phosphorus": 42, "potassium": 43, "temperature_celsius": 25.0, "humidity_percent": 80.0, "rainfall_mm": 200.0}),
            ("GET", f"{API_BASE}/market/prices?state=Haryana&commodity=Wheat", hdr_a, None),
            ("POST", f"{API_BASE}/intelligence/yield-prediction", hdr_a,
             {"crop": "Wheat", "farm_area_acres": 5.5, "soil_type": "Alluvial", "irrigation_type": "Drip", "rainfall_mm": 180, "fertilizer_used_kg": 450, "season": "Rabi"}),
        ]

        latencies_all = []
        per_endpoint: Dict[str, List[float]] = {}
        errors_load = 0
        sem = asyncio.Semaphore(20)

        async def worker(idx: int):
            nonlocal errors_load
            m, url, h, body = endpoints_load[idx % len(endpoints_load)]
            ep_key = url.replace(ROOT_BASE, "").split("?")[0]
            async with sem:
                t0 = time.perf_counter()
                try:
                    r = await client.request(m, url, headers=h, json=body)
                    dt = (time.perf_counter() - t0) * 1000
                    if r.status_code in (200, 201):
                        latencies_all.append(dt)
                        per_endpoint.setdefault(ep_key, []).append(dt)
                    else:
                        errors_load += 1
                except Exception:
                    errors_load += 1

        t_load_start = time.perf_counter()
        await asyncio.gather(*(worker(i) for i in range(200)))
        total_load_sec = time.perf_counter() - t_load_start

        def pcts(vals: List[float]) -> Dict[str, float]:
            if not vals:
                return {"p50_ms": 0, "p95_ms": 0, "p99_ms": 0, "mean_ms": 0}
            s = sorted(vals)
            return {
                "count": len(s),
                "mean_ms": round(statistics.mean(s), 2),
                "p50_ms": round(s[int(len(s) * 0.50)], 2),
                "p95_ms": round(s[min(len(s) - 1, int(len(s) * 0.95))], 2),
                "p99_ms": round(s[min(len(s) - 1, int(len(s) * 0.99))], 2),
            }

        report["task4_performance"] = {
            "concurrency": 20,
            "total_requests": 200,
            "errors": errors_load,
            "total_duration_sec": round(total_load_sec, 2),
            "throughput_rps": round(200 / total_load_sec, 1),
            "overall": pcts(latencies_all),
            "per_endpoint": {k: pcts(v) for k, v in per_endpoint.items()},
        }

    # ==========================================================
    # CLEANUP ALL ISOLATED TEST DATA (PRESERVE EXISTING FARMERS)
    # ==========================================================
    cleaned_counts = {}
    for col_name, ids in created_ids.items():
        res = await db[col_name].delete_many({"_id": {"$in": ids}})
        cleaned_counts[col_name] = res.deleted_count
    # Also remove isolated test accounts & tokens
    u_del = await db.users.delete_many({"email": {"$in": [email_a, email_b]}})
    cleaned_counts["users_test_accounts"] = u_del.deleted_count
    if farmer_a_id or farmer_b_id:
        t_ids = [x for x in [farmer_a_id, farmer_b_id] if x]
        await db.refreshtokens.delete_many({"user_id": {"$in": t_ids}})
        await db.tokenfamilies.delete_many({"user_id": {"$in": t_ids}})
    report["cleanup_summary"] = cleaned_counts

    os.makedirs("docs/audit", exist_ok=True)
    with open("docs/audit/pre_staging_gate_evidence.json", "w") as f:
        json.dump(report, f, indent=2, default=str)

    passed_mods = sum(1 for m in report["task1_modules"] if m["ok"])
    failed_mods = [m for m in report["task1_modules"] if not m["ok"]]
    print(f"Task 1 Modules OK: {passed_mods}/{len(report['task1_modules'])}")
    if failed_mods:
        print("Failed Modules:", [(m["module_num"], m["module_name"], m["status_code"], m.get("sample", m.get("error"))) for m in failed_mods])
    print("Task 3 AI/ML Gate:", json.dumps(report["task3_aiml_gate"], indent=2))
    print("Task 4 Security:", json.dumps(report["task4_security"], indent=2))
    print("Task 4 Load Test:", json.dumps(report["task4_performance"], indent=2))
    return report


if __name__ == "__main__":
    asyncio.run(run_all_checks())
