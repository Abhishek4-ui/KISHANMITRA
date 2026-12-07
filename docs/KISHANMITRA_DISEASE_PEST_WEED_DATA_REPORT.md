# KISHANMITRA CROP HEALTH, VISION & IPM TAXONOMY REPORT
**Vision Benchmark:** IIT Delhi PlantDoc Outdoor Field Benchmark & ICAR Taxonomy  
**Licence:** Creative Commons Attribution 4.0 International (CC BY 4.0) — Fully Commercial Usable  
**On-Disk Images:** 76 Authentic Outdoor Field Images across 16 Classes  
**Taxonomy Databases:** Foliar Diseases, Insect Pests, and Weed Taxonomy  

---

## 1. Foliar Crop Disease Vision Benchmark
Field-verified outdoor images (distinguished from lab-isolated leaves) covering major Indian cash and food crops:
1. `rice_blast` (*Magnaporthe oryzae*)
2. `rice_bacterial_leaf_blight` (*Xanthomonas oryzae*)
3. `rice_healthy`
4. `wheat_leaf_rust` (*Puccinia triticina*)
5. `wheat_yellow_rust` (*Puccinia striiformis*)
6. `wheat_healthy`
7. `maize_common_rust` (*Puccinia sorghi*)
8. `maize_healthy`
9. `cotton_bacterial_blight` (*Xanthomonas citri pv. malvacearum*)
10. `cotton_healthy`
11. `potato_early_blight` (*Alternaria solani*)
12. `potato_late_blight` (*Phytophthora infestans*)
13. `potato_healthy`
14. `tomato_early_blight` (*Alternaria solani*)
15. `tomato_late_blight` (*Phytophthora infestans*)
16. `tomato_healthy`

---

## 2. Integrated Pest Management (IPM) Database
`data/raw/pest_detection/icar_pest_ipm_database.csv` provides ETL biological, cultural, and chemical threshold controls:
- **Rice Yellow Stem Borer** (*Scirpophaga incertulas*): ETL 1 egg mass/m² or 5% dead hearts.
- **Cotton Pink Bollworm** (*Pectinophora gossypiella*): ETL 8 moths/trap/night.
- **Fall Armyworm in Maize** (*Spodoptera frugiperda*): ETL 5-10% damaged plants.
- **Mustard Aphid** (*Lipaphis erysimi*): ETL 25-30 aphids/10 cm terminal shoot.

---

## 3. Weed Taxonomy Database
`data/raw/weed_detection/weed_taxonomy_database.csv` documents 12 aggressive invasive weeds (e.g. *Parthenium hysterophorus*, *Phalaris minor*, *Echinochloa colona*, *Cyperus rotundus*) with selective herbicide recommendations.
