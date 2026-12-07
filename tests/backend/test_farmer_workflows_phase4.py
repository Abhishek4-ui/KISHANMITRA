"""
KishanMitra Phase 4 Real Farmer End-to-End Workflow Verification Suite
Validates the 5 core real-world farmer journeys:
Workflow A: Farmer registration -> Farm creation -> Weather fetch -> Crop Recommendation
Workflow B: Crop Symptoms -> Disease Detection -> Severity Assessment -> Safe IPM Advisory
Workflow C: Farm location -> Sentinel-2 Satellite Observation -> Spectral Indices (NDVI, NDWI)
Workflow D: Commodity selection -> Mandi modal prices -> 15-day price forecast -> Best selling advisor
Workflow E: Irrigation soil/crop parameters -> Weather factors -> FAO-56 Penman-Monteith Calculation
"""

import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@pytest.mark.asyncio
async def test_workflow_a_farmer_and_crop_recommendation():
    """Workflow A: Registration -> Farm Creation -> Weather Forecast -> Crop Recommendation."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = "workflow.farmer.a@kishanmitra.in"
        password = "SecurePassword123#"
        
        # 1. Register & Login
        reg_res = await client.post("/api/v1/auth/register", json={
            "email": email,
            "password": password,
            "full_name": "Ramesh Chandra Patel",
            "state": "Gujarat",
            "district": "Anand"
        })
        assert reg_res.status_code in [201, 400]
        
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        assert login_res.status_code == 200
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 2. Register Farm
        farm_res = await client.post("/api/v1/farms", json={
            "name": "Anand Dairy & Groundnut Plot",
            "state": "Gujarat",
            "district": "Anand",
            "latitude": 22.5645,
            "longitude": 72.9289,
            "area_acres": 4.5
        }, headers=headers)
        assert farm_res.status_code == 201
        
        # 3. Weather Fetch
        w_res = await client.get("/api/v1/weather/forecast?lat=22.56&lng=72.92", headers=headers)
        assert w_res.status_code == 200
        assert "daily_forecast" in w_res.json() or "provider" in w_res.json()
        
        # 4. Crop Recommendation
        rec_res = await client.post("/api/v1/intelligence/crop-recommendations", json={
            "nitrogen": 90.0, "phosphorus": 42.0, "potassium": 43.0,
            "temperature_celsius": 26.5, "humidity_percent": 72.0, "soil_ph": 6.8, "rainfall_mm": 145.0
        }, headers=headers)
        assert rec_res.status_code == 200
        assert "recommended_crops" in rec_res.json()

@pytest.mark.asyncio
async def test_workflow_b_disease_and_severity_advisory():
    """Workflow B: Crop Symptoms -> Disease Detection -> Severity Assessment."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = "workflow.farmer.b@kishanmitra.in"
        password = "SecurePassword123#"
        await client.post("/api/v1/auth/register", json={
            "email": email, "password": password, "full_name": "Harpreet Kaur", "state": "Punjab", "district": "Ludhiana"
        })
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 1. Disease detection
        dis_res = await client.post("/api/v1/doctor/disease", json={
            "crop": "Rice",
            "symptoms_observed": "Spindle-shaped lesions with brown borders on leaf blades"
        }, headers=headers)
        assert dis_res.status_code == 200
        assert "top_prediction" in dis_res.json()
        
        # 2. Disease severity analysis
        sev_res = await client.post("/api/v1/doctor/severity", json={
            "crop": "Rice",
            "leaf_damage_description": "Scattered circular spots covering roughly 15% of the upper canopy",
            "affected_area_sqm": 250.0
        }, headers=headers)
        assert sev_res.status_code == 200
        assert "severity_grade" in sev_res.json() or "affected_area_percentage" in sev_res.json()

@pytest.mark.asyncio
async def test_workflow_c_satellite_aoi_and_indices():
    """Workflow C: Farm location -> Sentinel-2 Satellite Observation -> Spectral Indices."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = "workflow.farmer.c@kishanmitra.in"
        password = "SecurePassword123#"
        await client.post("/api/v1/auth/register", json={
            "email": email, "password": password, "full_name": "Suresh Yadav", "state": "Haryana", "district": "Karnal"
        })
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # Query satellite observation for Karnal farm coordinates
        sat_res = await client.get("/api/v1/satellite/observe?lat=29.68&lng=76.99", headers=headers)
        assert sat_res.status_code == 200
        sat_data = sat_res.json()
        assert "ndvi_mean" in sat_data
        assert "ndwi_mean" in sat_data

@pytest.mark.asyncio
async def test_workflow_d_mandi_and_msp_advisory():
    """Workflow D: Mandi prices -> 15-day price forecast -> Best selling advisor."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = "workflow.farmer.d@kishanmitra.in"
        password = "SecurePassword123#"
        await client.post("/api/v1/auth/register", json={
            "email": email, "password": password, "full_name": "Manohar Lal", "state": "Madhya Pradesh", "district": "Indore"
        })
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        # 1. Mandi current prices
        m_res = await client.get("/api/v1/market/prices?commodity=Wheat", headers=headers)
        assert m_res.status_code == 200
        
        # 2. Mandi forecast
        f_res = await client.post("/api/v1/market/forecast", json={
            "commodity": "Wheat", "market": "Indore", "state": "Madhya Pradesh"
        }, headers=headers)
        assert f_res.status_code == 200
        assert len(f_res.json()["forecasts"]) == 15

        # 3. Best selling advisor
        sel_res = await client.get("/api/v1/market/selling-advisor?commodity=Wheat&quantity_quintals=60", headers=headers)
        assert sel_res.status_code == 200

@pytest.mark.asyncio
async def test_workflow_e_fao56_irrigation_engine():
    """Workflow E: Irrigation parameters -> Weather observations -> FAO-56 Penman-Monteith."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        email = "workflow.farmer.e@kishanmitra.in"
        password = "SecurePassword123#"
        await client.post("/api/v1/auth/register", json={
            "email": email, "password": password, "full_name": "Narayanaswamy", "state": "Karnataka", "district": "Mysuru"
        })
        login_res = await client.post("/api/v1/auth/login", json={"email": email, "password": password})
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}
        
        irrig_res = await client.post("/api/v1/intelligence/smart-irrigation", json={
            "crop": "Sugarcane",
            "growth_stage": "Mid Season",
            "soil_type": "Clay Loam",
            "daily_temp_c": 28.5,
            "humidity_percent": 60.0,
            "wind_speed_kmh": 8.5,
            "daily_rainfall_mm": 0.0
        }, headers=headers)
        assert irrig_res.status_code == 200
        data = irrig_res.json()
        assert "recommended_water_liters_per_acre" in data
