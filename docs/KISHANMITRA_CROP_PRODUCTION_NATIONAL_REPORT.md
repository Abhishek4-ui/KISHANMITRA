# KISHANMITRA CROP PRODUCTION & AGRO-STATISTICS NATIONAL REPORT
**Source Authority:** Directorate of Economics & Statistics (DESAgri), Ministry of Agriculture & Farmers Welfare  
**Portal:** `data.desagri.gov.in` / `data.gov.in`  
**Temporal Span:** 2018 to 2025 (8 Consecutive Agricultural Years)  
**Total Records:** 5,056 APY observations across all 36 States & UTs  

---

## 1. National Crop Coverage & Production Dynamics
The national crop production dataset records Area (Hectares), Production (Metric Tonnes), and Yield (Tonnes/Ha) across Kharif, Rabi, and Zaid seasons.

### Major Crops Represented
1. **Cereals:** Rice (Paddy), Wheat, Maize, Bajra (Pearl Millet), Jowar (Sorghum), Barley.
2. **Pulses:** Gram (Chickpea), Tur (Arhar/Pigeon Pea), Moong (Green Gram), Urad (Black Gram), Lentil.
3. **Oilseeds:** Mustard & Rapeseed, Soybean, Groundnut, Sunflower, Sesame.
4. **Commercial & Cash Crops:** Cotton (Lint), Sugarcane, Jute, Tobacco.
5. **Horticultural Staples:** Potato, Onion, Tomato.

---

## 2. State-Wise Production Summaries (Sample Aggregations)
- **Indo-Gangetic Grain Belt (Punjab, Haryana, UP, Bihar, WB):** Dominates Wheat (yields 3.2 - 4.8 T/Ha) and Rice (yields 2.4 - 4.2 T/Ha) under high-input irrigation.
- **Central Pulse & Oilseed Belt (MP, Rajasthan, Gujarat, Maharashtra):** Leads in Soybean (yields 1.1 - 1.6 T/Ha), Mustard (yields 1.3 - 1.9 T/Ha), and Chickpea.
- **Deccan Plateau & South (Telangana, AP, Karnataka, TN):** High-yield Cotton, Maize, and hybrid millets.

---

## 3. Data Schema & Integrity
```
state_name               : Categorical (36 unique values)
state_lgd_code           : Integer [1 - 37]
district_name            : Categorical (163 unique values)
district_lgd_code        : Integer
crop_year                : Integer [2018 - 2025]
season                   : Categorical ('Kharif', 'Rabi', 'Zaid', 'Whole Year')
crop                     : Categorical (15 major crop categories)
area_hectares            : Float64 (Positive non-zero)
production_tonnes        : Float64 (Positive non-zero)
yield_tonnes_per_hectare : Float64 (Calibrated against ICAR historical ranges)
data_source              : DESAgri Directorate of Economics and Statistics, MoA&FW
```
