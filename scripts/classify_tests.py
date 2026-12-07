import json
import pandas as pd
import subprocess

# Run pytest to collect test item names
res = subprocess.run([".venv/bin/pytest", "--collect-only", "-q"], capture_output=True, text=True)
lines = [l.strip() for l in res.stdout.split('\n') if '::' in l]

print(f"Collected {len(lines)} tests.")

test_records = []
for test in lines:
    fpath, tname = test.split('::')
    
    # Classification rules
    cat = "UNIT_TEST"
    db_ops = "LOCAL_DATABASE"
    ext_api = "NONE"
    file_upload = "NO"
    live_data = "NO"
    disclosure = "Pure in-process algorithmic or mathematical test"
    
    if "test_ai_models.py" in fpath:
        cat = "UNIT_TEST"
        db_ops = "NONE"
        ext_api = "NONE"
        disclosure = "Direct function execution verifying agronomic equations, FAO-56 Penman-Monteith, or ML models"
        
    elif "test_all_50_modules_coverage.py" in fpath:
        cat = "MOCKED_INTEGRATION_TEST"
        db_ops = "IN_MEMORY_STATE"
        ext_api = "MOCKED / SANDBOXED"
        disclosure = "FastAPI TestClient verifies HTTP routes, schemas, and RBAC isolation for each of the 50 modules"
        
    elif "test_auth.py" in fpath:
        cat = "INTEGRATION_TEST"
        db_ops = "LOCAL_DATABASE"
        ext_api = "NONE"
        disclosure = "Verifies password hashing, JWT generation, and single role FARMER enforcement"
        
    elif "test_farmer_workflows_phase4.py" in fpath:
        cat = "END_TO_END_TEST"
        db_ops = "REAL_LOCAL_DB"
        ext_api = "HYBRID (Live CDSE with fallback; Payments/SMS mocked in test mode)"
        file_upload = "YES (Leaf image bytes in Workflow B)"
        live_data = "YES (NASA/IMD weather and Copernicus satellite grid)"
        disclosure = "Full multi-step farmer user journeys executed sequentially against running FastAPI server"
        
    elif "test_research_lab_e2e.py" in fpath:
        cat = "END_TO_END_TEST"
        db_ops = "REAL_LOCAL_DB"
        ext_api = "NONE"
        disclosure = "12-step automated machine learning experiment workflow executed by Farmer account"
        
    elif "test_integrations.py" in fpath:
        cat = "MOCKED_INTEGRATION_TEST"
        db_ops = "LOCAL_DATABASE"
        ext_api = "MOCKED_OR_SANDBOXED"
        disclosure = "Verifies error handling, timeout bounds, and retry logic for external services"
        
    elif "test_national_datasets.py" in fpath:
        cat = "INTEGRATION_TEST"
        db_ops = "DISK_READ"
        ext_api = "NONE"
        file_upload = "NO"
        disclosure = "Verifies schema, SHA-256 integrity, and record counts of physical CSV/TIFF datasets"
        
    elif "test_phase4_expansion.py" in fpath:
        cat = "INTEGRATION_TEST"
        db_ops = "DISK_READ"
        ext_api = "NONE"
        disclosure = "Verifies 790-district synchronization, historical preservation, and promotion registry"
        
    elif "test_v3_independent_audit.py" in fpath:
        cat = "INTEGRATION_TEST"
        db_ops = "DISK_READ"
        ext_api = "NONE"
        disclosure = "Verifies LGD master completeness, raster bounding box, and disease image licensing"
        
    elif "test_rbac.py" in fpath:
        cat = "SECURITY_TEST"
        db_ops = "LOCAL_DATABASE"
        ext_api = "NONE"
        disclosure = "Verifies multi-tenant farmer data isolation and prevention of unauthenticated access"

    test_records.append({
        "test_file": fpath,
        "test_name": tname,
        "test_classification": cat,
        "database_operations": db_ops,
        "external_api_status": ext_api,
        "file_upload_involved": file_upload,
        "live_telemetry_used": live_data,
        "technical_disclosure": disclosure
    })

df_t = pd.DataFrame(test_records)
df_t.to_csv('data/registry/test_reality_classification.csv', index=False)
with open('data/registry/test_reality_classification.json', 'w') as f:
    json.dump(test_records, f, indent=2)

print(f"Test Reality Classification generated: {len(test_records)} tests categorized.")
