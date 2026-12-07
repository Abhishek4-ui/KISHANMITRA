# KISHANMITRA: REPORTS & ANALYTICS, NOTIFICATIONS & PROFILE SETTINGS REPORT

**Author:** Abhishek Kumar  
**Modules Covered:** Module 47 (Reports & Analytics), Module 48 (Notifications & Reminders), Module 50 (Profile & Settings)  
**Role Enforced:** Strictly ONE Public Role — `FARMER`  

---

## 1. Reports & Analytics Engine (Module 47)

### 1.1 Farm Performance Aggregator
The `GET /api/v1/reports/farm-performance` endpoint aggregates actual farmer transactions, inventories, and farm parcels into a unified operational score:
- **Financial KPIs:** Gross revenue, operational expenditure, net farm profit, profit margin percentage, and net profit per acre.
- **Inventory Status:** Total items in stock, cumulative inventory valuation in INR, and count of low-stock reorder warnings.
- **Agronomic Quality:** Soil health rating, irrigation water efficiency percentage, and satellite NDVI vigor.

### 1.2 Dynamic CSV Export
Farmers can download raw CSV datasets via `GET /api/v1/reports/export/csv`:
- `dataset_type=FINANCE_LEDGER`: Streams dates, transaction types (INCOME/EXPENSE), categories, descriptions, amounts, and payment modes.
- `dataset_type=INVENTORY_STOCK`: Streams item names, categories, quantities, units, unit purchase costs, valuations, and storage locations.
- `dataset_type=HARVEST`: Streams crop varieties, seasons, acreages, harvest dates, and total quintals produced.

### 1.3 Bank-Grade Printable Executive Summary
The printable summary endpoint (`GET /api/v1/reports/export/summary`) produces a structured audit summary designed for submission to regional rural banks (for KCC loan sanctioning) and insurance surveyors (for PMFBY claim appraisal).

---

## 2. Notifications & Reminders Center (Module 48)

### 2.1 Persistent MongoDB Storage
All notifications and reminders are persisted in the `notifications` collection under the farmer's tenant ID:
- **Unread Counter Badge:** Live red pill on Navbar bell icon displaying count of unread alerts.
- **Quick Status Toggle:** `PUT /notifications/{id}/read` and `PUT /notifications/read-all` allow single-click state updates.
- **Custom Reminder Scheduler:** `POST /notifications/reminders` enables scheduling agricultural tasks (e.g., drip fertigation, booster vaccinations, loan repayment due dates) with customizable severity levels.

### 2.2 Quiet Hours Configuration
To avoid disturbing farmers during rest hours:
- Farmers can configure `quiet_hours_start` (default `22:00`) and `quiet_hours_end` (default `06:00`).
- Non-critical notifications and informational alerts are silenced during quiet hours, while emergency weather and frost warnings retain override priority.

---

## 3. Farmer Profile, Settings & Data Sovereignty (Module 50)

### 3.1 Unit Preferences & Localization
Farmers can configure their regional measurement standards:
- **Land Area:** Acre, Bigha, Hectare, Guntha
- **Produce Weight:** Quintal (qtl), Kilogram (kg), Metric Ton (MT)
- **Temperature:** Celsius (°C), Fahrenheit (°F)
- **Currency:** Indian Rupee (₹)

### 3.2 Data Sovereignty & Portability
- **Complete Personal Export:** `GET /api/v1/auth/me/export` packages all user data into a single downloadable JSON archive containing user profile, farm geometries, transaction cashbook, crop cycles, and document OCR records.
- **Permanent Account Purge:** `DELETE /api/v1/auth/me` completely purges user profile and farm records from MongoDB while maintaining an immutable audit log entry (`ACCOUNT_PURGED`) in compliance with data privacy standards.
