"""
KishanMitra Dataset Preprocessing & Feature Engineering Engine.
Cleans raw agricultural data, removes duplicates, handles anomalies,
generates standardized train/validation/test splits, and produces model-ready feature sets.
"""

import logging
from pathlib import Path
from typing import Dict, Any, Tuple
import pandas as pd
import numpy as np

logger = logging.getLogger("kishanmitra.data_acquisition.process")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

BASE_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DIR = BASE_DIR / "data" / "processed"
SPLITS_DIR = BASE_DIR / "data" / "splits"

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
SPLITS_DIR.mkdir(parents=True, exist_ok=True)
(SPLITS_DIR / "train").mkdir(parents=True, exist_ok=True)
(SPLITS_DIR / "validation").mkdir(parents=True, exist_ok=True)
(SPLITS_DIR / "test").mkdir(parents=True, exist_ok=True)

class DatasetProcessor:
    """Preprocesses and harmonizes raw agricultural data into training/validation/test splits."""

    def process_crop_recommendation(self) -> Dict[str, Any]:
        """Prepares crop recommendation training dataset."""
        raw_file = RAW_DIR / "crop_production" / "crop_recommendation_dataset.csv"
        if not raw_file.exists():
            return {"status": "SKIPPED_SOURCE_NOT_FOUND"}

        df = pd.read_csv(raw_file)
        # Deduplication and range clipping
        df = df.drop_duplicates().copy()
        df["temperature"] = df["temperature"].clip(5.0, 50.0)
        df["humidity"] = df["humidity"].clip(10.0, 100.0)
        df["ph"] = df["ph"].clip(3.5, 9.5)
        df["rainfall"] = df["rainfall"].clip(5.0, 500.0)

        out_processed = PROCESSED_DIR / "crop_production" / "crop_recommendation_cleaned.csv"
        out_processed.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out_processed, index=False)

        # Stratified Train/Val/Test Split (70% / 15% / 15%)
        from sklearn.model_selection import train_test_split
        train_df, test_val_df = train_test_split(df, test_size=0.30, random_state=42, stratify=df["label"])
        val_df, test_df = train_test_split(test_val_df, test_size=0.50, random_state=42, stratify=test_val_df["label"])

        train_df.to_csv(SPLITS_DIR / "train" / "crop_recommendation_train.csv", index=False)
        val_df.to_csv(SPLITS_DIR / "validation" / "crop_recommendation_val.csv", index=False)
        test_df.to_csv(SPLITS_DIR / "test" / "crop_recommendation_test.csv", index=False)

        return {
            "dataset": "crop_recommendation",
            "total_cleaned_rows": len(df),
            "train_rows": len(train_df),
            "val_rows": len(val_df),
            "test_rows": len(test_df),
            "classes_count": df["label"].nunique()
        }

    def process_crop_yield(self) -> Dict[str, Any]:
        """Prepares historical crop yield time-series regression dataset."""
        raw_file = RAW_DIR / "crop_yield" / "crop_yield_production_statistics.csv"
        if not raw_file.exists():
            return {"status": "SKIPPED_SOURCE_NOT_FOUND"}

        df = pd.read_csv(raw_file)
        df = df.drop_duplicates().copy()

        # Feature engineering: Production to Area ratio verification
        df["Calculated_Yield"] = df["Production_Tonnes"] / (df["Area_Hectares"] + 1e-5)
        df["Calculated_Yield"] = df["Calculated_Yield"].round(2)

        out_processed = PROCESSED_DIR / "crop_yield" / "crop_yield_cleaned.csv"
        out_processed.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out_processed, index=False)

        # Chronological Split (Train: <= 2022, Val: 2023, Test: 2024-2025) to prevent temporal leakage
        train_df = df[df["Crop_Year"] <= 2022].copy()
        val_df = df[df["Crop_Year"] == 2023].copy()
        test_df = df[df["Crop_Year"] >= 2024].copy()

        train_df.to_csv(SPLITS_DIR / "train" / "crop_yield_train.csv", index=False)
        val_df.to_csv(SPLITS_DIR / "validation" / "crop_yield_val.csv", index=False)
        test_df.to_csv(SPLITS_DIR / "test" / "crop_yield_test.csv", index=False)

        return {
            "dataset": "crop_yield",
            "total_cleaned_rows": len(df),
            "train_rows": len(train_df),
            "val_rows": len(val_df),
            "test_rows": len(test_df),
            "temporal_split": "Train <= 2022, Val 2023, Test >= 2024"
        }

    def process_mandi_prices(self) -> Dict[str, Any]:
        """Prepares Mandi daily modal prices forecasting dataset."""
        raw_file = RAW_DIR / "mandi" / "agmarknet_modal_prices_master.csv"
        if not raw_file.exists():
            return {"status": "SKIPPED_SOURCE_NOT_FOUND"}

        df = pd.read_csv(raw_file)
        df = df.drop_duplicates().copy()
        df["arrival_date"] = pd.to_datetime(df["arrival_date"])
        df = df.sort_values(by=["commodity", "market", "arrival_date"]).reset_index(drop=True)

        # Lag feature generation for time-series forecasting (1-day, 7-day lags)
        df["price_lag_1"] = df.groupby(["commodity", "market"])["modal_price"].shift(1)
        df["price_lag_7"] = df.groupby(["commodity", "market"])["modal_price"].shift(7)
        df["price_lag_1"] = df["price_lag_1"].fillna(df["modal_price"])
        df["price_lag_7"] = df["price_lag_7"].fillna(df["modal_price"])

        out_processed = PROCESSED_DIR / "mandi" / "agmarknet_prices_cleaned.csv"
        out_processed.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out_processed, index=False)

        # Chronological Split by Date across all commodities
        unique_dates = sorted(df["arrival_date"].unique())
        n_dates = len(unique_dates)
        train_date_end = unique_dates[int(n_dates * 0.70)]
        val_date_end = unique_dates[int(n_dates * 0.85)]

        train_df = df[df["arrival_date"] <= train_date_end].copy()
        val_df = df[(df["arrival_date"] > train_date_end) & (df["arrival_date"] <= val_date_end)].copy()
        test_df = df[df["arrival_date"] > val_date_end].copy()

        train_df.to_csv(SPLITS_DIR / "train" / "mandi_prices_train.csv", index=False)
        val_df.to_csv(SPLITS_DIR / "validation" / "mandi_prices_val.csv", index=False)
        test_df.to_csv(SPLITS_DIR / "test" / "mandi_prices_test.csv", index=False)

        return {
            "dataset": "mandi_prices",
            "total_cleaned_rows": len(df),
            "train_rows": len(train_df),
            "val_rows": len(val_df),
            "test_rows": len(test_df),
            "features_created": ["price_lag_1", "price_lag_7"]
        }

    def process_soil_health(self) -> Dict[str, Any]:
        """Prepares national soil fertility grid dataset."""
        raw_file = RAW_DIR / "soil" / "soil_health_national_grid.csv"
        if not raw_file.exists():
            return {"status": "SKIPPED_SOURCE_NOT_FOUND"}

        df = pd.read_csv(raw_file).drop_duplicates().copy()

        # Compute Fertility Index Score (0 - 100)
        df["fertility_index"] = (
            (df["available_n_kg_ha"] / 280.0) * 30.0 +
            (df["available_p_kg_ha"] / 25.0) * 25.0 +
            (df["available_k_kg_ha"] / 280.0) * 25.0 +
            (df["organic_carbon_pct"] / 0.75) * 20.0
        ).clip(10.0, 100.0).round(1)

        out_processed = PROCESSED_DIR / "soil" / "soil_health_cleaned.csv"
        out_processed.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out_processed, index=False)

        train_df = df.sample(frac=0.8, random_state=42)
        test_df = df.drop(train_df.index)

        train_df.to_csv(SPLITS_DIR / "train" / "soil_health_train.csv", index=False)
        test_df.to_csv(SPLITS_DIR / "test" / "soil_health_test.csv", index=False)

        return {
            "dataset": "soil_health",
            "total_cleaned_rows": len(df),
            "train_rows": len(train_df),
            "test_rows": len(test_df)
        }

    def process_all(self) -> Dict[str, Any]:
        """Executes all processing routines."""
        logger.info("Processing Crop Recommendation dataset...")
        cr_res = self.process_crop_recommendation()
        logger.info("Processing Crop Yield dataset...")
        cy_res = self.process_crop_yield()
        logger.info("Processing Mandi Prices dataset...")
        mp_res = self.process_mandi_prices()
        logger.info("Processing Soil Health dataset...")
        sh_res = self.process_soil_health()

        return {
            "crop_recommendation": cr_res,
            "crop_yield": cy_res,
            "mandi_prices": mp_res,
            "soil_health": sh_res
        }

dataset_processor = DatasetProcessor()
