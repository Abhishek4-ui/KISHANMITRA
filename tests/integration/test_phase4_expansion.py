"""
Integration and Acceptance Test Suite for KishanMitra Phase 4
Validates LGD 790 Synchronization, 786-to-790 Migration History,
Model Promotion Gates, and Phase 4 Registry Consistency.
"""

import os
import json
import pandas as pd
import pytest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_RAW = os.path.join(BASE_DIR, "data", "raw")
ADMIN_DIR = os.path.join(DATA_RAW, "india_admin")
REGISTRY_DIR = os.path.join(BASE_DIR, "data", "registry")

def test_lgd_790_synchronization():
    master_file = os.path.join(ADMIN_DIR, "full_lgd_district_master.csv")
    assert os.path.isfile(master_file), "Canonical LGD master must exist"
    df = pd.read_csv(master_file)
    assert len(df) == 790, f"Expected 790 districts matching official LGD snapshot, found {len(df)}"
    assert df["district_lgd_code"].nunique() == 790, "All 790 district codes must be unique"
    assert df["state_lgd_code"].nunique() == 36, "All 36 States/UTs must be represented"
    
    # State master total
    state_file = os.path.join(ADMIN_DIR, "lgd_state_master.csv")
    df_states = pd.read_csv(state_file)
    assert df_states["total_districts"].sum() == 790
    
    # Verify the 4 new districts exist
    new_names = set(df["district_name"].str.lower())
    assert "bichom" in new_names
    assert "keyi panyor" in new_names
    assert "zanskar" in new_names
    assert "nubra" in new_names

def test_historical_v3_preservation():
    hist_file = os.path.join(ADMIN_DIR, "historical", "full_lgd_district_master_v3_786.csv")
    assert os.path.isfile(hist_file), "Historical V3 786-district baseline must be preserved"
    df_hist = pd.read_csv(hist_file)
    assert len(df_hist) == 786

def test_all_india_790_district_dataset_coverage():
    cov_file = os.path.join(REGISTRY_DIR, "all_india_790_district_dataset_coverage.csv")
    assert os.path.isfile(cov_file)
    df_cov = pd.read_csv(cov_file)
    assert len(df_cov) == 790
    assert df_cov["overall_readiness"].isin(["PILOT_READY", "ADMIN_INDEXED"]).all()

def test_model_promotion_registry_gates():
    reg_file = os.path.join(BASE_DIR, "ai_engine", "registry", "model_promotion_registry.json")
    assert os.path.isfile(reg_file)
    with open(reg_file) as f:
        reg = json.load(f)
    
    # Yield prediction must prefer baseline
    yield_gate = reg["models"]["crop_yield_prediction"]
    assert yield_gate["gate_decision"] == "BASELINE_PREFERRED"
    assert "Historical District-Crop Mean" in yield_gate["default_production_method"]
    
    # Disease detection must be restricted
    disease_gate = reg["models"]["crop_disease_detection"]
    assert disease_gate["gate_decision"] == "RESTRICTED_TO_RESEARCH_BENCHMARK"
