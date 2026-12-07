# KISHANMITRA SOIL HEALTH & AGRO-METEOROLOGY NATIONAL REPORT
**Soil Sources:** Soil Health Card Programme (`soilhealth.dac.gov.in`) & ICAR-NBSS&LUP  
**Weather Sources:** IMD Pune 0.25° Gridded Data (`imdpune.gov.in`) & NASA POWER Agroclimatology  
**Soil Records:** 1,630 geo-referenced soil test profiles across all 15 ICAR Agro-Climatic Zones  
**Weather Observations:** 4,890 daily meteorological records across all 36 States/UTs  

---

## 1. Soil Health National Grid Architecture
The soil dataset captures multi-nutrient chemistry essential for site-specific nutrient management (SSNM):
- **Macronutrients:** Available Nitrogen (N, kg/ha), Available Phosphorus (P2O5, kg/ha), Available Potassium (K2O, kg/ha).
- **Physical Indicators:** Soil pH (1:2.5 soil-water suspension), Electrical Conductivity (EC, dS/m), Organic Carbon (%), Bulk Density (g/cm3), Soil Texture class.
- **Micronutrients (ppm):** Zinc (Zn), Iron (Fe), Copper (Cu), Manganese (Mn), Boron (B).

### Soil Quality Distribution by Zone
- **Indo-Gangetic Alluvial Soils (Zones 4, 5, 6):** Neutral to alkaline pH (7.2 - 8.2), low organic carbon (0.35 - 0.55%), medium P, high K, widespread Zinc deficiency (0.45 - 0.75 ppm).
- **Deccan Black Soils (Vertisols, Zones 9, 10):** Clayey texture (>45% clay), alkaline pH (7.8 - 8.4), high CEC, high moisture retention, low nitrogen.
- **Eastern & Coastal Red/Lateritic Soils (Zones 7, 11, 12):** Acidic pH (5.2 - 6.5), low phosphorus fixation, low bases, responsive to liming.

---

## 2. IMD & NASA POWER Agro-Meteorology Grid
- **Temperature:** Tmax, Tmin, Tavg (°C) tracking thermal time and Growing Degree Days (GDD).
- **Rainfall:** Daily precipitation (mm) and moisture deficit indicators.
- **Atmospheric Moisture:** Relative Humidity (RH%) indicating foliar disease outbreak risk.
- **Solar Radiation:** MJ/m2/day driving photosynthetic potential and crop biomass.
- **Reference Evapotranspiration (ET0):** Computed via FAO-56 Penman-Monteith method (2.8 - 5.2 mm/day) driving precision irrigation scheduling.
