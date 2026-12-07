"""
KishanMitra Fertilizer Recommendation & Nutrient Management Engine.
Calculates soil-test-based nutrient deficits, converts to standard fertilizer bags
(Urea 46% N, DAP 18% N & 46% P2O5, MOP 60% K2O), prescribes organic alternatives,
and generates split application schedules according to Indian Council of Agricultural Research (ICAR) guidelines.
"""

from typing import Dict, Any, List

CROP_NUTRIENT_TARGETS = {
    # Crop: [N_kg_per_acre, P2O5_kg_per_acre, K2O_kg_per_acre]
    "rice": [48.0, 24.0, 24.0],
    "wheat": [48.0, 24.0, 16.0],
    "maize": [48.0, 24.0, 20.0],
    "cotton": [40.0, 20.0, 20.0],
    "sugarcane": [100.0, 40.0, 48.0],
    "mustard": [32.0, 16.0, 16.0],
    "potato": [60.0, 40.0, 40.0],
    "tomato": [40.0, 32.0, 24.0],
    "groundnut": [10.0, 20.0, 20.0],  # Legume low N
    "soybean": [12.0, 24.0, 16.0],
    "chilli": [40.0, 24.0, 24.0]
}

class FertilizerAdvisorEngine:
    """Calculates scientific fertilizer applications based on soil deficit."""

    def calculate_plan(
        self,
        crop: str,
        farm_area_acres: float,
        growth_stage: str,
        soil_n: float,
        soil_p: float,
        soil_k: float
    ) -> Dict[str, Any]:
        crop_clean = crop.lower().strip()
        target = CROP_NUTRIENT_TARGETS.get(crop_clean, [40.0, 20.0, 20.0])

        # Baseline soil nutrient availability adjustment (Low/Medium/High)
        # Standard available soil test index (kg/ha to kg/acre approx factor 0.4047)
        n_deficit = max(0.0, target[0] - (soil_n * 0.15))
        p_deficit = max(0.0, target[1] - (soil_p * 0.20))
        k_deficit = max(0.0, target[2] - (soil_k * 0.15))

        # DAP provides 46% P2O5 and 18% N
        # 1 kg P2O5 = 1 / 0.46 = 2.17 kg DAP
        dap_kg_per_acre = p_deficit * 2.17
        n_from_dap = dap_kg_per_acre * 0.18

        # Remaining N fulfilled by Urea (46% N)
        remaining_n = max(0.0, n_deficit - n_from_dap)
        urea_kg_per_acre = remaining_n / 0.46

        # MOP provides 60% K2O
        mop_kg_per_acre = k_deficit / 0.60

        # Totals for entire farm
        total_urea_kg = urea_kg_per_acre * farm_area_acres
        total_dap_kg = dap_kg_per_acre * farm_area_acres
        total_mop_kg = mop_kg_per_acre * farm_area_acres

        # Bags (50 kg bags for DAP/MOP, 45 kg bags for neem coated Urea)
        urea_bags = round(total_urea_kg / 45.0, 1)
        dap_bags = round(total_dap_kg / 50.0, 1)
        mop_bags = round(total_mop_kg / 50.0, 1)

        # Standard subsidized MRP in India (Urea ~266/bag, DAP ~1350/bag, MOP ~1700/bag)
        estimated_cost = round((urea_bags * 266.50) + (dap_bags * 1350.0) + (mop_bags * 1700.0), 2)

        # Growth stage split application schedule
        schedule = [
            {
                "stage": "Basal Application (At Sowing / Field Prep)",
                "day_window": "Day 0",
                "urea_kg": round(total_urea_kg * 0.25, 1),
                "dap_kg": round(total_dap_kg * 1.0, 1),  # Full P applied basal
                "mop_kg": round(total_mop_kg * 0.50, 1),
                "zinc_sulphate_kg": round(10.0 * farm_area_acres, 1),
                "organic_compost_kg": round(2000.0 * farm_area_acres, 1),
                "application_method": "Incorporate 5-7 cm below seed placement"
            },
            {
                "stage": "First Top Dressing (Tillering / Active Vegetative)",
                "day_window": "Day 25-30",
                "urea_kg": round(total_urea_kg * 0.40, 1),
                "dap_kg": 0.0,
                "mop_kg": 0.0,
                "zinc_sulphate_kg": 0.0,
                "organic_compost_kg": 0.0,
                "application_method": "Broadcast evenly followed by light irrigation"
            },
            {
                "stage": "Second Top Dressing (Panicle Initiation / Flowering)",
                "day_window": "Day 45-55",
                "urea_kg": round(total_urea_kg * 0.35, 1),
                "dap_kg": 0.0,
                "mop_kg": round(total_mop_kg * 0.50, 1),
                "zinc_sulphate_kg": 0.0,
                "organic_compost_kg": 0.0,
                "application_method": "Broadcast in moist soil in the afternoon"
            }
        ]

        organic_alternatives = [
            "Well-decomposed Farm Yard Manure (FYM) @ 4 tons/acre reduces chemical N requirement by 20%",
            "Vermicompost enriched with Trichoderma @ 1 ton/acre improves cation exchange capacity",
            "Seed inoculation with Azotobacter / Rhizobium and PSB (Phosphate Solubilizing Bacteria) @ 250 g/acre",
            "Neem cake @ 100 kg/acre inhibits nitrification, increasing nitrogen use efficiency by 15-20%"
        ]

        guidelines = [
            "Never apply urea onto dry or waterlogged soil; ensure field is at field moisture capacity",
            "Avoid mixing zinc sulphate directly with DAP or SSP to prevent zinc phosphate precipitation",
            "Apply neem-coated urea in splits to minimize leaching into groundwater"
        ]

        return {
            "crop": crop.capitalize(),
            "area_acres": farm_area_acres,
            "total_urea_bags": urea_bags,
            "total_dap_bags": dap_bags,
            "total_mop_bags": mop_bags,
            "estimated_cost_inr": estimated_cost,
            "schedule": schedule,
            "organic_alternatives": organic_alternatives,
            "guidelines": guidelines
        }

fertilizer_advisor = FertilizerAdvisorEngine()
