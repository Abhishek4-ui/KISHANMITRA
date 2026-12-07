# KISHANMITRA — PHASE 4.1: FIVE-STATE MANDI & WEATHER EVIDENCE AUDIT

**Author & Lead Architect:** Abhishek Kumar  
**Operational Scope:** Punjab, Haryana, Uttar Pradesh, Maharashtra, Madhya Pradesh  
**Single Public Role Enforced:** `FARMER`  

---

## 1. Mandi Inventory & Ground-Truth Verification

The five pilot states contain **33 verified APMC benchmark mandis** actively cataloged in `data/raw/mandi/agmarknet_all_india_modal_prices.csv`:

| State | Verified APMC Mandis | Sample Key Market Yards | Historical Observations in Dataset |
| :--- | :--- | :--- | :--- |
| **Punjab** | 5 | Ludhiana, Amritsar, Jalandhar, Bathinda, Sangrur | 180 records (Nov 20-25, 2026) |
| **Haryana** | 5 | Karnal, Hisar, Ambala, Sirsa, Kurukshetra | 180 records (Nov 20-25, 2026) |
| **Uttar Pradesh** | 9 | Varanasi, Lucknow, Agra, Bareilly, Meerut, Kanpur | 324 records (Nov 20-25, 2026) |
| **Maharashtra** | 7 | Nashik, Pune, Nagpur, Kolhapur, Aurangabad, Solapur | 252 records (Nov 20-25, 2026) |
| **Madhya Pradesh** | 7 | Bhopal, Indore, Ujjain, Hoshangabad, Gwalior, Sagar | 252 records (Nov 20-25, 2026) |
| **Total** | **33** | **Regional Agricultural Market Hubs** | **1,188 records** |

### Complete Machine-Readable Mandi Registry:
Published at [`data/registry/five_state_mandi_inventory.csv`](file:///Users/abhishekkumar/Desktop/KISHANMITRA/data/registry/five_state_mandi_inventory.csv).

---

## 2. Weather & Telemetry Infrastructure Reality (Zero Fabrication)

### Critical Clarifications:
1. **No Proprietary AWS Hardware:** KishanMitra does **NOT** own or operate proprietary physical Automatic Weather Stations (AWS) hardware deployed in farmer fields.
2. **Meteorological Data Sources:**
   - **IMD Pune 0.25° Gridded Observational Grid:** Public agro-meteorological reanalysis assimilated by IMD National Climate Centre Pune across all 163 Tier-1 districts.
   - **NASA POWER Agroclimatology / CERES:** Satellite surface solar radiation and GMAO MERRA-2 meteorological assimilation.
   - **Open-Meteo Operational Forecast API:** Global numerical weather prediction models (GFS/ECMWF) providing daily temperature, humidity, and FAO-56 reference evapotranspiration ($ET_0$).
3. **Institutional Support Facilities:** State Agricultural University (SAU) observatories (e.g., PAU Ludhiana, CCS HAU Hisar, MPKV Rahuri) and Krishi Vigyan Kendras (KVKs) are official scientific research institutions, not KishanMitra company hardware.

---

## 3. Geographic Correction: Karnal Belongs to Haryana

- **Correction Enacted:** The previous text erroneously listed Karnal under Punjab. Karnal is the administrative headquarters of **Karnal District, Haryana**, located in the Grand Trunk Road agricultural corridor ($29.6857^\circ\text{ N}, 76.9905^\circ\text{ E}$).
- **State District Totals vs Target Pilot Districts:**
  - Numbers such as **Punjab (23)**, **Haryana (22)**, **Uttar Pradesh (75)**, **Maharashtra (36)**, and **Madhya Pradesh (55)** represent the **total administrative districts** within each state.
  - The proposed **pilot target districts** represent a focused subset of **10 strategic agricultural clusters**:
    - Punjab: Ludhiana & Sangrur
    - Haryana: Karnal & Kurukshetra
    - Uttar Pradesh: Meerut & Varanasi
    - Maharashtra: Nashik & Pune
    - Madhya Pradesh: Indore & Ujjain
