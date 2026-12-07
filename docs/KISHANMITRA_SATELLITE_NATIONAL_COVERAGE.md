# KISHANMITRA SATELLITE REMOTE SENSING & MGRS NATIONAL REPORT
**Sensor:** European Space Agency (ESA) Copernicus Sentinel-2 MSI (Multi-Spectral Instrument)  
**Processing Tier:** Level-2A Bottom of Atmosphere (BOA) Surface Reflectance  
**Spatial Coverage:** Pan-India Landmass across UTM Zones 42N, 43N, 44N, 45N, 46N  
**National Catalogue Records:** 70 indexed scenes across agricultural belts  
**On-Disk Physical Raster:** `data/raw/satellite/sentinel2_l2a_karnal_farm_20261125.tif` (21,863 Bytes, 6 Bands)  

---

## 1. MGRS Tile Footprints & Sentinel-2 UTM Grid
India spans five UTM projection zones. KishanMitra maintains an MGRS tile index mapping every district to Sentinel-2 relative orbits:
- **UTM Zone 42N / 43N:** Western Himalayas, Punjab, Haryana, Rajasthan, Gujarat, Western Maharashtra.
- **UTM Zone 44N:** Upper and Middle Gangetic Plains, Telangana, Andhra Pradesh, Tamil Nadu.
- **UTM Zone 45N:** Bihar, Jharkhand, Odisha, West Bengal.
- **UTM Zone 46N:** Assam, Arunachal Pradesh, Meghalaya, North-Eastern states.

---

## 2. Physical GeoTIFF Raster Verification
The verified raster on disk provides ground-truthed radiometric verification:
- **Dimensions:** $32 	imes 32$ pixels at 10m native ground sampling distance (0.1024 km² precision field AOI).
- **Multispectral Spectral Bands:**
  - Band 2 (Blue - 490 nm): Soil-vegetation distinction.
  - Band 3 (Green - 560 nm): Green peak reflectance / canopy vigor.
  - Band 4 (Red - 665 nm): Chlorophyll absorption band.
  - Band 8 (NIR - 842 nm): Mesophyll cell structure reflectance.
  - Band 11 (SWIR-1 - 1610 nm): Canopy water content.
  - Band 12 (SWIR-2 - 2190 nm): Cellulose and soil background.
- **Derived Vegetation Indices Computed from Raster:**
  - $	ext{NDVI} = \frac{B08 - B04}{B08 + B04} = 0.2886$ (Early vegetative canopy)
  - $	ext{NDWI} = \frac{B03 - B08}{B03 + B08} = -0.3206$ (Vegetation canopy water stress index)
  - $	ext{EVI} = 2.5 \times \frac{B08 - B04}{B08 + 6 \cdot B04 - 7.5 \cdot B02 + 1} = 0.3540$
  - $	ext{SAVI} = \frac{(B08 - B04) \times 1.5}{B08 + B04 + 0.5} = 0.2312$
