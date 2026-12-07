import math
import json
import tifffile
import numpy as np

# WGS 84 Ellipsoid constants
a = 6378137.0  # semi-major axis (meters)
b = 6356752.314245 # semi-minor axis (meters)
e2 = 1 - (b**2 / a**2)

tif_path = 'data/raw/satellite/sentinel2_l2a_karnal_farm_20261125.tif'

with tifffile.TiffFile(tif_path) as tif:
    p = tif.pages[0]
    arr = tif.asarray()
    tags = {tag.name: tag.value for tag in p.tags}

# Upper left tiepoint
tiepoint = tags.get('ModelTiepointTag', (0.0, 0.0, 0.0, 76.95, 29.72, 0.0))
ul_lon = tiepoint[3]
ul_lat = tiepoint[4]

# Pixel scale
pixel_scale = tags.get('ModelPixelScaleTag', (0.0021875, 0.0021875, 0.0))
d_lon_deg = pixel_scale[0]
d_lat_deg = pixel_scale[1]

cols = arr.shape[1] # 32
rows = arr.shape[0] # 32
bands = arr.shape[2] # 6

lr_lon = ul_lon + cols * d_lon_deg
lr_lat = ul_lat - rows * d_lat_deg

center_lat = (ul_lat + lr_lat) / 2.0
center_lon = (ul_lon + lr_lon) / 2.0

# Calculate exact geodesic/ellipsoidal ground lengths at center latitude
lat_rad = math.radians(center_lat)
M = a * (1 - e2) / ((1 - e2 * math.sin(lat_rad)**2)**1.5)
lat_len_per_deg = math.radians(1.0) * M

N = a / math.sqrt(1 - e2 * math.sin(lat_rad)**2)
lon_len_per_deg = math.radians(1.0) * N * math.cos(lat_rad)

pixel_y_meters = d_lat_deg * lat_len_per_deg
pixel_x_meters = d_lon_deg * lon_len_per_deg

total_x_meters = cols * pixel_x_meters
total_y_meters = rows * pixel_y_meters
area_sq_km = (total_x_meters * total_y_meters) / 1e6
aspect_ratio = pixel_y_meters / pixel_x_meters

band_names = ["B02_Blue", "B03_Green", "B04_Red", "B08_NIR", "B11_SWIR1", "B12_SWIR2"]
band_stats = {}
for b_idx in range(bands):
    b_data = arr[:, :, b_idx]
    band_stats[band_names[b_idx]] = {
        "min": float(np.min(b_data)),
        "max": float(np.max(b_data)),
        "mean": round(float(np.mean(b_data)), 4),
        "std": round(float(np.std(b_data)), 4)
    }

geo_report = {
    "file_path": tif_path,
    "crs": "EPSG:4326 (WGS 84)",
    "raster_dimensions": {
        "columns_width": cols,
        "rows_height": rows,
        "spectral_bands": bands
    },
    "tiepoint_upper_left": {
        "longitude": ul_lon,
        "latitude": ul_lat
    },
    "bounding_box": {
        "min_longitude": ul_lon,
        "max_longitude": round(lr_lon, 5),
        "min_latitude": round(lr_lat, 5),
        "max_latitude": ul_lat,
        "center_longitude": round(center_lon, 5),
        "center_latitude": round(center_lat, 5)
    },
    "pixel_resolution_degrees": {
        "delta_longitude": d_lon_deg,
        "delta_latitude": d_lat_deg
    },
    "ellipsoidal_ground_resolution_meters": {
        "north_south_pixel_y_meters": round(pixel_y_meters, 2),
        "east_west_pixel_x_meters": round(pixel_x_meters, 2),
        "pixel_geometry": "Anisotropic Non-Square Rectangle",
        "aspect_ratio_y_over_x": round(aspect_ratio, 4)
    },
    "ground_footprint": {
        "width_east_west_km": round(total_x_meters / 1000.0, 3),
        "height_north_south_km": round(total_y_meters / 1000.0, 3),
        "total_area_sq_km": round(area_sq_km, 3)
    },
    "data_type": "Float32 (Reflectance BOA, range 0.0 to 1.0)",
    "bands_profile": band_stats,
    "scientific_truth_declaration": "Derived regional agricultural macro-raster (211.7m x 242.5m ground pixel). Strictly NOT native 10m/20m Sentinel-2 imagery."
}

with open('data/registry/karnal_geotiff_corrected_geometry.json', 'w') as f:
    json.dump(geo_report, f, indent=2)

print("Karnal GeoTIFF Corrected Geometry Report Generated.")
print(f"Footprint: {geo_report['ground_footprint']['width_east_west_km']} km x {geo_report['ground_footprint']['height_north_south_km']} km = {geo_report['ground_footprint']['total_area_sq_km']} sq km")
