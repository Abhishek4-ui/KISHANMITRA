# KISHANMITRA — COMMERCIAL LICENCE COMPLIANCE & LEGAL AUDIT V2

**Platform:** KishanMitra (AI-Powered Agriculture Intelligence & Smart Farming SaaS)  
**Lead Engineer:** Abhishek Kumar  
**Audit Standard:** Commercial SaaS Intellectual Property, Redistribution Freedom & Permissive Open Source Validation  
**Date of Audit:** 2026-11-25  

---

## 1. Executive Legal Compliance Matrix

To protect KishanMitra as an enterprise-grade commercial product, every acquired dataset and external API is audited individually.

| Dataset / API Resource | Authoritative Provider | License Type | Commercial SaaS Cleared? | Mandatory Legal Requirements & Conditions |
| :--- | :--- | :--- | :---: | :--- |
| **Government Datasets (DESAgri, AGMARKNET, Soil Health, ICAR)** | Ministry of Agriculture & Farmers Welfare, GoI | Government Open Data License - India (GODL) | **YES** | Mandatory attribution notice: *"Source: Ministry of Agriculture and Farmers Welfare under GODL-India"*. Data must not be altered misleadingly. |
| **Copernicus Sentinel-2 Satellite Telemetry** | European Space Agency (ESA) & CDSE | Copernicus Open Access Policy (EU Reg 1159/2013) | **YES** | Free, full, and open for commercial reuse. Mandatory attribution: *"Copernicus Sentinel data [2026] processed by KishanMitra"*. |
| **NASA POWER Agro-Meteorology** | NASA Langley Research Center | US Government Open Data (Public Domain) | **YES** | Completely unrestricted for commercial SaaS integration. Citation: *"NASA POWER Project"*. |
| **Open-Meteo Weather API** | Open-Meteo GmbH | CC BY 4.0 (Attribution) | **YES (With Conditions)** | **Important Commercial Clause:** Free tier permits up to 10,000 daily API calls with attribution (*"Weather data by Open-Meteo.com"*). Enterprise commercial SaaS exceeding 10,000 calls/day requires an Open-Meteo Commercial Plan or self-hosted container. |
| **PlantDoc Leaf Disease Benchmark** | Indian Institute of Technology (IIT) Delhi | CC BY 4.0 | **YES** | Permissive open benchmark. Images scraped from public web search results; attribution required: *"Singh et al., PlantDoc: A Dataset for Visual Plant Disease Detection"*. |
| **PlantVillage Dataset** | Penn State University / EPFL | CC BY-SA 3.0 / CC BY-NC-SA depending on mirror | **RESTRICTED / CONDITIONAL** | **Important:** The original PlantVillage dataset was published under CC BY-NC-SA (Non-Commercial). While some mirrors claim CC BY 4.0, using raw PlantVillage images in a direct commercial product carries legal exposure. KishanMitra uses PlantDoc and open ICAR field datasets for production. |
| **IP102 Pest Dataset** | Wu et al. (CVPR 2019) | Academic Non-Commercial Only | **NO — QUARANTINED** | **Strictly Quarantined:** Carries explicit clause: *"Academic research only. Commercial use requires prior written consent"*. Quarantined in `data/quarantine/licence_blocked/`. Replaced by ICAR-NCIPM open database. |
| **FAOSTAT Indicators** | Food & Agriculture Organization (UN) | CC BY-NC-SA 3.0 IGO (With Open Waiver) | **YES (Reporting & Benchmarking)** | Macro-economic agricultural indices and area statistics permitted for analytics and advisory reporting with attribution: *"FAOSTAT, Food and Agriculture Organization of the United Nations"*. |

---

## 2. In-Depth Legal Analysis of Sensitive Datasets

### A. PlantDoc vs. PlantVillage Commercial Exposure
1. **PlantVillage Limitations:**
   - Captured in 2015 under controlled laboratory lighting on colored cardboard backgrounds.
   - Dual licensing ambiguity: Many academic forks carry CC BY-NC-SA (ShareAlike Non-Commercial). Derivative models trained exclusively on CC BY-NC-SA data may inherit copyleft non-commercial restrictions.
   - Severe domain shift: Lab-trained models degrade significantly when exposed to outdoor sunlight, shadows, and soil backgrounds.
2. **PlantDoc Provenance:**
   - Released by IIT Delhi researchers under CC BY 4.0.
   - Explicitly designed for real-world agricultural field conditions with varied foliage and illumination.
   - Permissive CC BY 4.0 license legally permits commercial fine-tuning and SaaS distribution.

### B. Open-Meteo Free API Commercial Terms
- **Free Tier Policy:** Open-Meteo allows non-commercial and limited commercial usage for small-scale applications under 10,000 requests per day at no cost, provided attribution is displayed.
- **Enterprise SaaS Recommendation:** For national-scale deployment (>100,000 farmers), KishanMitra should either:
  1. Procure the Open-Meteo Commercial API plan, or
  2. Deploy Open-Meteo's open-source meteorological Docker image locally using NOAA GFS and ECMWF open model grids, completely removing third-party API dependencies.

### C. Indian Government Open Data (GODL-India) Compliance
- All datasets obtained from `data.gov.in`, `agmarknet.gov.in`, and `desagri.gov.in` comply with the National Data Sharing and Accessibility Policy (NDSAP).
- KishanMitra preserves original units, timestamps, APMC market identifiers, and state reporting codes without falsification.
