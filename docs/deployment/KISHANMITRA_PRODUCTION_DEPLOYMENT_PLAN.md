# KISHANMITRA — PRODUCTION DEPLOYMENT AUDIT, PREPARATION & CREDENTIALS GUIDE

**Date:** 2026-12-07  
**Repository:** `/Users/abhishekkumar/Desktop/KISHANMITRA`  
**Status:** **PHASE 1 (AUDIT) & PHASE 2 (PRODUCTION PREPARATION) COMPLETED — AWAITING EXPLICIT USER APPROVAL BEFORE PUBLIC DEPLOYMENT (PHASE 3)**

---

## 1. Phase 1 — Verified Repository Architecture (Actual Source Truth)

| Component | Actual Stack in Repo | Root Directory | Build Command | Start / Output | Deployment Target |
|---|---|---|---|---|---|
| **Frontend Web App** | React 18 + Vite 5 + JavaScript JSX (no TypeScript) | `frontend` | `npm run build` | Output: `dist` (SPA via `frontend/vercel.json`) | **Vercel** |
| **Unified Backend + AI/ML + Integrated Research Lab** | Python 3.11 + FastAPI (`backend/app/main.py`) + `ai_engine/` + `research_service.py` (120 OpenAPI paths / 50 modules) | `.` (repo root) | `pip install --upgrade pip && pip install -r backend/requirements.txt` | `uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT` | **Render** (Python Web Service via `render.yaml`) |
| **Database** | Existing MongoDB Atlas (`kishanmitra`) | External Managed | N/A | Connected via `motor` + `certifi` TLS | **MongoDB Atlas** (preserved, zero drops/resets) |
| **Node.js/Express Backend** | **Not present in repository** (all REST + WebSocket APIs live in FastAPI) | — | — | — | Not needed (do not duplicate) |
| **Streamlit Research Lab** | **Not present in repository** (Research Lab is integrated directly inside the Farmer React UI at `/farmer/research-lab` + `/api/v1/research/*`) | — | — | — | Preserved inside Vercel + Render |

---

## 2. Deployment Blockers Identified & Fixed in Phase 2

1. **Missing Production Python Dependencies (`backend/requirements.txt`) — FIXED:** Added `certifi`, `dnspython` (required for `mongodb+srv://` Atlas TLS on Render), `pandas`, `qrcode` (Module #42 QR traceability), and `tifffile` (Copernicus Sentinel-2 imagery).
2. **Trained ML Models Excluded by `.gitignore` — FIXED:** Updated `.gitignore` to track the 3 trained production models in `ai_engine/models_data/*.joblib` (`10.5 MB` total: `crop_recommender.joblib`, `yield_predictor.joblib`, `mandi_price_forecaster.joblib`) while ignoring ephemeral runtime artifacts (`storage/models/*.joblib`, `storage/datasets/*`, `storage/uploads/*`, `test-data/`).
3. **`CORS_ORIGINS` Env Variable Parsing Crash — FIXED:** Added a Pydantic `@field_validator` in `backend/app/config/settings.py` accepting both comma-separated URLs (`https://kishanmitra.vercel.app,https://...`) and JSON arrays, stripping trailing slashes.
4. **Silent In-Memory Fallback in Production (`DATABASE_MOCK_FALLBACK=false`) — FIXED:** Updated `backend/app/database/connection.py` to fail fast when `DATABASE_MOCK_FALLBACK=false` and MongoDB Atlas is unreachable, increased Atlas handshake timeout to `10s`, and added safe idempotent `ensure_indexes()` on startup (never drops or alters existing data).
5. **Production Security Headers, Readiness Probes & Startup Guards — FIXED:**
   - Added `/ready` and `/api/v1/ready` readiness endpoints (`HTTP 503` if production DB disconnected).
   - Added HTTP security headers middleware in `backend/app/main.py` and `frontend/vercel.json` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, immutable asset caching).
   - Guarded `APP_SECRET_KEY` and `ADMIN_PASSWORD` startup bootstrap in `backend/app/main.py`.
6. **Frontend API URL Normalization — FIXED:** Updated `frontend/src/api/client.js` so `VITE_API_URL` works cleanly whether configured with or without `/api/v1` or trailing slashes.
7. **Render Blueprint & Dockerfile Hardened — FIXED:** Updated `render.yaml` (`runtime: python`, `APP_ENV: production`, `DATABASE_MOCK_FALLBACK: "false"`, `healthCheckPath: /health`, all secrets marked `sync: false`) and `Dockerfile` (respects `$PORT`).

---

## 3. Phase 4 — Complete Required Credentials & Environment Variables Checklist

> **Security Rule:** Do **NOT** paste secret values in chat. Configure them directly in the Render and Vercel dashboards (or authenticate local CLIs securely).

### A. Vercel (Frontend — Public `VITE_*` Variables ONLY)
| Env Variable | Required? | Purpose | Where to Obtain |
|---|---|---|---|
| `VITE_API_URL` | **Required** | Points frontend API calls to the Render FastAPI backend (`https://<your-render-service>.onrender.com/api/v1`) | Render Web Service URL after deployment |
| `VITE_MAPBOX_TOKEN` | Optional | Enhanced satellite/map tiles (Leaflet OSM works without it) | Mapbox Dashboard (public `pk.*` token only) |

### B. Render (Unified FastAPI Backend + AI/ML + Research Lab)
| Env Variable | Required? | Purpose | Where to Obtain |
|---|---|---|---|
| `MONGODB_URI` | **Required** | Production MongoDB Atlas SRV connection string (`mongodb+srv://...`) | MongoDB Atlas → Connect → Drivers (whitelist `0.0.0.0/0` or Render egress IPs) |
| `DATABASE_NAME` | **Required** | Target MongoDB database (`kishanmitra`) | Existing Atlas database name |
| `APP_SECRET_KEY` | **Required** | Signs Farmer JWT access & refresh tokens (32+ random chars) | Generate locally via `openssl rand -hex 32` |
| `FRONTEND_URL` | **Required** | Production Vercel URL (`https://<your-app>.vercel.app`) for CORS | Vercel Deployment URL |
| `BACKEND_URL` | **Required** | Production Render URL (`https://<your-service>.onrender.com`) | Render Web Service URL |
| `CORS_ORIGINS` | **Required** | Comma-separated allowed browser origins (`https://<your-app>.vercel.app`) | Vercel production + custom domain(s) |
| `OPENWEATHER_API_KEY` | **Recommended** | Live weather observations & forecast (falls back to Open-Meteo if absent) | OpenWeatherMap Dashboard |
| `COPERNICUS_CLIENT_ID` & `COPERNICUS_CLIENT_SECRET` | **Recommended** | Live Sentinel-2 NDVI/NDWI/EVI/SAVI satellite imagery | Copernicus Data Space Ecosystem (OAuth client) |
| `EARTHDATA_TOKEN` | Optional | NASA CMR & LP DAAC MODIS imagery probe | NASA Earthdata Login |
| `DATA_GOV_IN_API_KEY` | Optional | Live AGMARKNET mandi arrivals (falls back to cached benchmarks cleanly) | data.gov.in API Portal |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | **Recommended** | Persistent cloud storage for uploaded crop disease & OCR images (Render filesystem is ephemeral!) | Cloudinary Console |
| `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET` | Optional (Test/Live) | Marketplace order payments (`rzp_test_*` for staging, `rzp_live_*` after KYC) | Razorpay Dashboard |
| `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | Optional | Email notifications via Brevo SMTP (`smtp-relay.brevo.com:587`) | Brevo SMTP Settings |
| `GEMINI_API_KEY` / `GROQ_API_KEY` | Optional | Enhanced LLM synthesis in AI Farming Assistant (ICAR RAG works offline too) | Google AI Studio / Groq Console |
| `FAST2SMS_API_KEY` | Optional (Currently Blocked) | Transactional SMS alerts (requires Fast2SMS commercial recharge + DLT) | Fast2SMS Dashboard |
| `ADMIN_BOOTSTRAP_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Optional | Internal system maintenance admin bootstrap (not a public login role) | Owner-generated strong secrets |

### C. Deployment Platform Prerequisites (Observed in Phase 1)
1. **GitHub Remote:** `git remote -v` is currently empty — Render Blueprint (`render.yaml`) and Vercel Git integration deploy directly from a GitHub repository (private or public).
2. **MongoDB Atlas Network Access:** Ensure Atlas Network Access allows Render outbound connections (or `0.0.0.0/0` with strong SCRAM-SHA-256 credentials).
3. **Render Disk Persistence Note:** Render Free tier has an ephemeral local filesystem (uploaded Research Lab `.joblib` files reset on redeploy/sleep, whereas MongoDB Atlas records and Cloudinary images persist permanently).

---

## 4. Estimated Monthly Cost & Free-Tier Limitations

| Service | Free Tier (`$0/mo`) | Recommended Production Tier (`~$7–$27/mo`) | Key Trade-Offs |
|---|---|---|---|
| **Vercel (Frontend)** | **\$0 / month** (Hobby: 100 GB bandwidth, global CDN, automatic HTTPS) | \$20 / month (Pro, only needed for commercial teams) | Hobby is fast & HTTPS-enabled immediately |
| **Render (FastAPI + AI/ML)** | **\$0 / month** (512 MB RAM, 0.1 CPU, spins down after 15 min idle → ~30–50s cold start) | **\$7 / month** (Starter: 512 MB RAM, always-on, zero cold start) + optional \$0.25/GB persistent disk | 512 MB RAM fits scikit-learn + Pillow + NumPy comfortably (~180–260 MB RSS); Starter eliminates cold-start timeouts |
| **MongoDB Atlas** | **\$0 / month** (M0 512 MB existing cluster) | \$9 / month (Flex/M2) when scaling beyond 512 MB | Existing production database preserved with zero migration cost |
| **Cloudinary** | **\$0 / month** (25 credits/mo free tier) | Pay-as-you-go | Essential for persisting uploaded crop photos on Render |
| **Total** | **\$0 / month** (with cold starts) | **\$7 / month** (always-on Render Starter + Vercel Hobby + Atlas M0) | Best reliability-to-cost ratio for live Farmer pilot |
