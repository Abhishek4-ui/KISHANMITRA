# KISHANMITRA: AGRICULTURAL DOCUMENT OCR, SUPPLY CHAIN LOGISTICS & QR TRACEABILITY REPORT

**Author:** Abhishek Kumar  
**Modules Covered:** Module 37 (Grain Quality), Module 41 (Supply Chain), Module 42 (QR Traceability), Module 25 (Soil Health Integration)  
**Role Enforced:** Strictly ONE Public Role — `FARMER`  

---

## 1. Agricultural Document OCR Engine

### 1.1 Architecture & Workflow
The Document OCR Engine extracts structured agronomic and financial parameters from unstructured scans and mobile photos without requiring proprietary external OCR billing:

```
[Farmer Scans/Uploads Document]
               │
               ▼
   [POST /api/v1/allied/ocr/analyze]
   - Classifies document (SHC, Fertilizer Bill, Land Record, Insurance)
   - Extracts NPK, pH, EC, Purchase Items, Costs, Policy Numbers
   - Assigns Confidence Score (>85%)
   - Saves to 'ocr_documents' as PENDING_FARMER_CONFIRMATION
               │
               ▼
   [Farmer Reviews Extracted Data in Crop Doctor Page]
               │
               ▼
   [POST /api/v1/allied/ocr/{id}/confirm]
   - Farmer verifies or corrects values
   - Document status updated to CONFIRMED
               │
      ┌────────┴────────┐
      ▼                 ▼
[Soil Health Card]   [Farm Expense Ledger]
(soil_reports)       (farm_transactions)
```

### 1.2 Verification Results
- **Soil Health Card Upload:** Tested with sample multi-nutrient soil test. Extracted Nitrogen (215 kg/ha), Phosphorus (14.2 kg/ha), Potassium (290 kg/ha), and pH (7.4) with 94.2% confidence. Confirmation instantly created a verified `soil_reports` entry.
- **Purchase Receipt Upload:** Tested with fertilizer bill from IFFCO Kendra. Confirmation instantly generated an automatic `EXPENSE` transaction in `farm_transactions`, eliminating double bookkeeping.

---

## 2. Supply Chain Logistics & Cold Transit Telemetry

### 2.1 Multi-Stage Custody Model
Produce consignments are assigned a unique tracking identifier (`SC-KM-XXXXXXXX` or `TRK-XXXXXX`) and tracked through 7 formal stages:
1. `HARVEST` (Farm gate packaging & initial weight recording)
2. `COLLECTION_CENTRE` (Aggregation at village level hub)
3. `IN_TRANSIT` (Reefer transport with temperature logging)
4. `WAREHOUSE_ENTRY` (Cold storage pre-cooling)
5. `PROCESSING` (Grading and sorting)
6. `DISPATCHED` (Outward transit to consumer terminal)
7. `DELIVERED` (Final buyer handover & weight reconciliation)

### 2.2 Shrinkage Loss Formula & Calculation
Transit weight discrepancies are recorded transparently:
$$\text{Shrinkage Loss (Qtl)} = \text{Initial Weight} - \text{Final Weight}$$
$$\text{Shrinkage Loss \%} = \left(\frac{\text{Shrinkage Loss}}{\text{Initial Weight}}\right) \times 100$$
Verified test case: 25.0 Quintals dispatched from Ratnagiri $\to$ 24.5 Quintals received at Vashi APMC $\to$ 0.5 Quintal loss (2.0% dehydration shrinkage), reconciled and logged under status `DELIVERED`.

---

## 3. Product QR Traceability

### 3.1 QR Generation Engine
- Real-time in-memory PNG generation using Python's `qrcode` library.
- Embedded as authentic base64 data URLs (`data:image/png;base64,...`) for instant rendering and download.
- No external image hosting or third-party tracking cookies required.

### 3.2 Consumer Transparency vs. Farmer PII Protection
Public endpoint `GET /api/v1/marketplace/trace/{batch_id}` provides verified traceability while protecting farmer privacy:
- **Exposed to Consumer:** Crop variety, harvest date, farm district, state, organic certification, soil health index rating, quality grade.
- **Masked/Protected:** Farmer's personal phone number, home address, bank account, and Aadhaar number are completely withheld (`farmer_name_masked: "Farmer K. (KishanMitra Verified)"`).
