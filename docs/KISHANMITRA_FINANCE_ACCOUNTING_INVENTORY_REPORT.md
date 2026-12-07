# KISHANMITRA: AGRI FINANCE, ACCOUNTING & INVENTORY MANAGEMENT REPORT

**Author:** Abhishek Kumar  
**Modules Covered:** Module 33 (Farm Profit Calculator), Module 34 (Accounting & Inventory), Module 43 (Agri Finance Assistant)  
**Role Enforced:** Strictly ONE Public Role — `FARMER`  

---

## 1. Farm Inventory & Automatic Ledger Synchronization

### 1.1 Dual-Entry Prevention Architecture
When a farmer records a stock adjustment in KishanMitra, the system automatically synchronizes the physical inventory stock with the financial cashbook:
- **`STOCK_IN` (Procurement):** Adds physical quantity to `farm_inventory` and automatically writes an `EXPENSE` transaction to `farm_transactions` when `unit_cost_inr > 0`.
- **`STOCK_OUT` (Field Application):** Decrements physical quantity from `farm_inventory` without duplicating cash outflow (since it was already expensed upon procurement).

```
   [Farmer Logs Inventory Purchase]
   (Item: NPK 19:19:19, Qty: 5 Bags, Cost: Rs. 1,200/Bag)
                    │
                    ▼
   [POST /api/v1/allied/inventory/stock-adjustment]
                    │
           ┌────────┴────────┐
           ▼                 ▼
   [Physical Stock]   [Cashbook Expense]
   +5 Bags in Shed    -Rs. 6,000 in Ledger
   (farm_inventory)   (farm_transactions)
```

### 1.2 Reorder Level Warnings
Every inventory item tracks `reorder_level`. When `current_stock_quantity <= reorder_level`, an in-app `LOW STOCK` badge is displayed, and an alert is dispatched through the notification drawer.

---

## 2. Agriculture Finance & KCC Loan Calculator

### 2.1 Loan EMI & 3% Prompt Repayment Subvention
Under the Government of India Interest Subvention Scheme (ISS), farmers availing Kisan Credit Card (KCC) crop loans up to Rs. 3,00,000 receive a 3% prompt repayment subvention, reducing the effective interest rate from 7% to 4% p.a.

The reducing balance monthly installment formula:
$$\text{EMI} = \frac{P \cdot r \cdot (1 + r)^N}{(1 + r)^N - 1}$$
Where:
- $P$ = Principal loan amount
- $r$ = Monthly interest rate ($\frac{\text{Annual Rate}}{12 \times 100}$)
- $N$ = Loan tenure in months

**Verified Calculator Outputs (Rs. 3,00,000 for 12 Months):**
- **Base Rate (7.0% p.a.):** Monthly EMI = Rs. 25,959.00 | Total Interest = Rs. 11,508.00
- **Subvented Rate (4.0% p.a.):** Monthly EMI = Rs. 25,544.00 | Total Interest = Rs. 6,528.00
- **Farmer Subvention Benefit:** **Rs. 4,980.00 direct interest savings**

---

## 3. District Scale of Finance (SOF) Working Capital

### 3.1 DLTC Methodology
Scale of Finance benchmarks are determined by the District Level Technical Committee (DLTC) and approved by State Level Bankers' Committee (SLBC):
$$\text{Total Recommended KCC Limit} = \text{Crop Cultivation Cost} + \text{Post-Harvest Consumption (10\%)} + \text{Farm Asset Maintenance (20\%)}$$

**Verified Benchmarks per Acre:**
- **Cotton:** Rs. 36,000 base $\to$ Rs. 46,800 total working capital per acre.
- **Paddy:** Rs. 33,000 base $\to$ Rs. 42,900 total working capital per acre.
- **Wheat:** Rs. 28,500 base $\to$ Rs. 37,050 total working capital per acre.
- **Sugarcane:** Rs. 52,000 base $\to$ Rs. 67,600 total working capital per acre.

For 4.0 acres of Cotton, the platform calculates a recommended collateral-free KCC working capital limit of **Rs. 1,87,200.00**, aligning with RBI norms.

---

## 4. Curated Government Schemes Directory
Direct verified links and eligibility criteria are provided for:
1. **Kisan Credit Card (KCC):** 4% interest crop credit up to Rs. 3 Lakh.
2. **Agriculture Infrastructure Fund (AIF):** 3% interest subvention for post-harvest assets up to Rs. 2 Crore.
3. **SMAM Mechanization Subsidy:** 40% to 50% capital subsidy on farm machinery.
4. **PM-KUSUM Solar Irrigation:** 60% combined central and state solar pump subsidy.
5. **PMKSY-PDMC Micro-Irrigation:** 55% drip/sprinkler subsidy for small and marginal landholders.
