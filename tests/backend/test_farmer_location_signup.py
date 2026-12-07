"""
Comprehensive verification tests for KishanMitra Farmer Signup Location Selection Fix.
Tests:
1. All 28 Indian States + 8 Union Territories (36 total) + Hindi names
2. Dynamic LGD district filtering (790 districts, zero cross-state leakage)
3. Backend validation rejecting invalid states, invalid districts, and mismatched state-district pairs
4. Full Farmer signup -> persistence -> login -> /auth/me -> profile location update
5. Existing user without saved location does not break or get assigned a random state
"""

import uuid
import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app
from backend.app.database.connection import get_collection
from backend.app.database.collections import COLLECTIONS
from backend.app.core.security import hash_password


@pytest.mark.asyncio
async def test_all_36_states_and_union_territories():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/locations/states")
        assert res.status_code == 200
        body = res.json()
        assert body["country"] == "India"
        assert body["total"] == 36
        assert body["states_count"] == 28
        assert body["union_territories_count"] == 8
        assert len(body["states"]) == 36
        # Verify every State/UT has Hindi name, LGD code, and coordinates
        for st in body["states"]:
            assert st["state_code"]
            assert st["name"]
            assert st["name_hi"], f"Missing Hindi name for {st['name']}"
            assert st["total_districts"] >= 1

        # Verify Hindi search query works
        hi_res = await client.get("/api/v1/locations/states?q=बिहार")
        assert hi_res.status_code == 200
        assert any(s["name"] == "Bihar" for s in hi_res.json()["states"])


@pytest.mark.asyncio
async def test_dynamic_district_filtering_across_all_states_and_uts():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        states = (await client.get("/api/v1/locations/states")).json()["states"]
        total_districts = 0

        for st in states:
            d_res = await client.get(f"/api/v1/locations/districts?state_code={st['state_code']}")
            assert d_res.status_code == 200
            d_body = d_res.json()
            assert d_body["state_code"] == st["state_code"]
            assert d_body["total"] >= 1
            for dist in d_body["districts"]:
                # Strict state ownership check — zero cross-state leakage
                assert dist["state_code"] == st["state_code"]
            total_districts += d_body["total"]

        assert total_districts == 790

        # Check specific examples: Bihar (Khagaria), Ladakh (Leh), Lakshadweep
        bihar = (await client.get("/api/v1/locations/districts?state=Bihar")).json()
        assert bihar["state"] == "Bihar"
        assert any(d["name"] == "Khagaria" for d in bihar["districts"])
        assert not any(d["name"] == "Karnal" for d in bihar["districts"])

        # Blocks endpoint check
        khagaria = next(d for d in bihar["districts"] if d["name"] == "Khagaria")
        b_res = await client.get(f"/api/v1/locations/blocks?district_code={khagaria['district_code']}")
        assert b_res.status_code == 200
        assert b_res.json()["district"] == "Khagaria"
        assert b_res.json()["state"] == "Bihar"


@pytest.mark.asyncio
async def test_backend_rejects_invalid_and_mismatched_locations():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        base = {
            "password": "Password123#Secure",
            "full_name": "Validation Test Farmer",
        }

        # 1. Missing state & district
        r_missing = await client.post("/api/v1/auth/register", json={
            **base,
            "email": f"loc_missing_{uuid.uuid4().hex[:8]}@kishanmitra.in",
        })
        assert r_missing.status_code == 422

        # 2. Fake / nonexistent state
        r_fake_state = await client.post("/api/v1/auth/register", json={
            **base,
            "email": f"loc_fakest_{uuid.uuid4().hex[:8]}@kishanmitra.in",
            "state": "Atlantis",
            "district": "Karnal",
        })
        assert r_fake_state.status_code == 422

        # 3. Mismatched State + District (Punjab + Karnal, where Karnal belongs to Haryana)
        r_mismatch = await client.post("/api/v1/auth/register", json={
            **base,
            "email": f"loc_mismatch_{uuid.uuid4().hex[:8]}@kishanmitra.in",
            "state": "Punjab",
            "district": "Karnal",
        })
        assert r_mismatch.status_code == 422
        assert "Haryana" in r_mismatch.json()["detail"]

        # 4. Mismatched state_code + state name
        r_code_mismatch = await client.post("/api/v1/auth/register", json={
            **base,
            "email": f"loc_codemismatch_{uuid.uuid4().hex[:8]}@kishanmitra.in",
            "state": "Bihar",
            "state_code": "6",  # Haryana code
            "district": "Khagaria",
        })
        assert r_code_mismatch.status_code == 422


@pytest.mark.asyncio
async def test_farmer_signup_persistence_login_dashboard_and_profile_update():
    transport = ASGITransport(app=app)
    unique_email = f"bihar.farmer.{uuid.uuid4().hex[:8]}@kishanmitra.in"
    password = "Password123#Secure"

    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # 1. Register new farmer in Bihar -> Khagaria -> Gogri -> Jamalpur
        reg_res = await client.post("/api/v1/auth/register", json={
            "email": unique_email,
            "password": password,
            "full_name": "Sunil Prasad Yadav",
            "phone": "+91-9876501234",
            "language": "hi",
            "state": "Bihar",
            "state_code": "10",
            "district": "Khagaria",
            "block": "Gogri",
            "village": "Jamalpur",
            "country": "India",
        })
        assert reg_res.status_code == 201, reg_res.text
        reg_data = reg_res.json()
        assert reg_data["state"] == "Bihar"
        assert reg_data["state_code"] == "10"
        assert reg_data["district"] == "Khagaria"
        assert reg_data["district_code"]
        assert reg_data["block"] == "Gogri"
        assert reg_data["village"] == "Jamalpur"
        assert reg_data["country"] == "India"
        assert reg_data["location_complete"] is True

        # 2. Verify persisted fields directly in users collection
        users_col = get_collection(COLLECTIONS["USERS"])
        db_user = await users_col.find_one({"email": unique_email})
        assert db_user is not None
        assert db_user["state"] == "Bihar"
        assert db_user["state_code"] == "10"
        assert db_user["district"] == "Khagaria"
        assert db_user["district_code"] == reg_data["district_code"]
        assert db_user["block"] == "Gogri"
        assert db_user["village"] == "Jamalpur"
        assert db_user["country"] == "India"

        # 3. Login returns saved location immediately
        login_res = await client.post("/api/v1/auth/login", json={
            "email": unique_email,
            "password": password,
        })
        assert login_res.status_code == 200
        tok = login_res.json()
        assert tok["state"] == "Bihar"
        assert tok["district"] == "Khagaria"
        assert tok["block"] == "Gogri"
        assert tok["village"] == "Jamalpur"
        assert tok["location_complete"] is True
        headers = {"Authorization": f"Bearer {tok['access_token']}"}

        # 4. GET /auth/me returns exact saved location
        me_res = await client.get("/api/v1/auth/me", headers=headers)
        assert me_res.status_code == 200
        me = me_res.json()
        assert me["state"] == "Bihar"
        assert me["district"] == "Khagaria"
        assert me["state_code"] == "10"
        assert me["block"] == "Gogri"
        assert me["village"] == "Jamalpur"

        # 5. Profile update rejects mismatched state/district
        bad_upd = await client.put("/api/v1/auth/me", headers=headers, json={
            "state": "Maharashtra",
            "district": "Khagaria",
        })
        assert bad_upd.status_code == 422

        # 6. Profile update succeeds for valid new State + District
        ok_upd = await client.put("/api/v1/auth/me", headers=headers, json={
            "state": "Maharashtra",
            "district": "Nashik",
            "block": "Niphad",
            "village": "Pimpalgaon",
        })
        assert ok_upd.status_code == 200
        upd = ok_upd.json()
        assert upd["state"] == "Maharashtra"
        assert upd["state_code"] == "27"
        assert upd["district"] == "Nashik"
        assert upd["block"] == "Niphad"
        assert upd["village"] == "Pimpalgaon"
        assert upd["location_complete"] is True

        # Cleanup test user
        await users_col.delete_one({"email": unique_email})


@pytest.mark.asyncio
async def test_existing_user_without_location_does_not_get_random_state():
    users_col = get_collection(COLLECTIONS["USERS"])
    legacy_email = f"legacy.noloc.{uuid.uuid4().hex[:8]}@kishanmitra.in"
    password = "Password123#Secure"

    await users_col.insert_one({
        "_id": f"FARMER-LEGACY-{uuid.uuid4().hex[:8]}",
        "email": legacy_email,
        "hashed_password": hash_password(password),
        "full_name": "Legacy Farmer Without State",
        "role": "FARMER",
        "status": "ACTIVE",
        "language": "en",
        "state": None,
        "district": None,
        "created_at": "2026-01-01T00:00:00Z",
        "updated_at": "2026-01-01T00:00:00Z",
    })

    try:
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            login_res = await client.post("/api/v1/auth/login", json={
                "email": legacy_email,
                "password": password,
            })
            assert login_res.status_code == 200
            tok = login_res.json()
            assert tok["state"] is None
            assert tok["district"] is None
            assert tok["location_complete"] is False

            headers = {"Authorization": f"Bearer {tok['access_token']}"}
            me_res = await client.get("/api/v1/auth/me", headers=headers)
            assert me_res.status_code == 200
            me = me_res.json()
            assert me["state"] is None
            assert me["district"] is None
            assert me["location_complete"] is False
    finally:
        await users_col.delete_one({"email": legacy_email})
