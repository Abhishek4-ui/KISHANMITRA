# KISHANMITRA: ALLIED SECTORS (LIVESTOCK, FISHERIES & GREENHOUSE) REPORT

**Author:** Abhishek Kumar  
**Modules Covered:** Module 44 (Dairy & Livestock), Module 45 (Fisheries & Aquaculture), Module 46 (Controlled Greenhouse)  
**Role Enforced:** Strictly ONE Public Role — `FARMER`  

---

## 1. Dairy & Livestock Management (Module 44)

### 1.1 Lactation Tracking & Herd Registry
- Registry of dairy cattle and buffaloes with unique ear-tag identifiers (INAPH standards), breed, age, and lactation stage.
- Daily milk recording endpoint (`POST /api/v1/allied/livestock/{id}/milk-records`) tracks morning and evening yield (liters), fat percentage, and Solids-Not-Fat (SNF).

### 1.2 Vaccination Schedule & Preventive Health
- Vaccine logging endpoint (`POST /api/v1/allied/livestock/{id}/vaccinations`) records Foot and Mouth Disease (FMD), Hemorrhagic Septicemia (HS), and Black Quarter (BQ) inoculations.
- Automatic calculation of booster due dates and alert scheduling in the farmer's notification drawer.

### 1.3 ICAR Total Mixed Ration (TMR) Optimization
- Evaluates balanced 60:40 green-to-dry fodder ratio with bypass fat and mineral supplementation to maximize fat content and mitigate enteric methane emissions.

---

## 2. Fisheries & Aquaculture Telemetry (Module 45)

### 2.1 Water Quality Telemetry Logging
Aquaculture pond health requires continuous monitoring of water chemistry. The endpoint `POST /api/v1/allied/fisheries/{id}/water-quality` records:
- **Dissolved Oxygen (DO):** Benchmark optimal range 5.0 to 8.0 ppm. Automatic aeration alert when DO falls below 4.0 ppm.
- **Water pH:** Safe neutral-to-alkaline range 7.5 to 8.5. Lime ($CaCO_3$) dosage recommended when pH drops below 6.5.
- **Un-ionized Ammonia ($NH_3$):** Critical toxic threshold > 0.05 ppm triggers water exchange advisory.
- **Water Temperature:** Species-specific growth rates for Indian Major Carps (Rohu, Catla, Mrigal) and Vannamei shrimp.

---

## 3. Controlled Greenhouse & Polyhouse Intelligence (Module 46)

### 3.1 Vapor Pressure Deficit (VPD) & Microclimate
The endpoint `POST /api/v1/allied/greenhouse/{id}/readings` captures controlled climate readings:
- **Temperature & Humidity:** Ambient temperature (°C) and relative humidity (%) within polyhouse zones.
- **Vapor Pressure Deficit (VPD):** Calculated in kiloPascals (kPa). Optimal vegetative range: 0.8 to 1.1 kPa; optimal flowering range: 1.0 to 1.4 kPa. Prevents calcium deficiency blossom-end rot in hydroponic tomatoes and bell peppers.
- **Nutrient Solution Electrical Conductivity (EC):** Measures fertilizer salt concentration (mS/cm) in drip hydroponic recirculating systems.
- **pH & Dissolved $CO_2$:** Regulates root zone nutrient uptake and photosynthetic efficiency.
