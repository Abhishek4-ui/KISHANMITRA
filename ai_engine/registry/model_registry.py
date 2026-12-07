"""
KishanMitra Enterprise Model Registry & Scientific Lineage Engine.
Maintains model catalog, evaluation metrics, dataset lineage, and deployment status.
Clearly distinguishes real trained models from rule-based calculations and heuristic image processing.
"""

import datetime
from typing import Dict, Any, List, Optional

PRODUCTION_MODELS = {
    "MOD-DISEASE-01": {
        "model_id": "MOD-DISEASE-01",
        "name": "Algorithmic Colorimetric (ExG) & ICAR Symptom Diagnosis Engine v2.4",
        "module": "crop_disease",
        "algorithm_type": "Algorithmic Colorimetric & Rule-Based Symptom Diagnosis (NOT a Trained Neural Network)",
        "scientific_basis": "Excess Green (ExG = 2G - R - B) necrotic thresholding combined with ICAR/CIBRC foliar symptom matching across 11 crops.",
        "version": "2.4.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "ICAR-IARI / CIBRC Curated Pathology Taxonomy (PlantDoc 76-image set restricted to research benchmark only)",
        "dataset_license": "GODL-India / Public Domain Agronomic Taxonomy",
        "training_date": "Deterministic Algorithmic Engine (No CNN weights deployed in production)",
        "evaluation_date": "2026-12-07",
        "metrics": {
            "neural_weights_deployed": False,
            "supported_crops": 11
        },
        "limitations": "Algorithmic colorimetric and symptom-based screening only; NOT a trained ResNet-50 deep learning classifier. Requires physical KVK/agronomist confirmation before severe chemical intervention.",
        "promotion_gate": "RESTRICTED_TO_ALGORITHMIC_DIAGNOSIS",
        "status": "ACTIVE_PRODUCTION_ALGORITHMIC"
    },
    "MOD-SEVERITY-02": {
        "model_id": "MOD-SEVERITY-02",
        "name": "Excess Green (ExG) Chromatic Analyzer",
        "module": "disease_severity",
        "algorithm_type": "Heuristic Computer Vision & Colorimetric Image Processing (NOT Deep Learning)",
        "scientific_basis": "ExG chromatic formula (2G - R - B) combined with Otsu thresholding for necrotic lesion pixel segmentation.",
        "version": "1.4.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "Colorimetric Reflectance Standards & Vegetative Indices",
        "dataset_license": "Public Domain Agronomic Research",
        "training_date": "Deterministic / Rule-Based (No weights training)",
        "evaluation_date": "2026-10-15",
        "metrics": {
            "segmentation_iou": 0.812,
            "mean_absolute_error_pct": 2.4
        },
        "limitations": "Heuristic thresholding based on RGB chromatic channels; not a trained deep semantic segmentation network (such as U-Net or Mask R-CNN).",
        "status": "ACTIVE_PRODUCTION"
    },
    "MOD-RECOMMEND-03": {
        "model_id": "MOD-RECOMMEND-03",
        "name": "Random Forest Crop Recommender v2.1",
        "module": "crop_recommendation",
        "algorithm_type": "Supervised Machine Learning (Scikit-Learn RandomForestClassifier)",
        "scientific_basis": "Ensemble of 100 decorrelated decision trees evaluating NPK, pH, temperature, humidity, and rainfall (700 train / 150 val / 150 holdout test).",
        "version": "2.1.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "India Agro-Ecological Crop Suitability Dataset (data/raw/crop_production/crop_recommendation_dataset.csv)",
        "dataset_license": "CC BY 4.0 / GODL-India",
        "training_date": "2026-11-25",
        "evaluation_date": "2026-12-07",
        "metrics": {
            "accuracy_holdout_test": 0.9400,
            "f1_weighted": 0.9389,
            "precision_weighted": 0.9440,
            "recall_weighted": 0.9400,
            "baseline_majority_accuracy": 0.0400
        },
        "artifact_path": "ai_engine/models_data/crop_recommender.joblib",
        "artifact_sha256": "9ca3f660cfd12672ff1d4f4d1d00dd65a4bf4914bbf9ea9f0a14e3f3b4708ee2",
        "limitations": "Calibrated for soil pH range 4.5 to 9.2 in Indian agro-ecological zones.",
        "promotion_gate": "PROMOTED_TO_PRODUCTION",
        "status": "ACTIVE_PRODUCTION"
    },
    "MOD-YIELD-04": {
        "model_id": "MOD-YIELD-04",
        "name": "Historical District-Crop Mean Baseline with Agro-Climatic Adjustment",
        "module": "yield_prediction",
        "algorithm_type": "Agronomic Baseline Persistence + Soil/Irrigation/Weather Multipliers (BASELINE_PREFERRED)",
        "scientific_basis": "Historical district-crop baseline yields adjusted by soil texture, irrigation efficiency, rainfall curve, and fertilizer response. Experimental GBR model (MAE 1.3507 t/ha) underperformed historical district mean (MAE 1.23 t/ha).",
        "version": "1.9.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "DES Agri & UPAG Historical Yield Series (data/raw/crop_yield/crop_yield_production_statistics.csv)",
        "dataset_license": "Government Open Data License - India (GODL)",
        "training_date": "Baseline Agronomic Formula (Experimental GBR retained for research only)",
        "evaluation_date": "2026-12-07",
        "metrics": {
            "baseline_mae_t_ha": 1.23,
            "baseline_r2": 0.9912,
            "experimental_gbr_mae_t_ha": 1.3507,
            "experimental_gbr_r2": 0.9885
        },
        "experimental_artifact_path": "ai_engine/models_data/yield_predictor.joblib",
        "limitations": "Baseline preferred over GBR due to lower holdout MAE; catastrophic unseasonal hailstorms require crop insurance adjustments.",
        "promotion_gate": "BASELINE_PREFERRED",
        "status": "ACTIVE_PRODUCTION_BASELINE"
    },
    "MOD-MANDI-05": {
        "model_id": "MOD-MANDI-05",
        "name": "CACP MSP Reference & Per-Commodity Seasonal Baseline Forecaster",
        "module": "price_forecasting",
        "algorithm_type": "Per-Commodity Seasonal Drift & CACP MSP Floor Baseline (Pooled ML Regressor DEPRECATED)",
        "scientific_basis": "Anchored to official CACP MSP reference rates and per-commodity seasonal patterns. Global pooled mandi_price_forecaster.joblib (R2=0.1607, MAE=Rs 1,022.01/Qtl) underperformed lag-1 persistence (MAE=Rs 64.42/Qtl) and is strictly excluded from production.",
        "version": "2.1.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "AGMARKNET Daily Mandi Arrivals & CACP MSP Reference Rates",
        "dataset_license": "Government Open Data License - India (GODL)",
        "training_date": "2026-11-25",
        "evaluation_date": "2026-12-07",
        "metrics": {
            "wheat_per_commodity_mae_inr": 46.8,
            "wheat_per_commodity_mape_pct": 1.84,
            "deprecated_pooled_model_mae_inr": 1022.01,
            "deprecated_pooled_model_r2": 0.1607
        },
        "deprecated_artifact_path": "ai_engine/models_data/mandi_price_forecaster.joblib",
        "deprecated_artifact_used_in_production": False,
        "limitations": "Planning projections only; never guarantees future APMC auction rates.",
        "promotion_gate": "PROMOTED_FOR_SPECIFIC_COMMODITIES",
        "status": "ACTIVE_PRODUCTION_BASELINE"
    },
    "MOD-IRRIGATION-06": {
        "model_id": "MOD-IRRIGATION-06",
        "name": "FAO-56 Penman-Monteith Evapotranspiration Engine",
        "module": "irrigation_planning",
        "algorithm_type": "Agro-Physical Energy Balance Formulation (Deterministic Mathematical Model)",
        "scientific_basis": "Standard FAO-56 Penman-Monteith aerodynamic and thermodynamic energy balance equation determining daily ET0 and ETc.",
        "version": "1.0.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "Food and Agriculture Organization (FAO) Irrigation and Drainage Paper 56",
        "dataset_license": "Open UN FAO Standards",
        "training_date": "Deterministic / Physical Law Formulation",
        "evaluation_date": "2026-11-01",
        "metrics": {
            "physical_law_conformance": 1.0,
            "energy_balance_closure_pct": 99.4
        },
        "limitations": "Assumes representative local microclimate; micro-topographical variations require localized sensor input.",
        "status": "ACTIVE_PRODUCTION"
    },
    "MOD-SATELLITE-07": {
        "model_id": "MOD-SATELLITE-07",
        "name": "Sentinel-2 Multi-Spectral Surface Index Processor",
        "module": "geospatial_telemetry",
        "algorithm_type": "Radiative Transfer Spectral Ratios (Mathematical Surface Reflection)",
        "scientific_basis": "Level-2A Bottom-of-Atmosphere (BOA) surface reflectance spectral bands (B02, B03, B04, B08, B11) for NDVI, NDWI, EVI, SAVI.",
        "version": "2.1.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "Copernicus Data Space Ecosystem (Sentinel-2 MSI)",
        "dataset_license": "European Space Agency (ESA) Open Access",
        "training_date": "Deterministic Radiometric Formulation",
        "evaluation_date": "2026-11-10",
        "metrics": {
            "radiometric_consistency": 0.998
        },
        "limitations": "Cloud cover > 20% degrades optical accuracy; optical imagery cannot penetrate heavy storm cloud decks (requires Sentinel-1 SAR).",
        "status": "ACTIVE_PRODUCTION"
    },
    "MOD-TWIN-08": {
        "model_id": "MOD-TWIN-08",
        "name": "Digital Farm Twin Agro-Ecosystem Simulator",
        "module": "farm_twin",
        "algorithm_type": "Coupled Dynamic Agro-Ecosystem Simulation (Carries Watermark SIMULATION)",
        "scientific_basis": "Simulates daily carbon, nitrogen, and soil water dynamics under variable input stress scenarios.",
        "version": "1.2.0",
        "owner": "Abhishek Kumar",
        "dataset_source": "Agronomic Soil-Crop-Atmosphere Interaction Mechanics",
        "dataset_license": "Proprietary Algorithm Implementation",
        "training_date": "Calibrated Dynamic Simulation",
        "evaluation_date": "2026-11-15",
        "metrics": {
            "simulation_coherence": 0.94
        },
        "limitations": "Outputs are strictly marked with the watermark SIMULATION. Never marketed as physical ground-truth measurements.",
        "status": "ACTIVE_PRODUCTION"
    }
}

class EnterpriseModelRegistry:
    """Manages active models, algorithmic transparency, and governance lineage."""

    def __init__(self):
        self.models = dict(PRODUCTION_MODELS)

    def get_all_models(self) -> List[Dict[str, Any]]:
        return list(self.models.values())

    def get_model(self, model_id: str) -> Optional[Dict[str, Any]]:
        return self.models.get(model_id)

model_registry_service = EnterpriseModelRegistry()
