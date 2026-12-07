import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@pytest.mark.asyncio
async def test_unauthenticated_request_rejected():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/api/v1/farms")
        assert res.status_code == 401

@pytest.mark.asyncio
async def test_farmer_farm_isolation():
    """Validates that a farmer cannot view or modify another farmer's private farm records."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Farmer 1
        await client.post("/api/v1/auth/register", json={
            "email": "farmer1.privacy@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Farmer One",
            "state": "Haryana",
            "district": "Karnal"
        })
        login1 = await client.post("/api/v1/auth/login", json={
            "email": "farmer1.privacy@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token1 = login1.json()["access_token"]
        headers1 = {"Authorization": f"Bearer {token1}"}

        # Farmer 1 creates farm
        f_res = await client.post("/api/v1/farms", json={
            "name": "Green Acres - Lot A",
            "state": "Haryana",
            "district": "Karnal",
            "latitude": 29.6857,
            "longitude": 76.9905,
            "area_acres": 4.5
        }, headers=headers1)
        farm_id = f_res.json()["id"]

        # Farmer 2
        await client.post("/api/v1/auth/register", json={
            "email": "farmer2.privacy@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Farmer Two",
            "state": "Haryana",
            "district": "Karnal"
        })
        login2 = await client.post("/api/v1/auth/login", json={
            "email": "farmer2.privacy@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token2 = login2.json()["access_token"]
        headers2 = {"Authorization": f"Bearer {token2}"}

        # Farmer 2 attempts to access Farmer 1's farm -> Must be rejected with 403 Forbidden!
        cross_res = await client.get(f"/api/v1/farms/{farm_id}", headers=headers2)
        assert cross_res.status_code == 403

@pytest.mark.asyncio
async def test_allied_services_endpoints():
    """Validates that newly integrated allied agriculture endpoints are operational."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        login = await client.post("/api/v1/auth/login", json={
            "email": "farmer1.privacy@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 1. Livestock
        ls_res = await client.get("/api/v1/allied/livestock", headers=headers)
        assert ls_res.status_code == 200
        assert len(ls_res.json()) >= 1

        # 2. Fisheries
        fish_res = await client.get("/api/v1/allied/fisheries/ponds", headers=headers)
        assert fish_res.status_code == 200

        # 3. Greenhouse
        gh_res = await client.get("/api/v1/allied/greenhouse/zones", headers=headers)
        assert gh_res.status_code == 200

        # 4. Finance summary
        fin_res = await client.get("/api/v1/allied/finance/summary", headers=headers)
        assert fin_res.status_code == 200
        assert "net_farm_profit_inr" in fin_res.json()
