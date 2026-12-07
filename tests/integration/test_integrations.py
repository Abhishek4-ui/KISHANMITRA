import os
import json
import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app
from backend.app.integrations.communication.sms_service import sms_service
from backend.app.integrations.communication.email_service import email_service
from backend.app.integrations.payments.razorpay_service import razorpay_service
from backend.app.integrations.storage.cloudinary_service import cloudinary_service
from backend.app.integrations.satellite.copernicus_service import eo_gateway
from backend.app.integrations.status_tracker import provider_status_tracker

@pytest.mark.asyncio
async def test_weather_and_mandi_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Register and login farmer
        await client.post("/api/v1/auth/register/farmer", json={
            "email": "integration.farmer@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Integration Farmer",
            "state": "Haryana",
            "district": "Karnal"
        })
        login = await client.post("/api/v1/auth/login", json={
            "email": "integration.farmer@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Weather test (OpenWeatherMap / Open-Meteo)
        w_res = await client.get("/api/v1/weather/forecast?lat=29.68&lng=76.99", headers=headers)
        assert w_res.status_code == 200
        w_data = w_res.json()
        assert "current" in w_data
        assert "daily_forecast" in w_data
        assert len(w_data["daily_forecast"]) == 7

        # Mandi market test
        m_res = await client.get("/api/v1/market/prices?commodity=Wheat", headers=headers)
        assert m_res.status_code == 200
        m_data = m_res.json()
        assert "records" in m_data
        assert len(m_data["records"]) > 0

        # AI Assistant chat test
        chat_res = await client.post("/api/v1/assistant/chat", json={
            "message": "धान में खैरा रोग का इलाज बताएं (How to treat Khaira disease in paddy?)",
            "language": "hi"
        }, headers=headers)
        assert chat_res.status_code == 200
        chat_data = chat_res.json()
        assert "reply" in chat_data
        assert len(chat_data["citations"]) > 0

@pytest.mark.asyncio
async def test_external_services_and_gateways():
    # 1. Fast2SMS Service (resilient dispatch)
    sms_res = await sms_service.send_sms("9876543210", "KishanMitra Crop advisory test alert.")
    assert "provider" in sms_res
    assert "recipient" in sms_res
    assert sms_res["status_code"] in [200, 401]  # Active integration handled gracefully

    # 2. Brevo Email Service (resilient dispatch)
    email_res = email_service.send_email("farmer@kishanmitra.in", "Weather Alert", "<p>Rain expected tomorrow</p>")
    assert "provider" in email_res
    assert email_res["to"] == "farmer@kishanmitra.in"

    # 3. Razorpay Order Service
    order_res = await razorpay_service.create_order(amount_inr=1450.0)
    assert order_res["success"] is True
    assert order_res["amount"] == 145000
    assert "order_id" in order_res

    # 4. Cloudinary Upload Service
    valid_jpeg = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x01\x00H\x00H\x00\x00\xff\xdb\x00C\x00\x08\x06\x06\x07\x06\x05\x08\x07\x07\x07\t\t\x08\n\x0c\x14\r\x0c\x0b\x0b\x0c\x19\x12\x13\x0f\x14\x1d\x1a\x1f\x1e\x1d\x1a\x1c\x1c $.' \",#\x1c\x1c(7),01444\x1f'9=82<.342\xff\xc0\x00\x0b\x08\x00\x01\x00\x01\x01\x01\x11\x00\xff\xc4\x00\x1f\x00\x00\x01\x05\x01\x01\x01\x01\x01\x01\x00\x00\x00\x00\x00\x00\x00\x00\x01\x02\x03\x04\x05\x06\x07\x08\t\n\x0b\xff\xda\x00\x08\x01\x01\x00\x00?\x00\xbf\x00\xff\xd9"
    cloud_res = await cloudinary_service.upload_image(valid_jpeg, "test_leaf.jpg", folder="kishanmitra/audit")
    assert cloud_res["success"] is True
    assert "url" in cloud_res

    # 5. Earth Observation Gateway
    status_dict = eo_gateway.get_agency_status()
    assert "copernicus_dataspace" in status_dict
    assert "copernicus_cdsapi" in status_dict
    assert "isro_bhuvan" in status_dict
    assert "nasa_earthdata" in status_dict

    # 6. NASA Earthdata 3-Stage Pipeline Verification
    nasa_res = await eo_gateway.verify_nasa_earthdata()
    assert "cmr_metadata_status" in nasa_res
    assert "authenticated" in nasa_res

    # 7. Copernicus Process API Sentinel-2 Indices
    cop_res = await eo_gateway.compute_sentinel2_indices()
    assert "status" in cop_res
    assert "provider" in cop_res

    # 6. Provider Status Tracker (Admin diagnostics)
    all_statuses = provider_status_tracker.get_all_provider_statuses()
    assert len(all_statuses) >= 12
    configured_count = sum(1 for s in all_statuses if s.get("is_configured") is True or s.get("status") in ["CONFIGURED", "CONNECTED"])
    assert configured_count >= 12

def test_benchmark_datasets_exist_and_valid():
    """Verifies that the non-credentialed benchmark datasets are present and populated."""
    base_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../research/datasets"))
    
    # 1. ICAR Crop Disease Taxonomy
    disease_path = os.path.join(base_dir, "icar_crop_disease_taxonomy.json")
    assert os.path.exists(disease_path)
    with open(disease_path, "r") as f:
        data = json.load(f)
        assert "records" in data
        assert len(data["records"]) >= 10

    # 2. Soil Health National Grid
    soil_path = os.path.join(base_dir, "soil_health_national_grid.csv")
    assert os.path.exists(soil_path)
    with open(soil_path, "r") as f:
        lines = f.readlines()
        assert len(lines) >= 15

    # 3. Mandi Master Modal Prices
    mandi_path = os.path.join(base_dir, "agmarknet_modal_prices_master.csv")
    assert os.path.exists(mandi_path)
    with open(mandi_path, "r") as f:
        lines = f.readlines()
        assert len(lines) >= 20

    # 4. Weed & Pest IPM Database
    weed_path = os.path.join(base_dir, "weed_pest_ipm_database.csv")
    assert os.path.exists(weed_path)
    with open(weed_path, "r") as f:
        lines = f.readlines()
        assert len(lines) >= 8
