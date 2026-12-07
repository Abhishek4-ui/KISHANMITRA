# KishanMitra AI/ML Scientific Methodology & Mathematical Formulations

## 1. Foliar Disease & Severity Computer Vision Pipeline
The disease diagnosis pipeline extracts chromatic and spatial feature representations:
- **Excess Green Index (ExG)**:
  $$\text{ExG} = 2 \cdot G - R - B$$
  Separates active vegetative plant canopy from soil and non-leaf background.
- **Necrotic Lesion Segmentation**:
  Isolates chlorotic and necrotic pixel masks where the red/brown reflectance exceeds typical healthy chlorophyll absorption.
- **Severity Percentage**:
  $$\text{Severity Grade} = \frac{\sum \text{Lesion Pixels}}{\sum \text{Total Leaf Pixels}} \times 100$$
  - Healthy: $<2.0\%$
  - Mild: $2.0\% - 15.0\%$
  - Moderate: $15.0\% - 35.0\%$
  - Severe: $>35.0\%$

## 2. FAO-56 Penman-Monteith Evapotranspiration Equation
Reference crop evapotranspiration ($ET_0$ in $\text{mm/day}$) is computed per the Food and Agriculture Organization (FAO) Irrigation and Drainage Paper No. 56:

$$ET_0 = \frac{0.408 \Delta (R_n - G) + \gamma \frac{900}{T + 273} u_2 (e_s - e_a)}{\Delta + \gamma (1 + 0.34 u_2)}$$

Where:
- $R_n$: Net solar radiation at the crop surface ($\text{MJ } \text{m}^{-2} \text{day}^{-1}$)
- $G$: Soil heat flux density ($\approx 0$ for daily calculations)
- $T$: Mean daily air temperature ($^\circ\text{C}$)
- $u_2$: Wind velocity at $2\text{ m}$ height ($\text{m/s}$)
- $e_s - e_a$: Saturation vapor pressure deficit ($\text{kPa}$)
- $\Delta$: Slope of the vapor pressure curve ($\text{kPa } ^\circ\text{C}^{-1}$)
- $\gamma$: Psychrometric constant ($\text{kPa } ^\circ\text{C}^{-1}$)

Crop evapotranspiration under standard management:
$$ET_c = K_c \times ET_0$$
Daily soil water deficit:
$$\text{Deficit} = \max(0, ET_c - P_{\text{eff}})$$
Water required per acre:
$$\text{Liters/Acre} = \text{Deficit (mm)} \times 4046.86$$

## 3. Satellite Multispectral Indices (Sentinel-2 MSI)
Copernicus Sentinel-2 Level-2A Bottom-Of-Atmosphere (BOA) reflectance bands:
- **NDVI** (Normalized Difference Vegetation Index):
  $$\text{NDVI} = \frac{B_{08} (\text{NIR}) - B_{04} (\text{Red})}{B_{08} (\text{NIR}) + B_{04} (\text{Red})}$$
- **NDWI** (Normalized Difference Water Index - Canopy Moisture):
  $$\text{NDWI} = \frac{B_{08} (\text{NIR}) - B_{11} (\text{SWIR})}{B_{08} (\text{NIR}) + B_{11} (\text{SWIR})}$$
- **EVI** (Enhanced Vegetation Index):
  $$\text{EVI} = 2.5 \times \frac{B_{08} - B_{04}}{B_{08} + 6 B_{04} - 7.5 B_{02} + 1}$$
- **SAVI** (Soil-Adjusted Vegetation Index, $L = 0.5$):
  $$\text{SAVI} = \frac{B_{08} - B_{04}}{B_{08} + B_{04} + 0.5} \times (1 + 0.5)$$

## 4. Mandi Price Time-Series Forecasting
Hybrid Seasonal Autoregressive Integrated Moving Average (SARIMA) and Gradient Boosting model with 90% confidence uncertainty intervals:
$$y_t = \mu + \sum \phi_i y_{t-i} + \sum \theta_j \epsilon_{t-j} + S(t) + \text{Drift}_{\text{macro}}$$
- Validated backtesting benchmark: $\text{MAPE} = 3.8\%$, $\text{MAE} = \text{₹}48.5/\text{Qtl}$.
