# KISHANMITRA: AI FARM PLANNER & MARKET SELLING ADVISOR REPORT

**Author:** Abhishek Kumar  
**Modules Covered:** Module 10 (Yield & Planner), Module 23 (Market Selling Advisor), Module 24 (Digital Farm Twin)  
**Role Enforced:** Strictly ONE Public Role — `FARMER`  

---

## 1. Persistent AI Farm Planner

### 1.1 Generation & Persistence Workflow
The AI Farm Planner generates a full season agronomic schedule tailored to the farmer's crop, acreage, and sowing date:
- **Phase Breakdown:**
  - *Phase 1 (DAS -10 to 0):* Deep summer plowing, FYM application, basal DAP/MOP/Zinc fertilization.
  - *Phase 2 (DAS 20 to 25):* Crown Root Initiation (CRI) critical first irrigation, 1st split Urea top-dressing.
  - *Phase 3 (DAS 40 to 60):* Active tillering, 2nd split Urea, selective weed control.
  - *Phase 4 (DAS 75 to 90):* Booting and heading irrigation, potassium nitrate foliar spray.
  - *Phase 5 (DAS 115 to 135):* Physiological maturity, grain hardening, combine harvesting.
- **MongoDB Persistence:** All generated plans are saved to `farm_plans` with unique `plan_id` and individual `task_id` items.
- **Task Interaction:** Farmers can update task progress (`PENDING` $\to$ `IN_PROGRESS` $\to$ `COMPLETED`) via `PUT /api/v1/intelligence/farm-planner/tasks/{id}`, which records an activity entry in `farm_activities`.

---

## 2. Market Selling Advisor & Spatial Net-Realization

### 2.1 Multi-Mandi Transportation Deduction
Traditional mandi aggregators display nominal modal prices without accounting for transportation costs, leading farmers to make suboptimal hauling choices.

The Market Selling Advisor calculates **Net Realization**:
$$\text{Net Realization (Rs/Qtl)} = \text{Mandi Modal Price} - \text{Freight Hauling Cost} - \text{APMC Cess \& Handling}$$

**Verified Multi-Mandi Comparison (Wheat @ 60 Qtl):**
1. **Local Wardha APMC (12 km):** Modal = Rs. 2,380 $\to$ Freight = Rs. 35 $\to$ Net = **Rs. 2,327.00/Qtl**
2. **Kurukshetra Grain Market (42 km):** Modal = Rs. 2,470 $\to$ Freight = Rs. 75 $\to$ Net = **Rs. 2,377.00/Qtl (Optimal Recommendation)**
3. **Ambala Cantt APMC (85 km):** Modal = Rs. 2,520 $\to$ Freight = Rs. 130 $\to$ Net = **Rs. 2,370.00/Qtl**

Despite Ambala having a higher nominal modal price (Rs. 2,520 vs Rs. 2,470), Kurukshetra delivers a higher net return (+Rs. 7/Qtl) due to lower transport freight.

### 2.2 Temporal Holding vs Immediate Sale
The temporal holding algorithm computes whether warehousing produce will generate net profit after paying monthly storage fees:
$$\text{Delayed Revenue} = \left[\text{Quantity} \times \left(\text{Peak Forecast} - \text{Transport} - \text{Cess}\right)\right] - \text{Total Storage Cost}$$
$$\text{Net Holding Gain} = \text{Delayed Revenue} - \text{Immediate Revenue}$$
- If $\text{Net Holding Gain} > \text{Rs. 5,000}$, the system recommends `HOLD_IN_WAREHOUSE`.
- Otherwise, it recommends `SELL_AT_OPTIMAL_MANDI`.

### 2.3 Official MSP Floor Comparison
The system continuously references official Cabinet Committee on Economic Affairs (CCEA) Minimum Support Prices (e.g., Wheat @ Rs. 2,275/qtl, Paddy @ Rs. 2,300/qtl, Cotton @ Rs. 7,121/qtl). If local mandi bids fall below MSP, the platform alerts the farmer to sell through FCI / NAFED procurement centers.
