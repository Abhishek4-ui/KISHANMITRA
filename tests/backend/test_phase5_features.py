import pytest
import uuid
from contextlib import asynccontextmanager
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@asynccontextmanager
async def authenticated_farmer_session():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        unique_suffix = uuid.uuid4().hex[:6]
        email = f"farmer.p5_{unique_suffix}@kishanmitra.in"
        password = "Password123#Secure"
        await client.post("/api/v1/auth/register", json={
            "email": email,
            "password": password,
            "full_name": f"Farmer Ramesh_{unique_suffix}",
            "state": "Maharashtra",
            "district": "Wardha"
        })
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        yield client, headers

@pytest.mark.asyncio
async def test_ocr_analyze_confirm_and_ledger_sync():
    """Phase 5 C1: Document OCR analysis, historical vault, and auto-sync into Soil Health & Expenses."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Submit sample Soil Health Card OCR
        ocr_payload = {
            "document_type": "Soil Health Card (SHC)",
            "document_base64": "data:image/jpeg;base64,samplebase64encodedcontent",
            "metadata": {"notes": "Phase 5 Test SHC"}
        }
        res = await client.post("/api/v1/allied/ocr/analyze", json=ocr_payload, headers=headers)
        assert res.status_code == 200
        data = res.json()
        assert "document_id" in data
        assert data["document_type"] == "Soil Health Card (SHC)"
        assert data["confidence_score"] > 0.8
        doc_id = data["document_id"]
        assert "nitrogen_kg_ha" in data["extracted_data"]

        # 2. Query documents list
        docs_res = await client.get("/api/v1/allied/ocr/documents", headers=headers)
        assert docs_res.status_code == 200
        docs_list = docs_res.json()
        assert any(d["document_id"] == doc_id for d in docs_list)

        # 3. Farmer manually confirms document -> syncs to soil health card
        conf_res = await client.post(
            f"/api/v1/allied/ocr/{doc_id}/confirm",
            json={"verified_data": data["extracted_data"]},
            headers=headers
        )
        assert conf_res.status_code == 200
        conf_data = conf_res.json()
        assert conf_data["status"] == "CONFIRMED"
        assert "Integrated into Soil Health" in conf_data["message"]

        # 4. Submit Fertilizer Receipt OCR -> syncs to expense ledger
        receipt_payload = {
            "document_type": "Fertilizer / Pesticide Purchase Receipt",
            "document_base64": "data:image/jpeg;base64,samplebill",
            "metadata": {"vendor": "IFFCO Kisan Kendra"}
        }
        res_bill = await client.post("/api/v1/allied/ocr/analyze", json=receipt_payload, headers=headers)
        assert res_bill.status_code == 200
        bill_id = res_bill.json()["document_id"]

        conf_bill = await client.post(
            f"/api/v1/allied/ocr/{bill_id}/confirm",
            json={"verified_data": res_bill.json()["extracted_data"]},
            headers=headers
        )
        assert conf_bill.status_code == 200
        assert "Farm Expense Ledger" in conf_bill.json()["message"]

@pytest.mark.asyncio
async def test_farm_inventory_and_automatic_expense():
    """Phase 5 D9: Inventory stock items, reorder thresholds, and automatic ledger expense on stock-in."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Fetch current inventory
        inv_res = await client.get("/api/v1/allied/inventory/items", headers=headers)
        assert inv_res.status_code == 200
        assert isinstance(inv_res.json(), list)

        # 2. Stock In adjustment (adds stock & writes expense transaction)
        adjustment_payload = {
            "item_name": "NPK 19:19:19 Premium",
            "category": "FERTILIZER",
            "quantity": 5.0,
            "unit": "Bags (25kg)",
            "adjustment_type": "STOCK_IN",
            "unit_cost_inr": 1200.0,
            "supplier_vendor": "Wardha Krishi Seva Kendra"
        }
        adjust_res = await client.post("/api/v1/allied/inventory/stock-adjustment", json=adjustment_payload, headers=headers)
        assert adjust_res.status_code == 200
        adj_data = adjust_res.json()
        assert adj_data["new_stock_quantity"] >= 5.0

        # 3. Verify automatic expense in cash transactions
        tx_res = await client.get("/api/v1/allied/finance/transactions", headers=headers)
        assert tx_res.status_code == 200
        tx_list = tx_res.json()
        assert any("NPK 19:19:19" in tx.get("description", "") and tx.get("transaction_type") == "EXPENSE" for tx in tx_list)

@pytest.mark.asyncio
async def test_agri_finance_calculators_and_schemes():
    """Phase 5 C4: Agriculture Finance Assistant, Crop Loan EMI, 3% Prompt Subvention, Scale of Finance & Schemes."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Loan EMI calculator with prompt subvention
        loan_payload = {
            "principal_inr": 300000.0,
            "tenure_months": 12,
            "annual_interest_rate_pct": 7.0,
            "prompt_repayment_subvention": True
        }
        loan_res = await client.post("/api/v1/allied/finance/loan-calculator", json=loan_payload, headers=headers)
        assert loan_res.status_code == 200
        l_data = loan_res.json()
        assert l_data["effective_annual_rate_pct"] == 4.0
        assert l_data["subvention_savings_inr"] > 0
        assert l_data["monthly_emi_inr"] > 0

        # 2. Working Capital Scale of Finance calculator
        wc_payload = {
            "crop": "Cotton",
            "land_area_acres": 4.0
        }
        wc_res = await client.post("/api/v1/allied/finance/working-capital", json=wc_payload, headers=headers)
        assert wc_res.status_code == 200
        wc_data = wc_res.json()
        assert wc_data["recommended_kcc_limit_inr"] > 150000
        assert "dltc_district_norms" in wc_data

        # 3. Schemes directory
        schemes_res = await client.get("/api/v1/allied/finance/schemes", headers=headers)
        assert schemes_res.status_code == 200
        assert len(schemes_res.json()) >= 4

@pytest.mark.asyncio
async def test_supply_chain_consignments_and_qr_traceability():
    """Phase 5 C2 & C3: Supply Chain tracking, transit milestones, quantity reconciliation and QR traceability."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Create Consignment
        code = f"TRK-TEST-{uuid.uuid4().hex[:5].upper()}"
        consignment_payload = {
            "consignment_code": code,
            "commodity": "Alphonso Mango",
            "origin_location": "Ratnagiri Orchard Yard",
            "destination_location": "Vashi APMC Cold Storage",
            "initial_quantity_qtl": 25.0,
            "target_temperature_c": 13.0
        }
        c_res = await client.post("/api/v1/marketplace/supply-chain/consignments", json=consignment_payload, headers=headers)
        assert c_res.status_code in [200, 201]

        # 2. Log Transit Milestone
        m_payload = {
            "consignment_id": code,
            "milestone_name": "Khopoli Expressway Checkpost",
            "temperature_c": 13.4,
            "humidity_pct": 86.0
        }
        m_res = await client.post("/api/v1/marketplace/supply-chain/milestones", json=m_payload, headers=headers)
        assert m_res.status_code == 200

        # 3. Reconcile Quantity at destination (with shrinkage)
        r_payload = {
            "consignment_id": code,
            "received_quantity_qtl": 24.5,
            "loss_reason": "Natural moisture dehydration during 14h reefer transit"
        }
        r_res = await client.post("/api/v1/marketplace/supply-chain/reconcile-quantity", json=r_payload, headers=headers)
        assert r_res.status_code == 200
        r_data = r_res.json()
        assert r_data["shrinkage_loss_pct"] == 2.0
        assert r_data["status"] == "DELIVERED"

        # 4. Generate QR code batch
        qr_payload = {
            "batch_name": "Premium Ratnagiri Mango Export Lot",
            "commodity": "Mango (Alphonso)",
            "variety": "GI Certified Ratnagiri",
            "harvest_date": "2026-05-15",
            "organic_certified": True
        }
        qr_res = await client.post("/api/v1/marketplace/qr-batches", json=qr_payload, headers=headers)
        assert qr_res.status_code in [200, 201]
        qr_data = qr_res.json()
        assert "data:image/png;base64," in qr_data["qr_code_base64"]
        batch_id = qr_data["batch_id"]

        # 5. Public-Safe Trace Lookup (no PII exposure)
        trace_res = await client.get(f"/api/v1/marketplace/trace/{batch_id}")
        assert trace_res.status_code == 200
        trace_data = trace_res.json()
        assert trace_data["batch_id"] == batch_id
        assert "farmer_name_masked" in trace_data
        # Ensure farmer private contact / aadhaar is NOT exposed
        assert "phone" not in trace_data
        assert "aadhaar" not in trace_data

@pytest.mark.asyncio
async def test_notifications_and_reminders():
    """Phase 5 C6: Scheduled task reminders, unread notification counts, and quiet hours preferences."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Schedule a custom reminder
        rem_payload = {
            "title": "Irrigation Cycle Reminder",
            "message": "Start drip fertigation for Cotton plot 2 before 09:00 AM.",
            "category": "TASK",
            "due_date": "2026-11-26T08:30:00"
        }
        add_res = await client.post("/api/v1/assistant/notifications/reminders", json=rem_payload, headers=headers)
        assert add_res.status_code in [200, 201]
        notif_id = add_res.json()["notification_id"]

        # 2. Get unread notifications
        list_res = await client.get("/api/v1/assistant/notifications", headers=headers)
        assert list_res.status_code == 200
        notif_data = list_res.json()
        assert notif_data["unread_count"] >= 1
        assert any(n["_id"] == notif_id for n in notif_data["notifications"])

        # 3. Mark single notification as read
        read_res = await client.put(f"/api/v1/assistant/notifications/{notif_id}/read", headers=headers)
        assert read_res.status_code == 200

        # 4. Mark all as read
        all_read_res = await client.put("/api/v1/assistant/notifications/read-all", headers=headers)
        assert all_read_res.status_code == 200

        # 5. Update notification preferences
        pref_res = await client.put(
            "/api/v1/assistant/notifications/preferences",
            json={"push_notifications": True, "sms_alerts": False, "email_reports": True, "quiet_hours_start": "21:00", "quiet_hours_end": "06:00"},
            headers=headers
        )
        assert pref_res.status_code == 200

@pytest.mark.asyncio
async def test_farmer_profile_export_and_settings():
    """Phase 5 C7: Profile settings, unit preferences, and comprehensive personal data export."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Update Profile & Measurement units
        update_payload = {
            "name": "Abhishek Kumar Verified",
            "village": "Sevagram",
            "district": "Wardha",
            "state": "Maharashtra",
            "primary_crops": ["Cotton", "Soybean", "Paddy (Rice)"],
            "measurement_units": {
                "land_unit": "Acre",
                "weight_unit": "Quintal (qtl)",
                "temperature_unit": "Celsius (°C)",
                "currency_symbol": "₹"
            }
        }
        put_res = await client.put("/api/v1/auth/me", json=update_payload, headers=headers)
        assert put_res.status_code == 200
        user_info = put_res.json()
        assert user_info["name"] == "Abhishek Kumar Verified"
        assert user_info["measurement_units"]["land_unit"] == "Acre"

        # 2. Export full personal data archive
        export_res = await client.get("/api/v1/auth/me/export", headers=headers)
        assert export_res.status_code == 200
        exp_data = export_res.json()
        assert "user_profile" in exp_data
        assert "farm_transactions" in exp_data
        assert "ocr_documents" in exp_data
        assert "export_timestamp" in exp_data

@pytest.mark.asyncio
async def test_reports_and_analytics_exports():
    """Phase 5 C5: Reports & Analytics, Farm Performance KPIs, dynamic CSV exports, and printable summaries."""
    async with authenticated_farmer_session() as (client, headers):
        # 1. Performance aggregation
        perf_res = await client.get("/api/v1/reports/farm-performance", headers=headers)
        assert perf_res.status_code == 200
        perf = perf_res.json()
        assert "financial_kpis" in perf
        assert "inventory_valuation" in perf
        assert "harvest_summary" in perf

        # 2. Dynamic CSV exports
        csv_tx = await client.get("/api/v1/reports/export/csv?dataset_type=FINANCE_LEDGER", headers=headers)
        assert csv_tx.status_code == 200
        assert "text/csv" in csv_tx.headers["content-type"]
        assert "Date,Type,Category,Description" in csv_tx.text

        csv_inv = await client.get("/api/v1/reports/export/csv?dataset_type=INVENTORY_STOCK", headers=headers)
        assert csv_inv.status_code == 200
        assert "Item Name,Category,Quantity" in csv_inv.text

        # 3. Printable Summary
        sum_res = await client.get("/api/v1/reports/export/summary", headers=headers)
        assert sum_res.status_code == 200
        summary = sum_res.json()
        assert summary["report_title"] == "KishanMitra Farm Operational & Financial Executive Summary"
        assert "highlights" in summary

@pytest.mark.asyncio
async def test_persistent_farm_planner():
    """Phase 5 D10: Persistent AI Farm Planner with task tracking in MongoDB."""
    async with authenticated_farmer_session() as (client, headers):
        plan_req = {
            "crop": "Cotton",
            "field_area_acres": 3.5,
            "soil_type": "Black Cotton Soil",
            "target_season": "Kharif 2026"
        }
        res = await client.post("/api/v1/intelligence/farm-planner", json=plan_req, headers=headers)
        assert res.status_code == 200
        plan = res.json()
        assert "plan_id" in plan
        assert len(plan["tasks"]) > 0
        task_id = plan["tasks"][0]["task_id"]

        # Fetch plans
        get_res = await client.get("/api/v1/intelligence/farm-planner/plans", headers=headers)
        assert get_res.status_code == 200
        assert len(get_res.json()) >= 1

        # Update task status
        update_res = await client.put(f"/api/v1/intelligence/farm-planner/tasks/{task_id}?new_status=COMPLETED", headers=headers)
        assert update_res.status_code == 200
        assert update_res.json()["new_status"] == "COMPLETED"
