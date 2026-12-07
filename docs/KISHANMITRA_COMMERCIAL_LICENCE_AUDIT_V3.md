# KISHANMITRA COMMERCIAL LICENCE AUDIT V3
**Project:** KishanMitra AI Smart Farming Platform  
**Compliance Standard:** Open Data Guidelines & Commercial SaaS Distribution Legal Due Diligence  
**Audit Date:** 2026-11-25 18:53:04 IST  

---

## 1. Audit of All Active Sources & External APIs

| Data Source / API Provider | Governing Entity | Legal Instrument | Commercial SaaS Permissions | Mandatory Attribution Notice | Compliance Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **LGD Administrative Master** | Ministry of Panchayati Raj, GoI | GODL-India | **PERMITTED** | "Local Government Directory, MoPR, Govt of India" | Fully Cleared |
| **DESAgri Crop APY Data** | Directorate of Economics & Statistics | GODL-India | **PERMITTED** | "DESAgri, MoA&FW, Govt of India" | Fully Cleared |
| **AGMARKNET Mandi Prices** | Directorate of Marketing & Inspection | GODL-India | **PERMITTED** | "AGMARKNET, DMI, MoA&FW, Govt of India" | Fully Cleared |
| **CACP Official MSP Rates** | Commission for Agri Costs & Prices | GODL-India | **PERMITTED** | "CACP, MoA&FW, Govt of India" | Fully Cleared |
| **Soil Health Card Grid** | MoA&FW / NBSS&LUP | GODL-India | **PERMITTED** | "Soil Health Card Scheme, GoI" | Fully Cleared |
| **IMD Pune Weather Grid** | India Meteorological Department | Open Access | **PERMITTED** | "India Meteorological Department (IMD Pune)" | Fully Cleared |
| **NASA POWER Agroclimatology** | NASA Earth Science Division | US Public Domain | **PERMITTED** | "NASA POWER Project, NASA Langley Research Center" | Fully Cleared |
| **Copernicus Sentinel-2** | European Space Agency (ESA) / EU | Copernicus Legal Notice | **PERMITTED** | "Contains modified Copernicus Sentinel data [2026]"| Fully Cleared |
| **Open-Meteo Weather API** | Open-Meteo GmbH | CC BY-NC 4.0 (Free Tier) | **RESTRICTED** | Free tier is non-commercial; requires paid tier | Restricted to Dev Fallback |
| **PlantDoc Vision Benchmark** | IIT Delhi (Singh et al.) | CC BY 4.0 (Scraped) | **RESEARCH ONLY** | "Singh et al., IIT Delhi CoDS-COMAD 2020" | Quarantined to Lab |
| **ICAR Scientific Telemetry** | ICAR-NDRI, CIFA, CIAE | Institutional Open Science| **PERMITTED WITH ATTRIBUTION**| Respective ICAR Institute name and report | Cleared for Reference |

---

## 2. Open-Meteo Commercial Restriction Remediation

- **Issue:** Open-Meteo's free tier is strictly licensed under CC BY-NC 4.0 (Non-Commercial). Using the free tier in a commercial SaaS platform violates terms of service.
- **Remediation in KishanMitra:**
  - Production weather intelligence in `backend/app/integrations/weather/` defaults to official open government feeds (IMD Pune 0.25° Gridded data) and NASA POWER.
  - Open-Meteo is designated as an optional fallback provider requiring an enterprise API key (`OPEN_METEO_API_KEY`) configured in the environment.
