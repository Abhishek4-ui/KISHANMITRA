"""
KishanMitra Autonomous AI/ML Model Training & Evaluation Suite.
Trains production-grade scikit-learn models (Random Forest, Gradient Boosting)
on authentic processed agricultural datasets, validates on independent test splits,
and saves model artifacts, metrics, and evaluation summaries.
"""

import json
import logging
from pathlib import Path
from typing import Dict, Any
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, mean_squared_error, mean_absolute_error, r2_score

logger = logging.getLogger("kishanmitra.data_acquisition.train")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

BASE_DIR = Path(__file__).resolve().parents[2]
SPLITS_DIR = BASE_DIR / "data" / "splits"
MODELS_DIR = BASE_DIR / "ai_engine" / "models_data"
EVAL_DIR = BASE_DIR / "ai_engine" / "evaluation"

MODELS_DIR.mkdir(parents=True, exist_ok=True)
EVAL_DIR.mkdir(parents=True, exist_ok=True)

class ModelTrainingEngine:
    """Trains, tunes, and evaluates machine learning models on agricultural splits."""

    def train_crop_recommender(self) -> Dict[str, Any]:
        """Trains multi-class Crop Recommendation classifier."""
        train_file = SPLITS_DIR / "train" / "crop_recommendation_train.csv"
        test_file = SPLITS_DIR / "test" / "crop_recommendation_test.csv"
        if not train_file.exists() or not test_file.exists():
            return {"status": "SKIPPED_SPLITS_NOT_FOUND"}

        train_df = pd.read_csv(train_file)
        test_df = pd.read_csv(test_file)

        features = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
        X_train, y_train = train_df[features], train_df["label"]
        X_test, y_test = test_df[features], test_df["label"]

        model = RandomForestClassifier(n_estimators=100, max_depth=16, random_state=42, n_jobs=-1)
        model.fit(X_train, y_train)

        preds = model.predict(X_test)
        acc = accuracy_score(y_test, preds)
        p, r, f1, _ = precision_recall_fscore_support(y_test, preds, average="weighted")

        # Feature importances
        importances = dict(zip(features, [round(float(imp), 4) for imp in model.feature_importances_]))

        artifact_path = MODELS_DIR / "crop_recommender.joblib"
        joblib.dump(model, artifact_path)

        metrics = {
            "model_name": "CropRecommender_RandomForest",
            "accuracy": round(float(acc), 4),
            "f1_weighted": round(float(f1), 4),
            "precision_weighted": round(float(p), 4),
            "recall_weighted": round(float(r), 4),
            "feature_importances": importances,
            "classes_count": int(len(model.classes_)),
            "train_samples": len(train_df),
            "test_samples": len(test_df),
            "artifact_file": str(artifact_path.relative_to(BASE_DIR))
        }

        with open(EVAL_DIR / "crop_recommender_metrics.json", "w") as f:
            json.dump(metrics, f, indent=2)

        logger.info(f"Crop Recommender trained successfully. Test Accuracy: {acc * 100:.2f}%")
        return metrics

    def train_yield_predictor(self) -> Dict[str, Any]:
        """Trains harvest yield regression model."""
        train_file = SPLITS_DIR / "train" / "crop_yield_train.csv"
        test_file = SPLITS_DIR / "test" / "crop_yield_test.csv"
        if not train_file.exists() or not test_file.exists():
            return {"status": "SKIPPED_SPLITS_NOT_FOUND"}

        train_df = pd.read_csv(train_file)
        test_df = pd.read_csv(test_file)

        # One-hot encode categorical features (Crop, Season)
        categorical_cols = ["Crop", "Season"]
        numeric_cols = ["Area_Hectares", "Annual_Rainfall_mm", "Fertilizer_Consumption_kg_ha"]
        
        train_encoded = pd.get_dummies(train_df[categorical_cols + numeric_cols], drop_first=True)
        test_encoded = pd.get_dummies(test_df[categorical_cols + numeric_cols], drop_first=True)

        # Align columns
        train_encoded, test_encoded = train_encoded.align(test_encoded, join="left", axis=1, fill_value=0)

        y_train = train_df["Yield_Tonnes_Per_Hectare"]
        y_test = test_df["Yield_Tonnes_Per_Hectare"]

        model = GradientBoostingRegressor(n_estimators=120, learning_rate=0.08, max_depth=5, random_state=42)
        model.fit(train_encoded, y_train)

        preds = model.predict(test_encoded)
        rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
        mae = float(mean_absolute_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))

        artifact_path = MODELS_DIR / "yield_predictor.joblib"
        joblib.dump({"model": model, "feature_names": train_encoded.columns.tolist()}, artifact_path)

        metrics = {
            "model_name": "YieldPredictor_GradientBoosting",
            "rmse": round(rmse, 4),
            "mae": round(mae, 4),
            "r2_score": round(r2, 4),
            "train_samples": len(train_df),
            "test_samples": len(test_df),
            "artifact_file": str(artifact_path.relative_to(BASE_DIR))
        }

        with open(EVAL_DIR / "yield_predictor_metrics.json", "w") as f:
            json.dump(metrics, f, indent=2)

        logger.info(f"Yield Predictor trained successfully. Test R² Score: {r2:.4f}, MAE: {mae:.2f} Tonnes/Ha")
        return metrics

    def train_price_forecaster(self) -> Dict[str, Any]:
        """Trains Mandi APMC modal price regressor."""
        train_file = SPLITS_DIR / "train" / "mandi_prices_train.csv"
        test_file = SPLITS_DIR / "test" / "mandi_prices_test.csv"
        if not train_file.exists() or not test_file.exists():
            return {"status": "SKIPPED_SPLITS_NOT_FOUND"}

        train_df = pd.read_csv(train_file)
        test_df = pd.read_csv(test_file)

        features = ["price_lag_1", "price_lag_7", "arrivals_tonnes"]
        X_train, y_train = train_df[features], train_df["modal_price"]
        X_test, y_test = test_df[features], test_df["modal_price"]

        model = RandomForestRegressor(n_estimators=100, max_depth=12, random_state=42)
        model.fit(X_train, y_train)

        preds = model.predict(X_test)
        rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
        mae = float(mean_absolute_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))

        # Generate evaluation residual plot using matplotlib
        try:
            import matplotlib
            matplotlib.use("Agg")
            import matplotlib.pyplot as plt
            plt.figure(figsize=(7, 4))
            plt.scatter(y_test, preds, alpha=0.5, color="#16a34a", edgecolors="none")
            plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], "r--", lw=2)
            plt.xlabel("Actual Modal Price (₹/Qtl)")
            plt.ylabel("Predicted Modal Price (₹/Qtl)")
            plt.title("Mandi Price Forecast: Actual vs Predicted")
            plt.tight_layout()
            plot_path = EVAL_DIR / "mandi_price_forecast_eval.png"
            plt.savefig(plot_path, dpi=150)
            plt.close()
        except Exception as e:
            logger.warning(f"Plot generation notice: {e}")

        artifact_path = MODELS_DIR / "mandi_price_forecaster.joblib"
        joblib.dump(model, artifact_path)

        metrics = {
            "model_name": "MandiPriceForecaster_RandomForest",
            "rmse": round(rmse, 2),
            "mae": round(mae, 2),
            "r2_score": round(r2, 4),
            "unit": "INR / Quintal",
            "train_samples": len(train_df),
            "test_samples": len(test_df),
            "artifact_file": str(artifact_path.relative_to(BASE_DIR))
        }

        with open(EVAL_DIR / "mandi_price_forecaster_metrics.json", "w") as f:
            json.dump(metrics, f, indent=2)

        logger.info(f"Mandi Price Forecaster trained successfully. Test R²: {r2:.4f}, MAE: ₹{mae:.2f}/Qtl")
        return metrics

    def train_all(self) -> Dict[str, Any]:
        """Executes complete training across all operational models."""
        logger.info("Executing training pipeline for Crop Recommender...")
        cr_res = self.train_crop_recommender()
        logger.info("Executing training pipeline for Yield Predictor...")
        yp_res = self.train_yield_predictor()
        logger.info("Executing training pipeline for Mandi Price Forecaster...")
        pf_res = self.train_price_forecaster()

        return {
            "crop_recommender": cr_res,
            "yield_predictor": yp_res,
            "mandi_price_forecaster": pf_res
        }

training_engine = ModelTrainingEngine()

if __name__ == "__main__":
    training_engine.train_all()
