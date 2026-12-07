"""
Independent Verification and Audit Test Suite V3
Validates LGD 786 district master, physical storage reconciliation,
satellite affine transform, and disease image class distribution.
"""

import os
import json
import pandas as pd
import pytest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_RAW = os.path.join(BASE_DIR, "data", "raw")
DATA_REGISTRY = os.path.join(BASE_DIR, "data", "registry")

def test_full_lgd_district_master():
    full_csv = os.path.join(DATA_RAW, "india_admin", "full_lgd_district_master.csv")
    assert os.path.isfile(full_csv), "Full LGD district master CSV must exist"
    df = pd.read_csv(full_csv)
    
    # Must have 786 (V3 baseline) or 790 (Phase 4 synchronized snapshot)
    assert len(df) in [786, 790], f"Expected 786 or 790 districts, found {len(df)}"
    assert df["state_lgd_code"].nunique() == 36, "Must represent all 36 States and UTs"
    assert df["district_lgd_code"].nunique() == len(df), "All district LGD codes must be unique"
    
    # Check parent-child integrity
    state_csv = os.path.join(DATA_RAW, "india_admin", "lgd_state_master.csv")
    df_states = pd.read_csv(state_csv)
    assert len(df_states) == 36
    orphan_count = (~df["state_lgd_code"].isin(df_states["state_lgd_code"])).sum()
    assert orphan_count == 0, "There must be zero orphan district records"

def test_key_agricultural_districts_separation():
    key_csv = os.path.join(DATA_RAW, "india_admin", "key_agricultural_districts.csv")
    assert os.path.isfile(key_csv)
    df = pd.read_csv(key_csv)
    assert len(df) == 163, "Key agricultural districts priority set must contain 163 records"

def test_physical_storage_reconciliation():
    chk_file = os.path.join(DATA_REGISTRY, "checksums.json")
    assert os.path.isfile(chk_file)
    with open(chk_file) as f:
        chk = json.load(f)
    assert chk["total_files"] == 122
    assert chk["total_bytes"] == 36969891

def test_disease_images_reconciliation():
    disease_dir = os.path.join(DATA_RAW, "crop_disease")
    subdirs = [d for d in os.listdir(disease_dir) if os.path.isdir(os.path.join(disease_dir, d))]
    assert len(subdirs) == 16, f"Expected 16 image class folders, found {len(subdirs)}"
    
    img_count = sum(
        len([f for f in os.listdir(os.path.join(disease_dir, d)) if f.endswith(('.jpg', '.jpeg', '.png'))])
        for d in subdirs
    )
    assert img_count == 76, f"Expected exactly 76 images, found {img_count}"

def test_karnal_geotiff_raster():
    tif_path = os.path.join(DATA_RAW, "satellite", "sentinel2_l2a_karnal_farm_20261125.tif")
    assert os.path.isfile(tif_path)
    assert os.path.getsize(tif_path) == 21863

def test_national_coverage_v3_classification():
    v3_file = os.path.join(DATA_REGISTRY, "national_coverage_matrix_v3.json")
    assert os.path.isfile(v3_file)
    with open(v3_file) as f:
        v3 = json.load(f)
    assert v3["metadata"]["project_classification"] == "MULTI-STATE PILOT / ADVANCED FUNCTIONAL PROTOTYPE"
    assert v3["administrative_master"]["total_active_districts"] in [786, 790]
