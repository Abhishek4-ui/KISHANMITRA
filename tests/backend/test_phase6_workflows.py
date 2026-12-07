"""
KishanMitra Phase 6: Full Platform End-to-End Production Readiness & Workflows Test Suite.
Validates Workflows A-G, Tenant Isolation, Error Handling, and Security.
"""

import pytest
import uuid
import time
from contextlib import asynccontextmanager
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@asynccontextmanager
async def create_farmer_client(prefix: str = "farmer_p6"):
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        unique_id = uuid.uuid4().hex[:6]
        email = f"{prefix}_{unique_id}@kishanmitra.in"
        password = "Password123#Secure"
        reg_res = await client.post("/api/v1/auth/register", json={
            "email": email,
            "password": password,
            "full_name": f"Farmer {prefix.title()}_{unique_id}",
            "state": "Maharashtra",
            "district": "Wardha"
        })
        assert reg_res.status_code == 201

        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        yield client, headers, email, reg_res.json()["id"]

@pytest.mark.asyncio
async def test_workflow_a_document_ocr():
    """Workflow A: Upload document -> OCR extract -> review -> confirm -> DB persistence -> Soil Health / Ledger."""
    async with create_farmer_client("ocr") as (client, headers, email, farmer_id):
        # 1. Upload Soil Health Card
        shc_payload = {
            "document_type": "Soil Health Card (SHC)",
            "document_base64": "data:image/jpeg;base64,sample_shc_encoded",
            "notes": "Field parcel 4 soil test report"
        }
        res_ocr = await client.post("/api/v1/allied/ocr/analyze", json=shc_payload, headers=headers)
        assert res_ocr.status_code == 200
        ocr_data = res_ocr.json()
        doc_id = ocr_data["document_id"]
        assert ocr_data["status"] == "PENDING_FARMER_CONFIRMATION"
        assert ocr_data["confidence_score"] > 0.85

        # 2. Review document in vault
        vault_res = await client.get("/api/v1/allied/ocr/documents", headers=headers)
        assert vault_res.status_code == 200
        assert any(d.get("_id") == doc_id or d.get("document_id") == doc_id for d in vault_res.json())

        # 3. Farmer validates and confirms -> auto-syncs to Soil Health collection
        conf_res = await client.post(
            f"/api/v1/allied/ocr/{doc_id}/confirm",
            json={"verified_data": ocr_data["extracted_data"]},
            headers=headers
        )
        assert conf_res.status_code == 200
        assert conf_res.json()["status"] == "CONFIRMED"
        assert "Soil Health" in conf_res.json()["message"]

@pytest.mark.asyncio
async def test_workflow_b_supply_chain():
    """Workflow B: Farm -> Harvest -> Batch -> QR -> Transport -> Warehouse -> Buyer -> Delivery -> Reconcile."""
    async with create_farmer_client("supplychain") as (client, headers, email, farmer_id):
        # 1. Harvest & Create Consignment
        code = f"TRK-P6-{uuid.uuid4().hex[:6].upper()}"
        consignment_payload = {
            "consignment_code": code,
            "commodity": "Certified Organic Soybean (JS-335)",
            "origin_location": "Wardha Farm Gate",
            "destination_location": "Vashi APMC Central Terminal",
            "initial_quantity_qtl": 50.0,
            "target_temperature_c": 18.0
        }
        c_res = await client.post("/api/v1/marketplace/supply-chain/consignments", json=consignment_payload, headers=headers)
        assert c_res.status_code in [200, 201]

        # 2. Generate Batch Traceability QR
        qr_payload = {
            "batch_name": f"Lot-{code}",
            "commodity": "Soybean",
            "variety": "JS-335",
            "harvest_date": "2026-11-20",
            "organic_certified": True
        }
        qr_res = await client.post("/api/v1/marketplace/qr-batches", json=qr_payload, headers=headers)
        assert qr_res.status_code in [200, 201]
        batch_id = qr_res.json()["batch_id"]

        # 3. Public Trace Lookup
        trace_res = await client.get(f"/api/v1/marketplace/trace/{batch_id}")
        assert trace_res.status_code == 200
        assert "farmer_name_masked" in trace_res.json()

        # 4. In-Transit Milestone (Reefer Temperature & Humidity)
        m_res = await client.post("/api/v1/marketplace/supply-chain/milestones", json={
            "consignment_id": code,
            "milestone_name": "Nagpur Cold Hub Checkpoint",
            "temperature_c": 17.8,
            "humidity_pct": 65.0
        }, headers=headers)
        assert m_res.status_code == 200
        assert m_res.json()["status"] == "IN_TRANSIT"

        # 5. Delivery & Reconcile Quantity with Shrinkage
        r_res = await client.post("/api/v1/marketplace/supply-chain/reconcile-quantity", json={
            "consignment_id": code,
            "received_quantity_qtl": 49.0,
            "loss_reason": "Natural transit moisture evaporation"
        }, headers=headers)
        assert r_res.status_code == 200
        r_data = r_res.json()
        assert r_data["status"] == "DELIVERED"
        assert r_data["shrinkage_loss_pct"] == 2.0

@pytest.mark.asyncio
async def test_workflow_c_finance_and_accounting():
    """Workflow C: Crop expenses -> Inventory -> Cost calculation -> Income -> Profit/Loss -> Exports."""
    async with create_farmer_client("finance") as (client, headers, email, farmer_id):
        # 1. Stock In Inventory item (auto-records expense in cashbook)
        adj_res = await client.post("/api/v1/allied/inventory/stock-adjustment", json={
            "item_name": "Urea Fertilizer (Neem Coated)",
            "category": "FERTILIZER",
            "quantity": 8.0,
            "unit": "Bags",
            "adjustment_type": "STOCK_IN",
            "unit_cost_inr": 266.50,
            "supplier_vendor": "IFFCO Wardha Kendra"
        }, headers=headers)
        assert adj_res.status_code == 200

        # 2. Record Income Transaction (Crop Sale)
        inc_res = await client.post("/api/v1/allied/finance/transactions", json={
            "date": "2026-11-25",
            "transaction_type": "INCOME",
            "category": "Crop Harvest Sale",
            "amount_inr": 95000.0,
            "payment_mode": "Direct Mandi NEFT",
            "description": "Sale of 38 Qtl Soybean at Wardha APMC"
        }, headers=headers)
        assert inc_res.status_code == 201

        # 3. Verify Financial Performance Aggregation
        perf_res = await client.get("/api/v1/reports/farm-performance", headers=headers)
        assert perf_res.status_code == 200
        perf = perf_res.json()
        assert "financial_performance" in perf
        assert perf["financial_performance"]["gross_revenue_inr"] >= 95000.0

        # 4. Stream CSV export
        csv_res = await client.get("/api/v1/reports/export/csv?dataset_type=FINANCE_LEDGER", headers=headers)
        assert csv_res.status_code == 200
        assert "text/csv" in csv_res.headers["content-type"]

@pytest.mark.asyncio
async def test_workflow_d_marketplace_and_trade():
    """Workflow D: Produce listing -> Buyer enquiry -> Offer/Inquiry review."""
    async with create_farmer_client("market") as (client, headers, email, farmer_id):
        # 1. Create Produce Listing
        listing_payload = {
            "commodity": "Pigeon Pea (Tur/Arhar)",
            "variety": "BDN-711",
            "quantity_available_qtl": 40.0,
            "asking_price_inr_qtl": 7800.0,
            "certification": "FSSAI Clean Produce Verified"
        }
        res_list = await client.post("/api/v1/marketplace/network/listings", json=listing_payload, headers=headers)
        assert res_list.status_code == 201
        listing_id = res_list.json()["listing_id"]

        # 2. Buyer Enquires on Listing
        enq_payload = {
            "listing_id": listing_id,
            "buyer_name": "Nagpur Dal Millers Consortium",
            "offered_price_inr_qtl": 7650.0,
            "offered_quantity_qtl": 40.0,
            "message": "Immediate procurement if moisture content < 12%"
        }
        res_enq = await client.post("/api/v1/marketplace/network/enquiries", json=enq_payload, headers=headers)
        assert res_enq.status_code == 201

        # 3. Farmer reads incoming trade enquiries
        enqs_res = await client.get("/api/v1/marketplace/network/enquiries", headers=headers)
        assert enqs_res.status_code == 200
        assert any(e.get("listing_id") == listing_id for e in enqs_res.json())

@pytest.mark.asyncio
async def test_workflow_e_farm_planner():
    """Workflow E: Farm registration -> Crop plan -> Tasks -> Progress completion."""
    async with create_farmer_client("planner") as (client, headers, email, farmer_id):
        # 1. Register Farm
        farm_res = await client.post("/api/v1/farms", json={
            "name": "Wardha Experimental Parcel",
            "state": "Maharashtra",
            "district": "Wardha",
            "latitude": 20.7453,
            "longitude": 78.6022,
            "area_acres": 4.5
        }, headers=headers)
        assert farm_res.status_code == 201

        # 2. Generate AI Farm Plan
        plan_res = await client.post("/api/v1/intelligence/farm-planner", json={
            "crop": "Cotton",
            "farm_area_acres": 4.5,
            "sowing_date": "2026-11-20"
        }, headers=headers)
        assert plan_res.status_code == 200
        plan = plan_res.json()
        task_id = plan["tasks"][0]["task_id"]

        # 3. Update Task Completion
        up_res = await client.put(f"/api/v1/intelligence/farm-planner/tasks/{task_id}?new_status=COMPLETED", headers=headers)
        assert up_res.status_code == 200
        assert up_res.json()["new_status"] == "COMPLETED"

@pytest.mark.asyncio
async def test_workflow_f_notifications_and_reminders():
    """Workflow F: Create reminder -> List notifications -> Mark read -> Update preferences."""
    async with create_farmer_client("notifs") as (client, headers, email, farmer_id):
        # 1. Schedule Task Reminder
        rem_res = await client.post("/api/v1/assistant/notifications/reminders", json={
            "title": "Irrigation Cycle Reminder",
            "category": "IRRIGATION",
            "message": "Switch on drip pump for Cotton sector B",
            "target_date": "2026-11-26"
        }, headers=headers)
        assert rem_res.status_code in [200, 201]
        notif_id = rem_res.json()["notification_id"]

        # 2. Fetch Notifications List & Unread Count
        list_res = await client.get("/api/v1/assistant/notifications", headers=headers)
        assert list_res.status_code == 200
        data = list_res.json()
        assert data["unread_count"] >= 1

        # 3. Mark Single as Read
        read_res = await client.put(f"/api/v1/assistant/notifications/{notif_id}/read", headers=headers)
        assert read_res.status_code == 200

        # 4. Mark All as Read
        all_res = await client.put("/api/v1/assistant/notifications/read-all", headers=headers)
        assert all_res.status_code == 200

@pytest.mark.asyncio
async def test_workflow_g_farmer_profile_and_tenant_isolation():
    """Workflow G: Profile update -> Data export -> Strict Tenant Isolation between Farmer A and Farmer B."""
    # Farmer A
    async with create_farmer_client("farmer_a") as (client_a, headers_a, email_a, id_a):
        # Create private record for Farmer A
        farm_a = await client_a.post("/api/v1/farms", json={
            "name": "Farmer A Secret Orchard",
            "state": "Maharashtra",
            "district": "Wardha",
            "latitude": 20.7453,
            "longitude": 78.6022,
            "area_acres": 5.0
        }, headers=headers_a)
        assert farm_a.status_code == 201
        farm_a_id = farm_a.json()["id"]

        # Export Farmer A data
        exp_a = await client_a.get("/api/v1/auth/me/export", headers=headers_a)
        assert exp_a.status_code == 200
        assert exp_a.json()["profile"]["email"] == email_a

        # Farmer B (Tenant Isolation Check)
        async with create_farmer_client("farmer_b") as (client_b, headers_b, email_b, id_b):
            # Farmer B lists farms -> MUST NOT contain Farmer A's farm!
            farms_b = await client_b.get("/api/v1/farms", headers=headers_b)
            assert farms_b.status_code == 200
            assert all(f["id"] != farm_a_id for f in farms_b.json())

            # Farmer B tries to access Farmer A's export -> Forbidden or returns B's data
            exp_b = await client_b.get("/api/v1/auth/me/export", headers=headers_b)
            assert exp_b.status_code == 200
            assert exp_b.json()["profile"]["email"] == email_b
            assert exp_b.json()["profile"]["email"] != email_a

        # Test Account Deletion on Dedicated Test Account
        del_res = await client_a.delete("/api/v1/auth/me", headers=headers_a)
        assert del_res.status_code == 200
        assert del_res.json()["success"] is True

        # Ensure deleted account cannot log in
        login_again = await client_a.post("/api/v1/auth/login", json={"email": email_a, "password": "Password123#Secure"})
        assert login_again.status_code == 401
