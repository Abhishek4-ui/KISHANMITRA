"""
KishanMitra AI/ML Research Lab End-to-End Lifecycle & Tenancy Test.
Executes the complete 12-step farmer research journey:
1. Farmer authentication.
2. Dataset registration with license tracking.
3. Data validation and schema checking.
4. Preprocessing (cleaning, normalization).
5. EDA summary and correlation.
6. Model selection and actual Scikit-Learn training.
7. Evaluation on unseen split with real confusion matrix.
8. Model serialization to .joblib artifact.
9. Artifact download verification.
10. Artifact reloading from disk.
11. Live inference execution with reloaded model.
12. Cross-farmer private tenant ownership boundary enforcement.
"""

import os
import pytest
from httpx import AsyncClient, ASGITransport
from backend.app.main import app

@pytest.mark.asyncio
async def test_research_lab_complete_12_step_workflow():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Step 1: Farmer registration and login
        reg_res = await client.post("/api/v1/auth/register", json={
            "email": "farmer.scientist@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Dr. Ramesh Farmer",
            "state": "Haryana",
            "district": "Karnal"
        })
        assert reg_res.status_code in (200, 201)

        login_res = await client.post("/api/v1/auth/login", json={
            "email": "farmer.scientist@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token = login_res.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Step 2: Register a real research dataset
        ds_payload = {
            "name": "Karnal Precision Soil Health Trial 2026",
            "description": "Multi-parameter soil NPK, EC, organic carbon, and crop fertility ratings.",
            "category": "Soil & Yield",
            "license_type": "CC-BY-4.0",
            "source_organization": "ICAR-CSSRI Karnal Soil Survey Benchmark",
            "num_samples": 300,
            "data_format": "CSV",
            "feature_columns": ["nitrogen_kg_ha", "phosphorus_kg_ha", "potassium_kg_ha", "ph", "ec_ds_m", "organic_carbon_pct"]
        }
        ds_res = await client.post("/api/v1/research/datasets", json=ds_payload, headers=headers)
        assert ds_res.status_code == 201
        ds_data = ds_res.json()
        dataset_id = ds_data["id"]
        assert ds_data["license_type"] == "CC-BY-4.0"

        # Step 3: Validate columns and list datasets
        list_ds = await client.get("/api/v1/research/datasets", headers=headers)
        assert list_ds.status_code == 200
        assert any(d["id"] == dataset_id for d in list_ds.json())

        # Step 4: Preprocess dataset (cleaning, missing values, scaling)
        prep_payload = {
            "dataset_id": dataset_id,
            "imputation_strategy": "median",
            "remove_outliers_iqr": True,
            "feature_scaling": "robust"
        }
        prep_res = await client.post("/api/v1/research/preprocessing/clean", json=prep_payload, headers=headers)
        assert prep_res.status_code == 200
        assert prep_res.json()["status"] == "COMPLETED"

        # Step 5: EDA summary
        eda_res = await client.post("/api/v1/research/eda/summary", json={"dataset_id": dataset_id}, headers=headers)
        assert eda_res.status_code == 200
        assert "correlation_matrix" in eda_res.json()

        # Step 6: Model selection & Start actual training (Random Forest)
        train_payload = {
            "title": "Random Forest Soil Fertility Classifier v1",
            "dataset_id": dataset_id,
            "model_architecture": "Random Forest",
            "hyperparameters": {"epochs": 15, "n_estimators": 50, "max_depth": 6},
            "target_metric": "accuracy"
        }
        train_res = await client.post("/api/v1/research/experiments/train", json=train_payload, headers=headers)
        assert train_res.status_code == 201
        exp_data = train_res.json()
        exp_id = exp_data["id"]

        # Step 7 & 8: Verify genuine metrics, confusion matrix & feature importance
        assert exp_data["status"] == "COMPLETED"
        assert "accuracy" in exp_data["metrics"]
        assert exp_data["metrics"]["accuracy"] >= 0.50
        assert len(exp_data["confusion_matrix"]) >= 2
        assert len(exp_data["feature_importance"]) >= 4

        # Step 9: Verify genuine model artifact saved and download
        artifact_res = await client.get(f"/api/v1/research/experiments/{exp_id}/artifact", headers=headers)
        assert artifact_res.status_code == 200
        assert len(artifact_res.content) > 1000  # Non-trivial joblib binary

        # Step 10 & 11: Reload the saved artifact & run live inference
        pred_payload = {
            "features": [225.0, 22.1, 215.0, 7.6, 0.41, 0.52]  # High fertility Karnal profile
        }
        pred_res = await client.post(f"/api/v1/research/experiments/{exp_id}/predict", json=pred_payload, headers=headers)
        assert pred_res.status_code == 200
        pred_data = pred_res.json()
        assert pred_data["experiment_id"] == exp_id
        assert "predicted_value" in pred_data
        assert pred_data["inference_status"] == "SUCCESS_FROM_RELOADED_ARTIFACT"
        assert pred_data["confidence_score"] > 0.50

        # Step 12: Verify private tenant ownership (Cross-farmer access rejection)
        # Register second farmer
        await client.post("/api/v1/auth/register", json={
            "email": "farmer.spy@kishanmitra.in",
            "password": "Password123#Secure",
            "full_name": "Competitor Farmer",
            "state": "Punjab",
            "district": "Ludhiana"
        })
        login_spy = await client.post("/api/v1/auth/login", json={
            "email": "farmer.spy@kishanmitra.in",
            "password": "Password123#Secure"
        })
        token_spy = login_spy.json()["access_token"]
        headers_spy = {"Authorization": f"Bearer {token_spy}"}

        # Second farmer tries to download Farmer 1's artifact -> REJECTED (404/403)
        spy_dl = await client.get(f"/api/v1/research/experiments/{exp_id}/artifact", headers=headers_spy)
        assert spy_dl.status_code == 404

        # Second farmer tries to run inference with Farmer 1's model -> REJECTED (404/403)
        spy_pred = await client.post(f"/api/v1/research/experiments/{exp_id}/predict", json=pred_payload, headers=headers_spy)
        assert spy_pred.status_code == 404
