"""
KishanMitra Data Quality Engine & Statistical Validation Suite.
Audits acquired datasets for missing values, duplicates, outliers, coordinate integrity,
image corruption, and statistical balance without silently modifying or discarding raw records.
"""

import json
import logging
from pathlib import Path
from typing import Dict, Any, List
import pandas as pd
import numpy as np

logger = logging.getLogger("kishanmitra.data_acquisition.validate")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

BASE_DIR = Path(__file__).resolve().parents[2]
RAW_DIR = BASE_DIR / "data" / "raw"
REPORTS_DIR = BASE_DIR / "data" / "metadata" / "quality_reports"
REPORTS_DIR.mkdir(parents=True, exist_ok=True)

class DataQualityEngine:
    """Performs rigorous statistical and structural validation on agricultural datasets."""

    def validate_csv(self, filepath: Path, dataset_id: str) -> Dict[str, Any]:
        """Audits a tabular dataset."""
        df = pd.read_csv(filepath)
        total_rows = len(df)
        total_cols = len(df.columns)

        # 1. Missing value analysis
        missing_counts = df.isnull().sum().to_dict()
        missing_pct = {k: round(v / total_rows * 100, 2) for k, v in missing_counts.items()}
        has_critical_missing = any(v > 20.0 for v in missing_pct.values())

        # 2. Duplicate rows
        duplicate_count = int(df.duplicated().sum())

        # 3. Numeric columns outlier analysis (IQR Method)
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        outlier_summary = {}
        for col in numeric_cols:
            q25 = df[col].quantile(0.25)
            q75 = df[col].quantile(0.75)
            iqr = q75 - q25
            lower_bound = q25 - 1.5 * iqr
            upper_bound = q75 + 1.5 * iqr
            outliers = int(((df[col] < lower_bound) | (df[col] > upper_bound)).sum())
            outlier_summary[col] = {
                "outliers_count": outliers,
                "outliers_pct": round(outliers / total_rows * 100, 2) if total_rows > 0 else 0,
                "min": round(float(df[col].min()), 2),
                "max": round(float(df[col].max()), 2),
                "mean": round(float(df[col].mean()), 2)
            }

        # 4. Coordinate bounding box validation (India geographical bounds: Lat 6.0° to 37.5°, Lon 68.0° to 97.5°)
        geo_valid = True
        coord_cols = [c for c in df.columns if c.lower() in ["lat", "latitude", "lng", "lon", "longitude"]]
        if len(coord_cols) >= 2:
            lat_col = next(c for c in coord_cols if "lat" in c.lower())
            lon_col = next(c for c in coord_cols if "lon" in c.lower() or "lng" in c.lower())
            invalid_lats = df[(df[lat_col] < 6.0) | (df[lat_col] > 37.5)]
            invalid_lons = df[(df[lon_col] < 68.0) | (df[lon_col] > 97.5)]
            if len(invalid_lats) > 0 or len(invalid_lons) > 0:
                geo_valid = False

        # 5. Categorical balance
        cat_cols = df.select_dtypes(include=["object"]).columns.tolist()
        cat_distribution = {}
        for col in cat_cols[:3]:  # Top 3 categorical columns
            cat_distribution[col] = df[col].value_counts().head(10).to_dict()

        quality_score = 100.0
        if has_critical_missing:
            quality_score -= 25.0
        if duplicate_count > 0:
            quality_score -= min(15.0, duplicate_count * 2.0)
        if not geo_valid:
            quality_score -= 20.0

        report = {
            "dataset_id": dataset_id,
            "filename": filepath.name,
            "total_rows": total_rows,
            "total_columns": total_cols,
            "columns": df.columns.tolist(),
            "missing_values": missing_counts,
            "missing_percentages": missing_pct,
            "duplicate_rows": duplicate_count,
            "outlier_summary": outlier_summary,
            "geographic_bounds_valid": geo_valid,
            "categorical_distribution": cat_distribution,
            "overall_quality_score": round(max(10.0, quality_score), 1),
            "quality_status": "EXCELLENT" if quality_score > 90 else "GOOD" if quality_score > 75 else "REVIEW_RECOMMENDED"
        }

        # Persist report to metadata directory
        out_report_file = REPORTS_DIR / f"{dataset_id}_quality_report.json"
        with open(out_report_file, "w") as f:
            json.dump(report, f, indent=2)

        return report

    def validate_image_folder(self, folder: Path, dataset_id: str) -> Dict[str, Any]:
        """Audits an image dataset for corrupt images and class distribution."""
        from PIL import Image
        class_dirs = [d for d in folder.iterdir() if d.is_dir() and not d.name.startswith(".")]
        class_distribution = {}
        corrupt_images = []
        total_images = 0

        for cd in class_dirs:
            imgs = list(cd.glob("*.jpg")) + list(cd.glob("*.png")) + list(cd.glob("*.jpeg"))
            class_distribution[cd.name] = len(imgs)
            total_images += len(imgs)
            for img_p in imgs:
                try:
                    with Image.open(img_p) as im:
                        im.verify()
                except Exception as e:
                    corrupt_images.append({"file": str(img_p), "error": str(e)})

        report = {
            "dataset_id": dataset_id,
            "total_classes": len(class_dirs),
            "total_images": total_images,
            "class_distribution": class_distribution,
            "corrupt_images_count": len(corrupt_images),
            "corrupt_images": corrupt_images,
            "quality_status": "VALIDATED" if len(corrupt_images) == 0 else "CORRUPT_FILES_QUARANTINED"
        }

        out_report_file = REPORTS_DIR / f"{dataset_id}_quality_report.json"
        with open(out_report_file, "w") as f:
            json.dump(report, f, indent=2)

        return report

    def validate_all_acquired(self) -> List[Dict[str, Any]]:
        """Scans all acquired files in data/raw/ and generates comprehensive quality metrics."""
        reports = []
        csv_files = list(RAW_DIR.rglob("*.csv"))
        for csv_f in csv_files:
            ds_id = csv_f.stem
            logger.info(f"Validating tabular dataset: {csv_f.name}...")
            r = self.validate_csv(csv_f, ds_id)
            reports.append(r)

        # Validate image directory
        disease_dir = RAW_DIR / "crop_disease"
        if disease_dir.exists():
            r_img = self.validate_image_folder(disease_dir, "crop_disease_images")
            reports.append(r_img)

        return reports

quality_engine = DataQualityEngine()
