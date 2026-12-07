# KishanMitra System Architecture & Product Design

## 1. Architectural Style
KishanMitra is engineered as an **Enterprise Modular Monolith** with decoupled asynchronous AI inference pipelines, real-time WebSocket event bus, and external provider integration adapters.

```
                           +------------------------+
                           |  React 18 + Vite PWA   |
                           |  (Tailwind CSS, JSX)   |
                           +-----------+------------+
                                       |
                   HTTP/JSON (REST)    |    WebSocket (/ws)
                                       v
                           +------------------------+
                           |    FastAPI Gateway     |
                           |  (JWT Auth, RBAC Guard)|
                           +-----------+------------+
                                       |
     +-----------------+---------------+----------------+-----------------+
     |                 |                                |                 |
     v                 v                                v                 v
+---------+     +--------------+                 +-------------+   +--------------+
| Auth &  |     | AI/ML Engine |                 | Real-Time   |   | Research Lab |
| Tenants |     | (Vision,     |                 | Integration |   | & Governance |
| (Farms) |     |  Recommend,  |                 | (IMD, Mandi,|   | (Datasets,   |
+----+----+     |  FAO-56,     |                 |  Copernicus)|   |  Promotion)  |
     |          |  Forecast)   |                 +------+------+   +------+-------+
     |          +-------+------+                        |                 |
     |                  |                               |                 |
     +------------------+---------------+---------------+-----------------+
                                        v
                       +----------------------------------+
                       | MongoDB Atlas / Resilient Store  |
                       | (54 Indexed Collections)         |
                       +----------------------------------+
```

## 2. Core Modules
1. **Security & Identity Service (`backend.app.core.security`)**:
   - Argon2id / Bcrypt password hashing.
   - JWT Access Token (HS256) with 60-minute TTL.
   - JWT Refresh Token with 7-day rotation.
2. **Multi-Tenant Farm Registry (`backend.app.services.farm_service`)**:
   - Strictly validates `farmer_id` ownership on every farm access.
   - Farm boundary mapping using polygon coordinate arrays.
3. **AI Inference Subsystems (`ai_engine`)**:
   - `classification`: 11-crop foliar disease detection with calibrated probabilities.
   - `vision`: Leaf segmentation and affected area severity calculation.
   - `recommendation`: Random forest crop suitability and ICAR NPK fertilizer deficit models.
   - `geospatial`: Sentinel-2 MSI surface reflectance multi-spectral index equations (NDVI, NDWI, EVI, SAVI).
   - `optimization`: FAO-56 Penman-Monteith crop evapotranspiration and soil moisture deficit balance.
4. **Integration Gateway (`backend.app.integrations`)**:
   - India Meteorological Department (IMD) + Open-Meteo adapter.
   - AGMARKNET / data.gov.in mandi market price adapter.
   - Copernicus Data Space STAC adapter.
   - Status tracker for zero-credential graceful degradation.
