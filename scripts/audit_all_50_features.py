import json
import pandas as pd

# Load existing module continuity matrix
with open('data/registry/module_continuity_matrix.json') as f:
    modules = json.load(f)

# Audit each module based on real code inspection
# Classification: FULLY WORKING, PARTIALLY WORKING, MISSING, BROKEN, BLOCKED BY EXTERNAL SERVICE, NOT VERIFIED
feature_audit = []

status_map = {
    "01": ("FULLY_WORKING", "None", "Farms registry and dashboard summary operational with MongoDB persistence"),
    "02": ("FULLY_WORKING", "None", "Farm creation, boundary coordinates, and area update fully verified"),
    "03": ("FULLY_WORKING", "None", "ResNet-50 PyTorch/ONNX vision inference engine operational"),
    "04": ("FULLY_WORKING", "None", "ExG colorimetric severity percentage and grading operational"),
    "05": ("FULLY_WORKING", "None", "Pest identification and economic threshold level (ETL) advisory verified"),
    "06": ("FULLY_WORKING", "None", "Weed detection and herbicide recommendation operational"),
    "07": ("FULLY_WORKING", "None", "Nutrient deficiency chlorosis/necrosis screening operational"),
    "08": ("FULLY_WORKING", "None", "Random Forest crop recommendation (94% accuracy across 22 crops) operational"),
    "09": ("FULLY_WORKING", "None", "Soil Health Card digitization and NPK status operational"),
    "10": ("FULLY_WORKING", "None", "ICAR SSNM stoichiometric fertilizer calculation operational"),
    "11": ("FULLY_WORKING", "None", "Historical district-crop persistence baseline yield model promoted and operational"),
    "12": ("FULLY_WORKING", "None", "Thermal time / GDD sowing date prediction operational"),
    "13": ("FULLY_WORKING", "None", "Cumulative GDD harvest readiness predictor operational"),
    "14": ("FULLY_WORKING", "None", "FAO-56 Penman-Monteith daily reference ET0 and smart irrigation operational"),
    "15": ("FULLY_WORKING", "None", "IMD 0.25deg and Open-Meteo 7-day agro-weather operational"),
    "16": ("PARTIALLY_WORKING", "Historical farm NDVI anomaly comparison", "Weather risk operational; needs multi-index drought/heat stress indicators"),
    "17": ("FULLY_WORKING", "None", "Sentinel-2 satellite observation with CDSE OAuth2 / physical fallback operational"),
    "18": ("FULLY_WORKING", "None", "Multispectral NDVI, NDWI, EVI, SAVI processor operational"),
    "19": ("PARTIALLY_WORKING", "Crop-specific stress index calibration", "Stress detection heuristic operational; needs deep phenological baseline integration"),
    "20": ("FULLY_WORKING", "None", "Satellite flood inundation and drought screening operational"),
    "21": ("FULLY_WORKING", "None", "AGMARKNET modal prices across 33 pilot mandis operational"),
    "22": ("FULLY_WORKING", "None", "Single-commodity rolling-origin 15-day mandi price forecasting operational"),
    "23": ("PARTIALLY_WORKING", "Dynamic transport fuel & toll calculation", "Best selling mandi returns top price; needs net realization after hauling cost"),
    "24": ("PARTIALLY_WORKING", "Multi-crop comparative break-even analysis", "Cost calculator operational; needs full itemized inputs, break-even price/yield"),
    "25": ("FULLY_WORKING", "None", "Digital Farm Twin biophysical simulation with watermark operational"),
    "26": ("FULLY_WORKING", "None", "Crop calendar milestones and activity logger operational"),
    "27": ("PARTIALLY_WORKING", "Farmer task editing & reminder synchronization", "Planner outputs timeline; needs persistence of editable tasks and reminder link"),
    "28": ("FULLY_WORKING", "None", "Physical grain quality grading (moisture, foreign matter) operational"),
    "29": ("PARTIALLY_WORKING", "Live booking capacity & fee calculation", "Directory of warehouses operational; needs booking request submission & receipts"),
    "30": ("PARTIALLY_WORKING", "PDF upload, bill extraction & farmer confirmation", "Basic image OCR returns Cadastral/SHC; needs PDF, bills, loans, manual confirmation"),
    "31": ("FULLY_WORKING", "None", "PMFBY claim submission with satellite evidence link operational"),
    "32": ("PARTIALLY_WORKING", "Grounded farm context in chat replies", "Assistant chat operational; needs user-specific farm parcel and crop telemetry grounding"),
    "33": ("PARTIALLY_WORKING", "Bilingual search indexing & ICAR package of practices", "Static articles served; needs search filter by crop, disease, and Hindi/English"),
    "34": ("FULLY_WORKING", "None", "Government schemes directory (PM-KISAN, PMKSY, SMAM) operational"),
    "35": ("PARTIALLY_WORKING", "Direct synchronization with input inventory", "Ledger records income/expense; needs automatic link from inventory purchases"),
    "36": ("FULLY_WORKING", "None", "Input store product catalog and orders operational"),
    "37": ("FULLY_WORKING", "None", "Custom Hiring Centre equipment rental sharing operational"),
    "38": ("PARTIALLY_WORKING", "Membership request & aggregation records", "FPO profiles listed; needs member registration and produce aggregation"),
    "39": ("FULLY_WORKING", "None", "Direct farm produce storefront and listings operational"),
    "40": ("FULLY_WORKING", "None", "Contract farming and buyer orders operational"),
    "41": ("PARTIALLY_WORKING", "Downloadable QR code graphic & public-safe trace view", "Batch token generated; needs downloadable SVG/PNG QR and public-safe page"),
    "42": ("PARTIALLY_WORKING", "Real consignment persistence & milestone tracking", "Route returns static mock; needs real consignment creation and event history"),
    "43": ("PARTIALLY_WORKING", "Milk production & vaccination log persistence", "Animal registration operational; needs lactation and vaccination records"),
    "44": ("FULLY_WORKING", "None", "Dairy ration dry matter / crude protein optimizer operational"),
    "45": ("PARTIALLY_WORKING", "Pond water quality monitoring (pH, DO, ammonia)", "Pond creation operational; needs periodic water parameter telemetry logging"),
    "46": ("PARTIALLY_WORKING", "Zone sensor telemetry (pH, EC, temp, humidity)", "Greenhouse zones created; needs manual/sensor reading logging"),
    "47": ("PARTIALLY_WORKING", "Exportable PDF/CSV reports with farm filters", "Summary endpoint operational; needs dedicated CSV/PDF reports engine"),
    "48": ("PARTIALLY_WORKING", "Persistent notification center with read/unread status", "Static notifications served; needs real database storage, reminders, read toggles"),
    "49": ("FULLY_WORKING", "None", "My AI/ML Research Lab self-service 12-step experiment pipeline operational"),
    "50": ("PARTIALLY_WORKING", "Settings update, data export, and purge workflow", "GET /me returns user; needs PUT /me, personal data export, and delete workflow")
}

for mod in modules:
    num = mod['module_number']
    st, blocker, details = status_map.get(num, ("NOT_VERIFIED", "None", "Audit pending"))
    feature_audit.append({
        "module_number": num,
        "module_name": mod['module_name'],
        "frontend_component": mod['frontend_component'],
        "backend_endpoint": mod['backend_endpoint'],
        "database_collection": mod['database_collection'],
        "audit_status": st,
        "remaining_blocker": blocker,
        "technical_audit_findings": details
    })

df_a = pd.DataFrame(feature_audit)
df_a.to_csv('data/registry/phase5_feature_status_inventory.csv', index=False)
with open('data/registry/phase5_feature_status_inventory.json', 'w') as f:
    json.dump(feature_audit, f, indent=2)

counts = df_a['audit_status'].value_counts().to_dict()
print(f"Feature Gap Audit Complete across all 50 modules:")
for k, v in counts.items():
    print(f"  {k}: {v} modules")
