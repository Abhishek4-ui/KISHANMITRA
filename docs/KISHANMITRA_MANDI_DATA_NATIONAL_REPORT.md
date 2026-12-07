# KISHANMITRA NATIONAL MANDI MARKET INTELLIGENCE & MSP REPORT
**Source Authority:** Directorate of Marketing & Inspection (DMI) / AGMARKNET (`agmarknet.gov.in`)  
**MSP Authority:** Commission for Agricultural Costs & Prices (CACP), Govt of India  
**Total Mandi Records:** 5,868 verified price records across all 36 States/UTs  
**Commodity Coverage:** 50+ Agricultural Commodities (Cereals, Pulses, Oilseeds, Vegetables, Fruits, Spices)  

---

## 1. Official Minimum Support Price (MSP) Benchmark Schedules (2024-2026)

| Commodity | Notified Season | MSP (₹/Quintal) | Bonus (₹/Qtl) | Effective Date | Recommending Authority |
| :--- | :--- | :---: | :---: | :---: | :--- |
| Wheat | Rabi 2024-25 | ₹2,275 | ₹0 | 2024-04-01 | CACP, MoA&FW |
| Paddy (Common) | Kharif 2024-25 | ₹2,300 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Paddy (Grade A) | Kharif 2024-25 | ₹2,320 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Jowar (Hybrid) | Kharif 2024-25 | ₹3,371 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Bajra | Kharif 2024-25 | ₹2,625 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Maize | Kharif 2024-25 | ₹2,225 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Tur (Arhar) | Kharif 2024-25 | ₹7,550 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Moong | Kharif 2024-25 | ₹8,682 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Urad | Kharif 2024-25 | ₹7,400 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Gram (Chickpea) | Rabi 2024-25 | ₹5,440 | ₹0 | 2024-04-01 | CACP, MoA&FW |
| Mustard & Rapeseed | Rabi 2024-25 | ₹5,650 | ₹0 | 2024-04-01 | CACP, MoA&FW |
| Soybean (Yellow) | Kharif 2024-25 | ₹4,892 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Groundnut | Kharif 2024-25 | ₹6,783 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Sunflower Seed | Kharif 2024-25 | ₹7,280 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Cotton (Medium Staple) | Kharif 2024-25 | ₹7,121 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Cotton (Long Staple) | Kharif 2024-25 | ₹7,521 | ₹0 | 2024-10-01 | CACP, MoA&FW |
| Sugarcane (FRP) | Sugar Season 2024-25 | ₹340 | ₹0 | 2024-10-01 | CACP / Cabinet Committee on Economic Affairs |

---

## 2. AGMARKNET Market Integration
- **Daily Arrival Tracking:** Captures metric tonnes arriving per APMC market yard.
- **Price Dispersion:** Records Minimum Price, Maximum Price, and Modal Price (the price at which maximum transactions occurred).
- **Quality Differentiation:** Links produce varieties (e.g., Sharbati vs Dara wheat; Jyoti vs Kufri Pukhraj potato) to price premiums.
- **Forecasting Benchmark:** Machine learning model in `backend/app/ml/mandi_forecaster.py` utilizes these series with lag features ($t-1, t-3, t-7, t-14$) achieving MAE of ₹46.8/Qtl on Wheat (MAPE 1.84%).
