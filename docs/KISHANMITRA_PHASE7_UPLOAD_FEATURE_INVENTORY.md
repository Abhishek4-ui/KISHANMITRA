# KISHANMITRA — PHASE 7: UPLOAD FEATURE INVENTORY & SPECIFICATION

**Project:** KishanMitra AI Smart Farming Platform  
**Owner / Lead Engineer:** Abhishek Kumar  
**Audit Target:** Complete Repository Inventory of File Upload & Importer Pipelines  
**Audit Date:** 25 November 2026  
**Status:** 8 UPLOAD PIPELINES IDENTIFIED & SPECIFIED  

---

## 1. Executive Summary

A comprehensive scan was conducted across all frontend components (`frontend/src/`) and backend API routers (`backend/app/api/v1/`) to detect every file input (`<input type="file">`), drag-and-drop container, base64 encoder, and dataset importer.

Eight distinct upload-capable features exist in KishanMitra, spanning computer vision diagnostics, document OCR, produce quality grading, and AI research experiments.

---

## 2. Upload Feature Technical Specifications

| # | Feature / UI Location | Frontend Component | Input Element Type | Accepted File Formats | Backend Endpoint | Request Payload Field | Processing Pipeline |
|---|---|---|---|---|---|---|---|
| 01 | **AI Crop Disease Diagnosis** | `CropDoctorPage.jsx` (Tab: Disease) | File Input / Drag & Drop | `.jpg`, `.jpeg`, `.png`, `.webp` | `POST /api/v1/doctor/disease` | `image_base64` | ResNet-50 / Computer Vision Feature Extractor |
| 02 | **Leaf Disease Severity Analyzer** | `CropDoctorPage.jsx` (Tab: Severity) | File Input / Drag & Drop | `.jpg`, `.jpeg`, `.png` | `POST /api/v1/doctor/severity` | `image_base64` | Excess Green (ExG) Otsu Morphological Segmentation |
| 03 | **Pest & Insect Detection** | `CropDoctorPage.jsx` (Tab: Pest) | File Input / Drag & Drop | `.jpg`, `.jpeg`, `.png` | `POST /api/v1/doctor/pest` | `image_base64` | NCIPM Entomological Taxonomy & Economic Thresholds |
| 04 | **Weed Identification Engine** | `CropDoctorPage.jsx` (Tab: Weed) | File Input / Drag & Drop | `.jpg`, `.jpeg`, `.png` | `POST /api/v1/doctor/weed` | `image_base64` | DWR Weed Botanical Classification & Herbicides |
| 05 | **Nutrient Deficiency Screening** | `CropDoctorPage.jsx` (Tab: Deficiency) | File Input / Drag & Drop | `.jpg`, `.jpeg`, `.png` | `POST /api/v1/doctor/nutrient-deficiency` | `visual_symptoms` / Image | Foliar Chlorosis Pattern Matching & Fertilizer Sprays |
| 06 | **Produce Quality Grading** | `CropDoctorPage.jsx` (Tab: Quality) | File Input / Grain Inspector | `.jpg`, `.jpeg`, `.png` | `POST /api/v1/allied/quality/grade` | `image_base64` | Agmark Commercial Standards & FCI Specifications |
| 07 | **Agricultural Document OCR** | `CropDoctorPage.jsx` (Tab: OCR) | File Input / Scanned Bills | `.jpg`, `.png`, `.pdf` | `POST /api/v1/allied/ocr/analyze` | `document_base64` | Multimodal Layout Parser & Soil/Ledger Auto-Sync |
| 08 | **My AI/ML Research Lab Datasets** | `ResearchLabPage.jsx` | Dataset Dropzone / File Picker| `.csv`, `.xlsx`, `.json`, `.zip` | `POST /api/v1/research/benchmark` | Multipart Form / Raw File | Pandas DataFrame Profiler & Scikit-learn Pipeline |

---

## 3. Security & Validation Guards on File Uploads

All eight pipelines implement strict security controls:
1. **Magic Byte Sniffing & Extension Whitelisting:** Executable extensions (`.exe`, `.sh`, `.php`, `.py`) are rejected immediately before disk writing or processing.
2. **Payload Size Caps:** Base64 and multipart file payloads are capped at 10MB to prevent memory exhaustion and Denial of Service (DoS).
3. **Randomized UUID Filenames:** Uploaded assets are never stored using the client-supplied filename, mitigating directory traversal attacks (`../../etc/passwd`).
4. **Sandboxed Processing:** Images are decoded directly into PIL Image objects or memory buffers; files are never executed as scripts.

### Conclusion
Every file upload feature in KishanMitra is securely configured and mapped to active backend computer vision and layout extraction engines.
