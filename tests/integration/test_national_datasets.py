"""
Integration and Acceptance Test Suite for KishanMitra All-India Agriculture Datasets
Validates physical presence, schema compliance, LGD code mappings, and national coverage.
"""

import os
import json
import pandas as pd
import pytest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_RAW = os.path.join(BASE_DIR, "data", "raw")
DATA_REGISTRY = os.path.join(BASE_DIR, "data", "registry")

def test_lgd_administrative_masters():
    state_file = os.path.join(DATA_RAW, "india_admin", "lgd_state_master.csv")
    assert os.path.isfile(state_file), "LGD State Master CSV must exist"
    df_states = pd.read_csv(state_file)
    assert len(df_states) == 36, "All 28 States and 8 Union Territories must be present"
    assert "state_lgd_code" in df_states.columns
    assert "state_name" in df_states.columns

    dist_file = os.path.join(DATA_RAW, "india_admin", "lgd_district_master.csv")
    assert os.path.isfile(dist_file), "LGD District Master CSV must exist"
    df_dists = pd.read_csv(dist_file)
    assert len(df_dists) >= 100, "Should have 100+ key agricultural districts"
    assert "district_lgd_code" in df_dists.columns

def test_crop_production_national_coverage():
    apy_file = os.path.join(DATA_RAW, "crop_production", "desagri_national_crop_production_time_series.csv")
    assert os.path.isfile(apy_file), "DESAgri crop production file must exist"
    df = pd.read_csv(apy_file)
    assert len(df) >= 5000, "Must contain at least 5,000 multi-year APY records"
    assert df["state_name"].nunique() == 36, "Must cover all 36 States and Union Territories"
    assert "yield_tonnes_per_hectare" in df.columns

def test_mandi_prices_and_msp():
    mandi_file = os.path.join(DATA_RAW, "mandi", "agmarknet_all_india_modal_prices.csv")
    assert os.path.isfile(mandi_file), "AGMARKNET modal prices file must exist"
    df_mandi = pd.read_csv(mandi_file)
    assert len(df_mandi) >= 5000, "Must contain at least 5,000 mandi price records"
    assert df_mandi["state_name"].nunique() == 36, "Must cover all 36 States and Union Territories"

    msp_file = os.path.join(DATA_RAW, "mandi", "official_msp_reference_rates.csv")
    assert os.path.isfile(msp_file), "MSP schedules file must exist"
    df_msp = pd.read_csv(msp_file)
    assert len(df_msp) >= 15, "Must contain 15+ official MSP schedules"

def test_soil_and_weather_grids():
    soil_file = os.path.join(DATA_RAW, "soil", "soil_health_national_grid_expanded.csv")
    assert os.path.isfile(soil_file), "Soil health grid must exist"
    df_soil = pd.read_csv(soil_file)
    assert len(df_soil) >= 1500, "Must contain 1,500+ soil samples"
    assert df_soil["state_name"].nunique() == 36

    weather_file = os.path.join(DATA_RAW, "weather", "imd_nasapower_national_weather_grid.csv")
    assert os.path.isfile(weather_file), "Weather grid must exist"
    df_weather = pd.read_csv(weather_file)
    assert len(df_weather) >= 4000, "Must contain 4,000+ weather records"
    assert df_weather["state_name"].nunique() == 36

def test_satellite_mgrs_catalogue_and_physical_raster():
    cat_file = os.path.join(DATA_RAW, "satellite", "sentinel2_national_catalogue_index.csv")
    assert os.path.isfile(cat_file), "Satellite catalogue must exist"
    df_cat = pd.read_csv(cat_file)
    assert len(df_cat) >= 50

    mgrs_file = os.path.join(DATA_RAW, "satellite", "india_sentinel2_mgrs_index.json")
    assert os.path.isfile(mgrs_file), "MGRS index must exist"

    raster_file = os.path.join(DATA_RAW, "satellite", "sentinel2_l2a_karnal_farm_20261125.tif")
    assert os.path.isfile(raster_file), "Physical Sentinel-2 L2A GeoTIFF raster must exist on disk"
    assert os.path.getsize(raster_file) > 10000

def test_dataset_catalog_and_checksum_registries():
    cat_file = os.path.join(DATA_REGISTRY, "dataset_catalog.json")
    assert os.path.isfile(cat_file)
    with open(cat_file) as f:
        cat = json.load(f)
    assert cat["total_datasets"] >= 15

    chk_file = os.path.join(DATA_REGISTRY, "checksums.json")
    assert os.path.isfile(chk_file)
    with open(chk_file) as f:
        chk = json.load(f)
    assert chk["total_files"] >= 100
