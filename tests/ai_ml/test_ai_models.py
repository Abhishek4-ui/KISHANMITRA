import pytest
from ai_engine.classification.disease_classifier import crop_disease_engine
from ai_engine.vision.severity_analyzer import leaf_severity_analyzer
from ai_engine.recommendation.crop_recommender import crop_recommendation_engine
from ai_engine.recommendation.fertilizer_advisor import fertilizer_advisor
from ai_engine.forecasting.yield_predictor import yield_predictor
from ai_engine.forecasting.price_forecaster import mandi_price_forecaster
from ai_engine.geospatial.satellite_processor import satellite_processor
from ai_engine.optimization.irrigation_fao56 import fao56_irrigation_engine
from ai_engine.optimization.digital_twin import digital_farm_twin

def test_disease_classifier_rice():
    res = crop_disease_engine.analyze_crop_image(crop="rice", symptoms_observed="spindle lesions on leaves")
    assert res["crop"] == "Rice"
    assert "top_prediction" in res
    # Honest calibrated screening confidence for text-only (no image) input: never inflated >0.80
    assert 0.50 <= res["top_prediction"]["confidence"] <= 0.80
    assert "Algorithmic" in res["source_model"]
    assert "ResNet" not in res["source_model"]
    assert len(res["top_prediction"]["treatment_chemical"]) > 0
    assert len(res["top_prediction"]["treatment_organic"]) > 0

def test_disease_classifier_wheat():
    res = crop_disease_engine.analyze_crop_image(crop="wheat", symptoms_observed="yellow pustules in stripes")
    assert res["crop"] == "Wheat"
    assert "Yellow/Stripe Rust" in res["top_prediction"]["disease_name"]

def test_leaf_severity_analyzer():
    res = leaf_severity_analyzer.analyze_severity()
    assert "affected_area_percentage" in res
    assert res["affected_area_percentage"] > 0
    assert res["healthy_area_percentage"] + res["affected_area_percentage"] == 100.0
    assert res["severity_grade"] in ["Mild", "Moderate", "Severe", "Healthy"]

def test_crop_recommendation_engine():
    # Ideal wheat conditions: Moderate NPK, cool temp (18C), low rainfall (75mm)
    recs = crop_recommendation_engine.recommend(
        soil_ph=7.0,
        nitrogen=100.0,
        phosphorus=50.0,
        potassium=40.0,
        temperature=18.0,
        humidity=55.0,
        rainfall=75.0
    )
    assert len(recs) >= 3
    crop_names = [r["crop_name"] for r in recs]
    assert "Wheat" in crop_names

def test_fertilizer_advisor():
    plan = fertilizer_advisor.calculate_plan(
        crop="wheat",
        farm_area_acres=2.5,
        growth_stage="Vegetative",
        soil_n=220.0,
        soil_p=15.0,
        soil_k=140.0
    )
    assert plan["total_urea_bags"] > 0
    assert plan["total_dap_bags"] > 0
    assert len(plan["schedule"]) == 3
    assert plan["estimated_cost_inr"] > 0

def test_yield_predictor():
    yp = yield_predictor.predict(
        crop="wheat",
        farm_area_acres=3.0,
        soil_type="Alluvial",
        irrigation_type="Canal / Flood",
        rainfall_mm=180.0,
        fertilizer_used_kg=350.0,
        season="Rabi"
    )
    assert yp["yield_per_acre_quintals"] > 10.0
    assert yp["prediction_interval_lower"] < yp["yield_per_acre_quintals"] < yp["prediction_interval_upper"]
    assert yp["r2_score"] >= 0.85

def test_mandi_price_forecaster():
    fc = mandi_price_forecaster.forecast_prices("Wheat", market="Karnal", horizon_days=15)
    assert len(fc["forecasts"]) == 15
    for pt in fc["forecasts"]:
        assert pt["confidence_interval_low"] <= pt["predicted_modal_price"] <= pt["confidence_interval_high"]

def test_satellite_processor_indices():
    # NIR: 0.45, Red: 0.08, Blue: 0.04, SWIR: 0.15
    indices = satellite_processor.calculate_spectral_indices(0.04, 0.08, 0.45, 0.15)
    # NDVI = (0.45 - 0.08) / (0.45 + 0.08) = 0.37 / 0.53 ~ 0.698
    assert 0.65 < indices["ndvi"] < 0.75
    assert -1.0 <= indices["ndwi"] <= 1.0

def test_fao56_irrigation_engine():
    et0 = fao56_irrigation_engine.calculate_et0(temp_c=28.0, humidity_percent=60.0, wind_speed_kmh=12.0)
    assert 2.0 < et0 < 8.0
    plan = fao56_irrigation_engine.calculate_water_requirement(
        crop="wheat",
        growth_stage="Vegetative (Mid)",
        temp_c=25.0,
        humidity_percent=55.0,
        wind_speed_kmh=10.0,
        rainfall_mm=0.0
    )
    assert plan["etc_mm_day"] > 0
    assert plan["recommended_water_liters_per_acre"] > 0

def test_digital_farm_twin_watermark():
    sim = digital_farm_twin.run_simulation(
        farm_id="FARM-TEST-01",
        target_crop="Paddy",
        simulated_sowing_date="2026-06-25",
        farm_area_acres=2.0
    )
    assert sim["is_simulation"] is True
    assert "SIMULATION" in sim["watermark"]

def test_rag_wheat_urea_retrieval():
    from ai_engine.rag.knowledge_retriever import rag_knowledge_engine
    docs = rag_knowledge_engine.search_knowledge("What is the recommended urea dose for wheat?", language="en", top_k=2)
    assert len(docs) >= 1
    assert docs[0]["id"] == "ICAR-WHEAT-02"
    assert "120" in docs[0]["content"] or "wheat" in docs[0]["content"].lower()
