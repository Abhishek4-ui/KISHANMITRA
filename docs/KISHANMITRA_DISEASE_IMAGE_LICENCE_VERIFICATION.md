# KISHANMITRA DISEASE IMAGE LICENCE & COMMERCIAL VIABILITY AUDIT
**Project:** KishanMitra AI Smart Farming Platform  
**Lead Engineer:** Abhishek Kumar  
**Audit Standard:** Intellectual Property, Copyright & Commercial SaaS Due Diligence  
**Audit Date:** 2026-11-25 18:53:04 IST  

---

## 1. Reconciliation of Image & Class Counts

- **Discrepancy in Previous Reports:**
  - Audit V1 reported 76 images across 16 classes.
  - Audit V2 reported 76 images across 12 classes.
- **Physical Ground Truth Established by Audit V3:**
  - `data/raw/crop_disease/` contains exactly **16 subdirectories** holding **76 images**.
  - `data/raw/crop_disease/icar_crop_disease_taxonomy.json` contains **12 textual disease descriptions**.
  - The previous report confused the 12 JSON taxonomy records with the 16 visual image folders.
  - The correct distribution is **76 images across 16 classes** (6 healthy classes, 10 foliar disease classes).

---

## 2. Intellectual Property & Commercial Risk Assessment

### PlantDoc Benchmark Origin (Singh et al., IIT Delhi, 2020)
- The PlantDoc benchmark repository is hosted on GitHub under a repository-level **Creative Commons Attribution 4.0 International (CC BY 4.0)** license.
- **Critical Legal Caveat:** The images in PlantDoc were acquired via automated web scraping from Google Images and Flickr. While the benchmark dataset compilation and annotations are licensed under CC BY 4.0, individual scraped images were not accompanied by individual copyright assignments from the original photographers.
- **Legal Principle:** Repository-level CC BY licensing does NOT extinguish the copyright of third-party original photographers.

### Operational Classification:
1. **Current Status in KishanMitra:** **RESEARCH BENCHMARK ONLY**.
2. **Commercial SaaS Deployment:** The 76 images may be used for internal laboratory benchmarking and algorithm testing, but CANNOT be claimed as cleared for unrestricted commercial image redistribution.
3. **Model Readiness:** 76 images (4 to 5 images per class) are insufficient to train an enterprise production deep-learning foliar disease classifier. The deep-learning disease classifier in `ai_engine/` is currently a functional research prototype. Full commercial deployment requires thousands of verified, in-field photographs licensed directly from ICAR or agricultural universities.
