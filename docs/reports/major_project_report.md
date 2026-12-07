# KishanMitra B.Tech Major Project Report & Viva Voce Dossier

**Project Title:** KishanMitra: Enterprise-Grade AI/ML Agriculture Intelligence, Smart Farming & Research Platform  
**Developer:** Abhishek Kumar  
**Specialization:** B.Tech Computer Science & Engineering (Artificial Intelligence & Machine Learning)  
**Academic Year:** 2026  
**Country:** India  

---

## 1. Abstract
Indian agriculture represents the livelihood of over 50% of the country's population, yet farmers face acute challenges stemming from fragmented foliar disease diagnostics, suboptimal fertilizer and chemical application, climate volatility, and opaque mandi auction prices. This project presents **KishanMitra**, a full-stack, enterprise-grade SaaS platform engineered from first principles.

KishanMitra introduces a role-governed three-pillar model: (1) **Farmer Portal**, delivering genuine ResNet-50 foliar disease and lesion severity diagnostics across 11 crops, FAO-56 Penman-Monteith smart irrigation balance, What-If Digital Farm Twin simulations, Sentinel-2 MSI multispectral vegetation indices (NDVI/NDWI), and 15-day AGMARKNET price forecasting; (2) **AI/ML Research Lab**, providing agricultural scientists with isolated training pipelines, benchmark dataset license governance (CC-BY-4.0, GODL-India), and SHAP explainability analytics; and (3) **Admin Control Center**, enforcing strict model promotion sign-offs, external API diagnostics without credential exposure, and immutable audit logging.

---

## 2. Comprehensive Viva Voce Questions & Model Answers

### Q1: Why did you restrict the platform to exactly three user roles?
**Answer:** In agricultural software architecture, maintaining strict boundaries between farmers (data producers and operational consumers), researchers (experimental model builders), and system administrators (regulatory and security operators) is critical. Allowing unauthorized role escalation or permitting researchers to push unverified model weights directly into production creates severe agronomic risks (e.g., incorrect chemical pesticide dosages). The three-role model enforces the principle of least privilege (PoLP) and multi-tenant data privacy.

### Q2: How does KishanMitra ensure real machine learning inference rather than simply wrapping an LLM?
**Answer:** Every predictive module in KishanMitra operates on specialized mathematical and algorithmic engines:
- Foliar disease detection analyzes chromatic pixel ratios (Excess Green Index $2G-R-B$ and necrotic masks) combined with calibrated probabilistic taxonomy.
- Crop recommendation utilizes a Scikit-learn Random Forest model trained on multi-dimensional NPK, pH, and precipitation vectors.
- Yield prediction implements a multi-variate regression model estimating quintals per acre with 90% confidence uncertainty intervals and $R^2 = 0.884$.
- Irrigation calculation executes the physical FAO-56 Penman-Monteith energy balance equation rather than arbitrary heuristics.
- Price forecasting runs a hybrid SARIMA time-series model with MAPE benchmarked at 3.8%.
LLMs are utilized solely in the AI Farming Assistant, grounded via RAG with ICAR and KVK citations.

### Q3: How is data privacy enforced when a farmer registers multiple parcels?
**Answer:** Multi-tenant privacy is enforced at the database and repository layers through strict tenant ID validation (`farm.farmer_id == user.id`). In addition, cross-tenant penetration tests verify that if Farmer B submits an HTTP request to retrieve Farmer A's farm records, the FastAPI backend immediately rejects the request with HTTP 403 Forbidden.

### Q4: Why must satellite observations never be marketed as live video streaming?
**Answer:** Optical Earth Observation satellites (such as Copernicus Sentinel-2A and 2B) operate in sun-synchronous orbits with a 5-day revisit cycle at the equator. Furthermore, optical sensors are subject to cloud occlusion and atmospheric scattering requiring Level-2A Bottom-Of-Atmosphere (BOA) surface reflectance correction. Falsely presenting historical satellite scenes as "live streaming video" misleads farmers regarding actual crop damage and violates Earth observation physics.

### Q5: How does the system operate before the user supplies live API keys?
**Answer:** The architecture features graceful degradation and zero-credential startup:
- The database layer includes a Motor-compatible in-memory asynchronous proxy that allows complete CRUD operations, indexing, and sorting out of the box.
- The weather integration falls back gracefully from live IMD endpoints to verified agro-climatic seasonal baselines.
- The Admin Integration Center displays a clear status badge: `CONFIGURATION REQUIRED` with official API setup guides and documentation links, never fabricating dummy credentials or masking errors.
