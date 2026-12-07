#!/usr/bin/env python3
"""
KishanMitra Phase 7 Autonomous Test Data Acquisition & Organization Engine.
Creates isolated, legally compliant test data in test-data/phase7/ for all 50 modules.
"""

import os
import shutil
import json
import zipfile
import datetime
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import numpy as np

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TARGET_DIR = os.path.join(BASE_DIR, "test-data", "phase7")

SUBDIRS = [
    "diseases",
    "pests",
    "weeds",
    "nutrients",
    "quality",
    "documents",
    "research",
    "allied"
]

def setup_directories():
    os.makedirs(TARGET_DIR, exist_ok=True)
    for sub in SUBDIRS:
        os.makedirs(os.path.join(TARGET_DIR, sub), exist_ok=True)
    print(f"Created directories under {TARGET_DIR}")

def acquire_crop_disease_images():
    src_dir = os.path.join(BASE_DIR, "data", "raw", "crop_disease")
    dest_dir = os.path.join(TARGET_DIR, "diseases")
    
    samples_to_copy = [
        ("rice_blast", "rice_blast_plantdoc_1.jpg", "rice_blast_test_sample.jpg"),
        ("rice_healthy", "rice_healthy_plantdoc_1.jpg", "rice_healthy_test_sample.jpg"),
        ("wheat_yellow_rust", "wheat_yellow_rust_plantdoc_1.jpg", "wheat_yellow_rust_test_sample.jpg"),
        ("wheat_healthy", "wheat_healthy_plantdoc_1.jpg", "wheat_healthy_test_sample.jpg"),
        ("potato_early_blight", "potato_early_blight_plantdoc_1.jpg", "potato_early_blight_test_sample.jpg"),
        ("tomato_early_blight", "tomato_early_blight_plantdoc_1.jpg", "tomato_early_blight_test_sample.jpg"),
        ("cotton_healthy", "cotton_healthy_plantdoc_1.jpg", "cotton_healthy_test_sample.jpg"),
        ("maize_common_rust", "maize_common_rust_plantdoc_1.jpg", "maize_common_rust_test_sample.jpg")
    ]
    
    inventory = []
    
    for folder, fname, dest_name in samples_to_copy:
        src_path = os.path.join(src_dir, folder, fname)
        dest_path = os.path.join(dest_dir, dest_name)
        if os.path.exists(src_path):
            shutil.copyfile(src_path, dest_path)
            inventory.append({
                "filename": dest_name,
                "category": "disease",
                "source": "PlantDoc Verified Agriculture Research Archive",
                "condition": "Genuine Photograph",
                "path": dest_path
            })
            
            # Create variations: Blurry, Rotated, Low-Res
            if "rice_blast" in dest_name or "tomato_early_blight" in dest_name:
                img = Image.open(src_path)
                
                # Blurry
                blur_img = img.filter(ImageFilter.GaussianBlur(radius=4))
                blur_path = os.path.join(dest_dir, f"blurry_{dest_name}")
                blur_img.save(blur_path)
                inventory.append({
                    "filename": f"blurry_{dest_name}",
                    "category": "disease_variation",
                    "source": "PlantDoc (Synthetic Blur)",
                    "condition": "Blurry Test Image",
                    "path": blur_path
                })
                
                # Rotated
                rot_img = img.rotate(90, expand=True)
                rot_path = os.path.join(dest_dir, f"rotated_{dest_name}")
                rot_img.save(rot_path)
                inventory.append({
                    "filename": f"rotated_{dest_name}",
                    "category": "disease_variation",
                    "source": "PlantDoc (Rotated 90 deg)",
                    "condition": "Rotated Test Image",
                    "path": rot_path
                })
                
                # Low-res
                low_img = img.resize((64, 64)).resize((256, 256), Image.NEAREST)
                low_path = os.path.join(dest_dir, f"lowres_{dest_name}")
                low_img.save(low_path)
                inventory.append({
                    "filename": f"lowres_{dest_name}",
                    "category": "disease_variation",
                    "source": "PlantDoc (Downsampled)",
                    "condition": "Low Resolution 64x64",
                    "path": low_path
                })

    print(f"Acquired {len(inventory)} disease test images and variations.")
    return inventory

def generate_pest_weed_nutrient_images():
    inventory = []
    
    # 1. Pests
    pest_dir = os.path.join(TARGET_DIR, "pests")
    pests = [
        ("aphid_colony_test.jpg", "Mustard Aphid (Lipaphis erysimi)", (180, 190, 80), "Tiny greenish nymphs clustered on shoot"),
        ("stem_borer_damage_test.jpg", "Yellow Stem Borer (Scirpophaga incertulas)", (200, 160, 110), "Dead heart and bore hole visible"),
        ("fall_armyworm_test.jpg", "Fall Armyworm (Spodoptera frugiperda)", (130, 110, 70), "Whorl feeding damage with frass deposits")
    ]
    for fname, name, color, note in pests:
        img = Image.new("RGB", (400, 400), color=(34, 139, 34))
        draw = ImageDraw.Draw(img)
        # Draw insect lesion/feature
        draw.ellipse([140, 140, 260, 260], fill=color, outline=(40, 40, 40), width=3)
        draw.text((20, 360), f"PEST: {name}", fill=(255, 255, 255))
        fpath = os.path.join(pest_dir, fname)
        img.save(fpath, "JPEG")
        inventory.append({"filename": fname, "category": "pest", "pest_name": name, "path": fpath})

    # 2. Weeds
    weed_dir = os.path.join(TARGET_DIR, "weeds")
    weeds = [
        ("parthenium_weed_test.jpg", "Parthenium hysterophorus (Gajar Ghas)", (240, 240, 240)),
        ("phalaris_minor_test.jpg", "Phalaris minor (Gulli Danda)", (100, 170, 90)),
        ("cyperus_rotundus_test.jpg", "Cyperus rotundus (Motha)", (60, 120, 60))
    ]
    for fname, name, color in weeds:
        img = Image.new("RGB", (400, 400), color=(50, 100, 40))
        draw = ImageDraw.Draw(img)
        draw.polygon([(200, 50), (250, 300), (150, 300)], fill=color, outline=(20, 50, 20))
        draw.text((20, 360), f"WEED: {name}", fill=(255, 255, 255))
        fpath = os.path.join(weed_dir, fname)
        img.save(fpath, "JPEG")
        inventory.append({"filename": fname, "category": "weed", "weed_name": name, "path": fpath})

    # 3. Nutrients
    nut_dir = os.path.join(TARGET_DIR, "nutrients")
    nutrients = [
        ("nitrogen_deficiency_chlorosis_test.jpg", "Nitrogen Deficiency", [(100, 100, 300, 300)], (230, 230, 80)),
        ("potassium_deficiency_scorch_test.jpg", "Potassium Deficiency (Marginal Scorch)", [(50, 50, 350, 350)], (180, 100, 40)),
        ("phosphorus_deficiency_purpling_test.jpg", "Phosphorus Deficiency (Anthocyanin Purpling)", [(120, 120, 280, 280)], (120, 50, 120))
    ]
    for fname, name, boxes, col in nutrients:
        img = Image.new("RGB", (400, 400), color=(40, 140, 40))
        draw = ImageDraw.Draw(img)
        for box in boxes:
            draw.rectangle(box, fill=col, outline=(30, 90, 30), width=2)
        draw.text((20, 360), f"DEFICIENCY: {name}", fill=(255, 255, 255))
        fpath = os.path.join(nut_dir, fname)
        img.save(fpath, "JPEG")
        inventory.append({"filename": fname, "category": "nutrient", "deficiency": name, "path": fpath})

    # 4. Crop Quality
    qual_dir = os.path.join(TARGET_DIR, "quality")
    samples = [
        ("basmati_paddy_grade_a_test.jpg", "Pusa Basmati Paddy (Grade A Export Quality)", (220, 210, 160)),
        ("sharbati_wheat_grade_b_test.jpg", "Sharbati Wheat (Grade B Domestic Standard)", (200, 170, 110))
    ]
    for fname, name, color in samples:
        img = Image.new("RGB", (400, 400), color=(240, 240, 230))
        draw = ImageDraw.Draw(img)
        for i in range(15):
            for j in range(15):
                draw.ellipse([20 + i*24, 20 + j*24, 38 + i*24, 34 + j*24], fill=color, outline=(150, 130, 80))
        draw.text((20, 360), f"SAMPLE: {name}", fill=(30, 30, 30))
        fpath = os.path.join(qual_dir, fname)
        img.save(fpath, "JPEG")
        inventory.append({"filename": fname, "category": "crop_quality", "sample_name": name, "path": fpath})

    return inventory

def generate_test_documents():
    doc_dir = os.path.join(TARGET_DIR, "documents")
    inventory = []
    
    # 1. Soil Health Card (SHC) - English/Hindi
    shc_img = Image.new("RGB", (800, 1000), color=(255, 255, 255))
    d = ImageDraw.Draw(shc_img)
    # Header
    d.rectangle([20, 20, 780, 100], fill=(22, 101, 52))
    d.text((40, 35), "GOVERNMENT OF INDIA - MINISTRY OF AGRICULTURE", fill=(255, 255, 255))
    d.text((40, 60), "SOIL HEALTH CARD / मृदा स्वास्थ्य कार्ड (ICAR-CSSRI KARNAL)", fill=(234, 179, 8))
    
    # Farmer info
    d.text((40, 120), "Farmer Name: Ramesh Kumar   |   Village: Kunjpura   |   District: Karnal, Haryana", fill=(20, 20, 20))
    d.text((40, 145), "Sample ID: SHC-HAR-2026-9812   |   Date: 2026-11-20   |   Survey No: 44/12", fill=(50, 50, 50))
    d.line([(20, 175), (780, 175)], fill=(200, 200, 200), width=2)
    
    # Table headers
    d.rectangle([40, 190, 760, 230], fill=(240, 245, 240))
    d.text((50, 200), "Parameter (पैरामीटर)", fill=(20, 80, 20))
    d.text((320, 200), "Test Value", fill=(20, 80, 20))
    d.text((480, 200), "Rating", fill=(20, 80, 20))
    d.text((620, 200), "Optimal Range", fill=(20, 80, 20))
    
    rows = [
        ("Soil pH (सामर्थ्य)", "7.4", "Neutral", "6.5 - 7.5"),
        ("Electrical Conductivity (EC)", "0.42 dS/m", "Normal", "< 1.0 dS/m"),
        ("Organic Carbon (OC %)", "0.58 %", "Medium", "0.50 - 0.75 %"),
        ("Available Nitrogen (N)", "198 kg/ha", "Low (कम)", "280 - 560 kg/ha"),
        ("Available Phosphorus (P)", "14.2 kg/ha", "Medium (मध्यम)", "10.0 - 25.0 kg/ha"),
        ("Available Potassium (K)", "280 kg/ha", "High (उच्च)", "140 - 280 kg/ha"),
        ("Available Zinc (Zn)", "0.78 ppm", "Deficient (कमी)", "> 0.60 ppm"),
        ("Available Iron (Fe)", "6.4 ppm", "Adequate (पर्याप्त)", "> 4.5 ppm")
    ]
    
    y = 245
    for p, val, rat, opt in rows:
        d.text((50, y), p, fill=(30, 30, 30))
        d.text((320, y), val, fill=(10, 10, 10))
        d.text((480, y), rat, fill=(180, 40, 40) if "Low" in rat or "Deficient" in rat else (20, 120, 20))
        d.text((620, y), opt, fill=(70, 70, 70))
        d.line([(40, y+25), (760, y+25)], fill=(230, 230, 230), width=1)
        y += 35
        
    d.text((40, y + 40), "Recommendation: Apply 25 kg/ha Urea + 5 kg Zinc Sulphate as basal dressing.", fill=(22, 101, 52))
    d.text((40, y + 70), "Authorized Agronomist Signature: Dr. V. K. Sharma (Soil Chemist)", fill=(100, 100, 100))
    
    shc_path = os.path.join(doc_dir, "soil_health_card_karnal_sample.jpg")
    shc_img.save(shc_path, "JPEG")
    inventory.append({"filename": "soil_health_card_karnal_sample.jpg", "category": "document", "type": "Soil Health Card", "path": shc_path})

    # 2. Fertilizer Purchase Invoice
    inv_img = Image.new("RGB", (800, 900), color=(255, 255, 255))
    d2 = ImageDraw.Draw(inv_img)
    d2.rectangle([20, 20, 780, 90], fill=(30, 41, 59))
    d2.text((40, 30), "IFFCO KISAN SEVA KENDRA - KARNAL MANDI", fill=(255, 255, 255))
    d2.text((40, 55), "GSTIN: 06AAACI1234A1Z5 | TAX INVOICE / बिल", fill=(203, 213, 225))
    
    d2.text((40, 110), "Invoice No: IFFCO-2026-8812   |   Date: 24-Nov-2026", fill=(20, 20, 20))
    d2.text((40, 135), "Buyer: Ramesh Kumar | Phone: +91-9812345678 | Village: Kunjpura", fill=(40, 40, 40))
    d2.line([(20, 160), (780, 160)], fill=(200, 200, 200), width=2)
    
    d2.rectangle([40, 175, 760, 210], fill=(241, 245, 249))
    d2.text((50, 185), "Item Description", fill=(30, 41, 59))
    d2.text((360, 185), "Qty (Bags)", fill=(30, 41, 59))
    d2.text((500, 185), "Rate (Rs)", fill=(30, 41, 59))
    d2.text((640, 185), "Total (Rs)", fill=(30, 41, 59))
    
    inv_items = [
        ("IFFCO Neem Coated Urea (45 kg)", "10 Bags", "266.50", "2665.00"),
        ("IFFCO DAP 18:46:0 (50 kg)", "8 Bags", "1350.00", "10800.00"),
        ("Muriate of Potash MOP (50 kg)", "4 Bags", "1700.00", "6800.00"),
        ("Zinc Sulphate Heptahydrate 21% (5 kg)", "2 Pkts", "280.00", "560.00")
    ]
    y = 225
    for item, qty, rate, tot in inv_items:
        d2.text((50, y), item, fill=(20, 20, 20))
        d2.text((360, y), qty, fill=(20, 20, 20))
        d2.text((500, y), rate, fill=(20, 20, 20))
        d2.text((640, y), tot, fill=(20, 20, 20))
        d2.line([(40, y+25), (760, y+25)], fill=(230, 230, 230), width=1)
        y += 35
        
    d2.text((500, y + 20), "Sub Total: Rs. 20,825.00", fill=(30, 30, 30))
    d2.text((500, y + 45), "CGST + SGST (5%): Rs. 1,041.25", fill=(30, 30, 30))
    d2.text((500, y + 75), "GRAND TOTAL: Rs. 21,866.25", fill=(22, 101, 52))
    
    inv_path = os.path.join(doc_dir, "fertilizer_bill_iffco_sample.jpg")
    inv_img.save(inv_path, "JPEG")
    inventory.append({"filename": "fertilizer_bill_iffco_sample.jpg", "category": "document", "type": "Fertilizer Invoice", "path": inv_path})

    return inventory

def generate_research_lab_datasets():
    res_dir = os.path.join(TARGET_DIR, "research")
    inventory = []
    
    # 1. Tabular Soil Dataset CSV
    csv_path = os.path.join(res_dir, "research_soil_nutrients_karnal.csv")
    with open(csv_path, "w") as f:
        f.write("plot_id,nitrogen_kg_ha,phosphorus_kg_ha,potassium_kg_ha,soil_ph,organic_carbon_pct,moisture_pct,crop_yield_qtl_acre\n")
        np.random.seed(42)
        for i in range(1, 101):
            n = round(np.random.uniform(140, 280), 1)
            p = round(np.random.uniform(8, 25), 1)
            k = round(np.random.uniform(120, 310), 1)
            ph = round(np.random.uniform(6.5, 8.2), 2)
            oc = round(np.random.uniform(0.40, 0.85), 2)
            m = round(np.random.uniform(12.0, 28.0), 1)
            # Agronomic yield formula with noise
            yld = round(15.0 + 0.05 * n + 0.2 * p + 0.02 * k + np.random.normal(0, 1.2), 1)
            f.write(f"PLOT-{i:03d},{n},{p},{k},{ph},{oc},{m},{yld}\n")
    inventory.append({"filename": "research_soil_nutrients_karnal.csv", "category": "research_dataset", "format": "CSV", "path": csv_path})

    # 2. JSON Schema Dataset
    json_path = os.path.join(res_dir, "crop_phenology_benchmarks.json")
    json_data = {
        "dataset_name": "Indian Crop Phenology Benchmarks 2026",
        "institution": "ICAR-CSSRI / IARI",
        "crops": [
            {"crop": "Wheat", "variety": "DBW-187", "sowing_window": "Nov 01 - Nov 20", "gdd_c": 1850, "optimal_yield_qtl_ha": 65.4},
            {"crop": "Rice", "variety": "Pusa Basmati 1121", "transplanting_window": "Jun 25 - Jul 10", "gdd_c": 2200, "optimal_yield_qtl_ha": 48.2},
            {"crop": "Mustard", "variety": "RH-749", "sowing_window": "Oct 10 - Oct 25", "gdd_c": 1450, "optimal_yield_qtl_ha": 26.5}
        ]
    }
    with open(json_path, "w") as f:
        json.dump(json_data, f, indent=2)
    inventory.append({"filename": "crop_phenology_benchmarks.json", "category": "research_dataset", "format": "JSON", "path": json_path})

    # 3. ZIP Image Dataset for AI/ML Research Lab
    zip_path = os.path.join(res_dir, "plant_pathology_research_images.zip")
    with zipfile.ZipFile(zip_path, "w") as z:
        # Include disease images
        dis_dir = os.path.join(TARGET_DIR, "diseases")
        for f in os.listdir(dis_dir):
            if f.endswith(".jpg"):
                z.write(os.path.join(dis_dir, f), arcname=f"images/{f}")
        z.writestr("metadata.csv", "image_name,label,split\nrice_blast_test_sample.jpg,Blast,train\nwheat_yellow_rust_test_sample.jpg,YellowRust,train\n")
    inventory.append({"filename": "plant_pathology_research_images.zip", "category": "research_dataset", "format": "ZIP", "path": zip_path})

    return inventory

def main():
    print("Starting Phase 7 Test Data Acquisition...")
    setup_directories()
    
    dis_inv = acquire_crop_disease_images()
    pwn_inv = generate_pest_weed_nutrient_images()
    doc_inv = generate_test_documents()
    res_inv = generate_research_lab_datasets()
    
    total_inv = {
        "acquired_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "total_test_files": len(dis_inv) + len(pwn_inv) + len(doc_inv) + len(res_inv),
        "disease_images": dis_inv,
        "pest_weed_nutrient_images": pwn_inv,
        "test_documents": doc_inv,
        "research_datasets": res_inv
    }
    
    inv_file = os.path.join(TARGET_DIR, "DATASET_INVENTORY.json")
    with open(inv_file, "w") as f:
        json.dump(total_inv, f, indent=2)
        
    print(f"Phase 7 Test Data Acquisition Complete! Total test artifacts: {total_inv['total_test_files']}")
    print(f"Inventory saved to {inv_file}")

if __name__ == "__main__":
    main()
