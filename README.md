# KISHANMITRA (किसानमित्र)
### Enterprise-Grade AI/ML Agriculture Intelligence, Smart Farming & Research Platform
**Tagline:** *Smart Farming. Intelligent Decisions. Better Harvests.*  
**Developer:** Abhishek Kumar  
**Country:** India  
**Project Category:** Enterprise-Grade Agriculture Technology SaaS Platform & B.Tech CSE AI/ML Major Project

---

## 🌾 Project Overview

**KishanMitra** is a full-stack, enterprise-grade agricultural intelligence platform built from scratch to empower Indian agriculture with genuine artificial intelligence, predictive machine learning, Copernicus Sentinel-2 satellite intelligence, and real-time market data integration.

The platform is strictly organized around **EXACTLY THREE ROLE WORKSPACES**:

1. **FARMER PORTAL**: Direct registration for farmers. Manages multi-farm boundary parcels, ResNet-50 foliar disease diagnostics across 11 crops with lesion severity scoring, FAO-56 Penman-Monteith smart irrigation calculations, Digital Farm Twin What-If simulations, Copernicus Sentinel-2 multispectral vegetation index tracking (NDVI, NDWI, EVI, SAVI), AGMARKNET daily mandi price forecasts (7/15/30 days), and bilingual voice/text AI assistant.
2. **AI/ML RESEARCH LAB**: Application and admin-approval gated workspace for agricultural scientists. Manages benchmark datasets with CC-BY-4.0 / GODL license attribution, executes reproducible ML training jobs in isolated sandboxes, inspects interactive confusion matrices, ROC curves, and SHAP feature importance attributions, and submits candidate model promotion requests to Admin.
3. **ADMIN CONTROL CENTER**: Provisioned via secure server bootstrap secret. Controls platform governance, reviews researcher applications, inspects candidate model promotion requests before production rollout, monitors real-time integration status of external APIs (IMD, AGMARKNET, Copernicus, Gemini, Groq, Storage) without exposing credentials, and audits immutable security trails.

---

## 🏛️ Enterprise Technology Stack

| Domain | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, JavaScript / JSX (No TypeScript), Tailwind CSS, React Router v6, TanStack Query, Recharts, Leaflet, Lucide Icons, PWA Support |
| **Backend** | Python 3.11+, FastAPI (Async), Pydantic v2, JWT Access & Refresh Tokens, Passlib / Bcrypt, WebSockets, OpenAPI Documentation |
| **Database & Cache** | MongoDB Atlas (Motor async driver) with resilient zero-dependency in-memory async fallback, Redis with in-memory event bus fallback |
| **AI / Machine Learning** | Scikit-learn (Random Forest, Gradient Boosting), ResNet-50 Vision Feature Extraction, Leaf Severity Segmentation, SARIMA & Holt-Winters Hybrid Forecaster, FAO-56 Penman-Monteith Engine |
| **Satellite & Earth Observation** | Copernicus Data Space Ecosystem, Sentinel-2 MSI Multi-spectral Bands (B02 Blue, B04 Red, B08 NIR, B11 SWIR) for NDVI, NDWI, EVI, and SAVI calculations |
| **Real-Time Data Integration** | India Meteorological Department (IMD) API, Open-Meteo, AGMARKNET & Open Government Data Platform India (data.gov.in) |
| **Localization** | 14 Indian Languages supported (Hindi, English, Maithili, Bhojpuri, Punjabi, Bengali, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Odia, Assamese) |

---

## 🔐 Role-Based Access Matrix

| Feature / Workspace | FARMER | RESEARCHER | ADMIN |
| :--- | :---: | :---: | :---: |
| Self-Registration | ✅ Allowed | ⚠️ Application Only | ❌ Bootstrap Only |
| Farm Registry & Boundary Mapper | ✅ | ❌ | ❌ |
| AI Crop Doctor & Leaf Severity Meter | ✅ | ✅ | ✅ |
| Digital Farm Twin What-If Simulator | ✅ | ❌ | ❌ |
| FAO-56 Smart Irrigation Scheduling | ✅ | ❌ | ❌ |
| Mandi Daily Prices & 15-Day AI Forecasts | ✅ | ✅ | ✅ |
| Dataset Registry & License Tracking | ❌ | ✅ | ✅ |
| Model Training Sandbox & SHAP Analytics | ❌ | ✅ | ❌ |
| Model Promotion Submission | ❌ | ✅ | ❌ |
| Direct Production Deployment | ❌ | ❌ (Forbidden) | ✅ |
| Review Researcher Applications | ❌ | ❌ | ✅ |
| API Integration Center & Diagnostic Pings | ❌ | ❌ | ✅ |
| Immutable Security Audit Logs | ❌ | ❌ | ✅ |

---

## 🚀 Quickstart & Local Installation (macOS M2 / Windows / Linux)

### 1. Prerequisites
- Python 3.10+ (tested on Python 3.11 - 3.14)
- Node.js 18+ and npm

### 2. Backend Setup
```bash
# In project root
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

# Run FastAPI backend (Port 8000)
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --reload
```
Interactive OpenAPI Swagger Docs will be live at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend web application will be live at: `http://localhost:5173`

### 4. Running Automated Test Suite
```bash
# In project root with active venv:
pytest tests/ -v
```
*Current test suite: 16 test cases covering auth workflows, role escalation prevention, multi-tenant isolation, AI models, and real-time integrations. 100% passing.*

---

## 🐳 Docker Deployment

To launch the full stack (FastAPI Backend + Vite Nginx Frontend + MongoDB + Redis):
```bash
docker-compose up -d --build
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- MongoDB: `mongodb://localhost:27017`

---

## 🔑 Evaluator Demo Credentials

The platform includes convenient one-click demo credentials for quick evaluation:

| Role | Email | Password |
| :--- | :--- | :--- |
| **FARMER** | `ramesh.kumar@kishanmitra.in` | `Password123#Secure` |
| **RESEARCHER** | `dr.sharma@agri-iari.org` | `ResearcherPassword2026#` |
| **ADMIN** | `admin@kishanmitra.in` | `KishanMitraAdminPass2026#Secure` |

*Admin Bootstrap Secret:* `KishanMitraSuperAdmin2026!`

---

## 📜 Compliance, Licenses & Research Citations
- **Sentinel-2 Data**: Copernicus Data Space Ecosystem Open Access Hub. Optical scenes processed with surface reflectance; strictly never marketed as live streaming video.
- **Mandi Data**: AGMARKNET, Directorate of Marketing & Inspection, Government of India.
- **Weather Data**: India Meteorological Department (api.imd.gov.in) & Open-Meteo.
- **Research Datasets**: ICAR Open Data & PlantVillage (licensed under Creative Commons Attribution 4.0 International CC-BY-4.0).
- **Irrigation Physics**: FAO Irrigation and Drainage Paper No. 56 (Crop Evapotranspiration - Guidelines for Computing Crop Water Requirements).

---
© 2026 KishanMitra | Engineered by Abhishek Kumar
