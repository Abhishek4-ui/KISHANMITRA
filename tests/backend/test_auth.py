import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@pytest.mark.asyncio
async def test_farmer_registration_and_login():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Register Farmer
        reg_payload = {
            "email": "ramesh.kumar@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Ramesh Kumar",
            "phone": "+91-9876543210",
            "language": "hi",
            "state": "Haryana",
            "district": "Karnal",
            "village": "Taraori",
            "pin_code": "132116",
            "primary_crops": ["Wheat", "Paddy"]
        }
        res = await client.post("/api/v1/auth/register", json=reg_payload)
        assert res.status_code == 201
        data = res.json()
        assert data["email"] == "ramesh.kumar@kishanmitra.in"
        assert data["role"] == "FARMER"
        assert data["status"] == "ACTIVE"

        # Login as Farmer
        login_res = await client.post("/api/v1/auth/login", json={
            "email": "ramesh.kumar@kishanmitra.in",
            "password": "Password123#Secure"
        })
        assert login_res.status_code == 200
        token_data = login_res.json()
        assert "access_token" in token_data
        assert token_data["role"] == "FARMER"

@pytest.mark.asyncio
async def test_single_role_farmer_has_full_research_lab_access():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Register and login farmer
        await client.post("/api/v1/auth/register", json={
            "email": "dr.farmer@kishanmitra.in",
            "password": "FarmerPassword2026#",
            "full_name": "Dr. Ananya Sharma (Farmer-Researcher)",
            "state": "Punjab",
            "district": "Ludhiana"
        })
        login = await client.post("/api/v1/auth/login", json={
            "email": "dr.farmer@kishanmitra.in",
            "password": "FarmerPassword2026#"
        })
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Verify access to My AI/ML Research Lab
        datasets_res = await client.get("/api/v1/research/datasets", headers=headers)
        assert datasets_res.status_code == 200
        assert len(datasets_res.json()) >= 4

        # Run training job directly from farmer account
        train_res = await client.post("/api/v1/research/experiments/train", json={
            "title": "Farmer Private Wheat Rust CNN",
            "dataset_id": "DATASET-BENCHMARK-01",
            "model_architecture": "ResNet50",
            "hyperparameters": {"epochs": 15, "batch_size": 32}
        }, headers=headers)
        assert train_res.status_code == 201
        exp_data = train_res.json()
        assert exp_data["status"] == "COMPLETED"
        assert "metrics" in exp_data
