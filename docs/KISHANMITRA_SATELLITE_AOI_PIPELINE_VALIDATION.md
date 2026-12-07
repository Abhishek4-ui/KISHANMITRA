# KISHANMITRA SATELLITE AOI PIPELINE & REMOTE SENSING AUDIT
**Project:** KishanMitra AI Smart Farming Platform  
**Sensor Platform:** Copernicus Sentinel-2 MSI Level-2A Bottom of Atmosphere (BOA)  
**Audit Timestamp:** 2026-11-25 19:08:06 IST  

---

## 1. Five-Tier Remote Sensing Conceptual Architecture

To avoid marketing hyperbole, KishanMitra strictly separates satellite intelligence into five technical tiers:

```
1. Satellite Catalogue Metadata (70 scenes indexed, MGRS UTM 42N-46N)
      ↓
2. Downloaded Satellite Source Products (CDSE STAC / OData on-demand)
      ↓
3. Processed Farm-Level Raster Chips (Karnal GeoTIFF, Float32, 6 bands)
      ↓
4. Derived Biophysical Indices (NDVI: 0.2886, NDWI: -0.3206, EVI: 0.3540, SAVI: 0.2312)
      ↓
5. Independently Field-Validated Ground Truth (Agronomic in-situ validation)
```

---

## 2. Geometric & Radiometric Ground Truth of Karnal GeoTIFF

- **File Path:** `data/raw/satellite/sentinel2_l2a_karnal_farm_20261125.tif` (21,863 Bytes).
- **Coordinate Reference System:** WGS 84 (EPSG:4326), verified via `GeoKeyDirectoryTag`.
- **Pixel Grid:** $32 	imes 32$ pixels, 6 Float32 bands (B02 Blue, B03 Green, B04 Red, B08 NIR, B11 SWIR1, B12 SWIR2).
- **Pixel Scale:** $0.0021875^\circ 	imes 0.0021875^\circ$ (~243 m per pixel in latitude/longitude).
- **Affine Transform Bounds:** $[76.9500^\circ E, 29.6500^\circ N]$ to $[77.0200^\circ E, 29.7200^\circ N]$.
- **True Ground Area:** **$7.76 km 	imes 6.77 km pprox 52.5 km^2$**.
- **Important Disclosure:** This raster represents a regional agricultural window. It is NEVER marketed as native 10m or 20m imagery.

---

## 3. On-Demand Farm AOI Retrieval Specification

```
Farmer Registers Farm Polygon (GeoJSON)
               ↓
Backend calculates Bounding Box [min_lat, min_lon, max_lat, max_lon]
               ↓
Query Copernicus CDSE STAC API (/search) with filter:
  - intersects(bbox)
  - cloudCover < 15%
  - date_range [today - 10 days, today]
               ↓
Authenticate via Copernicus OAuth2 client credentials
               ↓
Stream Level-2A Sentinel-2 raster chip for target farm AOI
               ↓
Compute NDVI, NDWI, NDMI, EVI, SAVI and store in MongoDB `satellite_scenes`
```
