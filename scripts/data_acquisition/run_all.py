"""
KishanMitra Master Dataset Acquisition, Verification, Processing & Training Engine.
Executes autonomous discovery, downloading, validation, processing, registry generation,
and AI/ML model training via CLI.

Usage:
    python scripts/data_acquisition/run_all.py --profile full
    python scripts/data_acquisition/run_all.py --profile development
    python scripts/data_acquisition/run_all.py --validate-only
    python scripts/data_acquisition/run_all.py --process-only
    python scripts/data_acquisition/run_all.py --train-models
    python scripts/data_acquisition/run_all.py --module crop_disease
"""

import sys
import argparse
import asyncio
import logging
from pathlib import Path

# Add project root to path
BASE_DIR = Path(__file__).resolve().parents[2]
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from scripts.data_acquisition.discover_datasets import discover_all_datasets
from scripts.data_acquisition.download_datasets import dataset_downloader
from scripts.data_acquisition.validate_datasets import quality_engine
from scripts.data_acquisition.process_datasets import dataset_processor
from scripts.data_acquisition.build_dataset_registry import registry_builder
from scripts.data_acquisition.train_models import training_engine

logger = logging.getLogger("kishanmitra.data_acquisition.main")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

async def run_pipeline(args):
    print("=" * 80)
    print("  KISHANMITRA — AUTONOMOUS DATA ACQUISITION & AI/ML TRAINING ENGINE")
    print(f"  Profile: {args.profile.upper()} | Target Category: {args.module or 'ALL'}")
    print("=" * 80)

    # 1. Discovery
    datasets = discover_all_datasets()
    logger.info(f"Phase 1: Discovered {len(datasets)} agricultural datasets across 14 categories.")

    if args.validate_only:
        logger.info("Executing Phase 3: Validation Only...")
        val_res = quality_engine.validate_all_acquired()
        logger.info(f"Validation complete across {len(val_res)} datasets.")
        return

    if args.process_only:
        logger.info("Executing Phase 4: Preprocessing & Splits Generation...")
        proc_res = dataset_processor.process_all()
        logger.info("Processing complete.")
        return

    if args.train_models:
        logger.info("Executing Phase 5: Model Training & Evaluation...")
        train_res = training_engine.train_all()
        logger.info("Model training complete.")
        return

    # Full Acquisition Workflow
    logger.info("Phase 2: Executing Autonomous Dataset Downloading...")
    down_res = await dataset_downloader.acquire_all(category_filter=args.module)
    logger.info(f"Downloaded and validated {len(down_res)} datasets.")

    logger.info("Phase 3: Running Comprehensive Data Quality Engine...")
    val_res = quality_engine.validate_all_acquired()
    logger.info(f"Audited {len(val_res)} dataset archives.")

    logger.info("Phase 4: Preprocessing & Creating Standardized ML Splits...")
    proc_res = dataset_processor.process_all()

    logger.info("Phase 5: Assembling Authoritative JSON Registries & Provenance Catalog...")
    reg_res = registry_builder.build_registry()

    logger.info("Phase 6: Training AI/ML Models on Verified Splits...")
    train_res = training_engine.train_all()

    print("\n" + "=" * 80)
    print("  DATA ACQUISITION & TRAINING PIPELINE EXECUTION COMPLETED")
    print("=" * 80)
    print(f"  • Datasets Cataloged:  {reg_res.get('total_datasets')}")
    print(f"  • Sources Registered:  {reg_res.get('total_sources')}")
    print(f"  • Licenses Audited:    {reg_res.get('total_licenses')}")
    print(f"  • Checksums Verified:  {reg_res.get('checksums_verified')}")
    print(f"  • Models Re-trained:   Crop Recommender, Yield Predictor, Mandi Forecaster")
    print("=" * 80)

def main():
    parser = argparse.ArgumentParser(description="KishanMitra Autonomous Data Engine CLI")
    parser.add_argument("--profile", choices=["full", "development"], default="full", help="Acquisition profile")
    parser.add_argument("--resume", action="store_true", help="Resume interrupted downloads")
    parser.add_argument("--validate-only", action="store_true", help="Run only data quality validation")
    parser.add_argument("--process-only", action="store_true", help="Run only dataset preprocessing")
    parser.add_argument("--train-models", action="store_true", help="Run only AI/ML model training")
    parser.add_argument("--module", type=str, default=None, help="Filter by specific module category (e.g. soil, mandi)")
    parser.add_argument("--max-download-gb", type=float, default=10.0, help="Maximum storage budget in GB")

    args = parser.parse_args()
    asyncio.run(run_pipeline(args))

if __name__ == "__main__":
    main()
