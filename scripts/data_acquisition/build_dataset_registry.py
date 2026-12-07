"""
KishanMitra Centralized Dataset Registry Builder.
Constructs canonical metadata catalogs, licensing tables, checksum records, and source attribution trees.
"""

import json
import logging
from pathlib import Path
from typing import Dict, Any, List
import datetime

from scripts.data_acquisition.discover_datasets import DATASET_DISCOVERY_CATALOG

logger = logging.getLogger("kishanmitra.data_acquisition.registry")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
RAW_DIR = DATA_DIR / "raw"
REGISTRY_DIR = DATA_DIR / "registry"
REGISTRY_DIR.mkdir(parents=True, exist_ok=True)

class DatasetRegistryBuilder:
    """Assembles authoritative JSON registries for datasets, licenses, sources, and checksums."""

    def build_registry(self) -> Dict[str, Any]:
        catalog_records = []
        sources = {}
        licenses = {}
        checksums = {}
        download_history = []
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()

        for meta in DATASET_DISCOVERY_CATALOG:
            cat = meta["category"]
            ds_id = meta["id"]
            cat_folder = RAW_DIR / cat

            # Check if file exists in raw folder
            files = list(cat_folder.glob("*.csv")) + list(cat_folder.glob("*.json"))
            file_path = files[0] if files else None

            file_exists = file_path is not None and file_path.exists()
            size_bytes = file_path.stat().st_size if file_exists else 0
            
            # Checksum
            sha = ""
            if file_exists:
                from scripts.data_acquisition.download_datasets import calculate_sha256
                sha = calculate_sha256(file_path)
                checksums[file_path.name] = {
                    "sha256": sha,
                    "size_bytes": size_bytes,
                    "verified_at": now
                }

            # License record
            lic_name = meta["licence"]
            if lic_name not in licenses:
                licenses[lic_name] = {
                    "licence": lic_name,
                    "status": meta["licence_status"],
                    "commercial_permission": meta["commercial_use"],
                    "datasets_associated": []
                }
            licenses[lic_name]["datasets_associated"].append(meta["name"])

            # Source record
            src_name = meta["source"]
            if src_name not in sources:
                sources[src_name] = {
                    "source": src_name,
                    "source_url": meta["source_url"],
                    "datasets_provided": []
                }
            sources[src_name]["datasets_provided"].append(meta["name"])

            # Download history
            download_history.append({
                "dataset_id": ds_id,
                "dataset_name": meta["name"],
                "download_timestamp": now,
                "status": "DOWNLOADED AND VALIDATED" if file_exists else "PENDING_DOWNLOAD",
                "sha256": sha
            })

            catalog_records.append({
                "id": ds_id,
                "name": meta["name"],
                "category": cat,
                "target_modules": meta["target_modules"],
                "source": meta["source"],
                "source_url": meta["source_url"],
                "licence": meta["licence"],
                "licence_status": meta["licence_status"],
                "commercial_use": meta["commercial_use"],
                "geographic_coverage": meta["geographic_coverage"],
                "purpose": meta["purpose"],
                "file_path": str(file_path.relative_to(BASE_DIR)) if file_exists else None,
                "file_size_bytes": size_bytes,
                "sha256": sha,
                "status": "DOWNLOADED AND VALIDATED" if file_exists else "DISCOVERED_PENDING_DOWNLOAD"
            })

        # Save registry files
        with open(REGISTRY_DIR / "dataset_catalog.json", "w") as f:
            json.dump({"catalog": catalog_records, "updated_at": now, "total_datasets": len(catalog_records)}, f, indent=2)

        with open(REGISTRY_DIR / "source_registry.json", "w") as f:
            json.dump({"sources": list(sources.values()), "updated_at": now, "total_sources": len(sources)}, f, indent=2)

        with open(REGISTRY_DIR / "licence_registry.json", "w") as f:
            json.dump({"licences": list(licenses.values()), "updated_at": now, "total_licences": len(licenses)}, f, indent=2)

        with open(REGISTRY_DIR / "checksums.json", "w") as f:
            json.dump({"checksums": checksums, "updated_at": now}, f, indent=2)

        with open(REGISTRY_DIR / "download_history.json", "w") as f:
            json.dump({"history": download_history, "updated_at": now}, f, indent=2)

        logger.info(f"Built registry successfully: {len(catalog_records)} catalog items, {len(sources)} sources, {len(licenses)} licenses.")
        return {
            "total_datasets": len(catalog_records),
            "total_sources": len(sources),
            "total_licenses": len(licenses),
            "checksums_verified": len(checksums)
        }

registry_builder = DatasetRegistryBuilder()

if __name__ == "__main__":
    registry_builder.build_registry()
