"""
KishanMitra Digital Farm Twin Simulator.
Maintains a digital twin representation of the farmer's land parcels and runs what-if scenarios.
STRICT REQUIREMENT: All outputs are watermarked as 'SIMULATION' to distinguish from real historical records.
"""

import uuid
import datetime
from typing import Dict, Any, List

class DigitalFarmTwinEngine:
    """Simulates farm performance under varied agronomic, climatic, and input scenarios."""

    def run_simulation(
        self,
        farm_id: str,
        target_crop: str,
        simulated_sowing_date: str,
        fertilizer_intensity: str = "Standard",  # Low, Standard, High
        irrigation_availability_percent: float = 100.0,
        rainfall_scenario: str = "Normal",  # Normal, Deficit -20%, Surplus +25%
        farm_area_acres: float = 2.5
    ) -> Dict[str, Any]:
        sim_id = f"SIM-{uuid.uuid4().hex[:8].upper()}"

        crop_clean = target_crop.lower().strip()
        base_yield_map = {
            "rice": 22.0, "wheat": 20.0, "maize": 25.0, "cotton": 11.0,
            "mustard": 8.5, "potato": 115.0, "tomato": 160.0, "soybean": 10.5
        }
        base_yield = base_yield_map.get(crop_clean, 16.0)

        # Fertilizer effect
        fert_mult = 1.0
        cost_fert = 3500.0 * farm_area_acres
        if fertilizer_intensity.lower() == "high":
            fert_mult = 1.12
            cost_fert = 4800.0 * farm_area_acres
        elif fertilizer_intensity.lower() == "low":
            fert_mult = 0.85
            cost_fert = 2200.0 * farm_area_acres

        # Irrigation effect
        irr_mult = max(0.65, irrigation_availability_percent / 100.0)

        # Rainfall scenario effect
        rain_mult = 1.0
        if "deficit" in rainfall_scenario.lower():
            rain_mult = 0.82
        elif "surplus" in rainfall_scenario.lower():
            rain_mult = 0.95  # Excess rain risk

        simulated_yield_per_acre = round(base_yield * fert_mult * irr_mult * rain_mult, 2)
        total_yield_quintals = round(simulated_yield_per_acre * farm_area_acres, 2)

        # Water usage calculation (Liters)
        water_per_quintal = 250000.0 if "rice" in crop_clean else 80000.0
        projected_water_liters = round(total_yield_quintals * water_per_quintal * (irrigation_availability_percent / 100.0), 0)

        # Costs and revenues
        base_costs = (cost_fert + (1800.0 * farm_area_acres) + (2500.0 * farm_area_acres))  # seed, labor
        total_costs = round(base_costs, 2)

        price_per_qtl = 2300.0 if "rice" in crop_clean else (2275.0 if "wheat" in crop_clean else 2400.0)
        projected_revenue = round(total_yield_quintals * price_per_qtl, 2)
        projected_net_profit = round(projected_revenue - total_costs, 2)

        # Climate resilience score (0 to 10)
        resilience = round(min(10.0, 7.5 * (irrigation_availability_percent / 100.0) * rain_mult), 1)

        recommendation = (
            f"Under {rainfall_scenario} rainfall and {fertilizer_intensity} fertilizer input, "
            f"the Digital Twin simulates an estimated return of ₹{projected_net_profit:,.2f} on {farm_area_acres} acres. "
            f"Opting for timely sowing ({simulated_sowing_date}) minimizes terminal heat risk."
        )

        return {
            "simulation_id": sim_id,
            "farm_id": farm_id,
            "target_crop": target_crop.capitalize(),
            "simulated_sowing_date": simulated_sowing_date,
            "is_simulation": True,
            "watermark": "SIMULATION — DIGITAL TWIN WHAT-IF SCENARIO (NOT ACTUAL HARVEST RECORD)",
            "projected_yield_quintals": total_yield_quintals,
            "projected_yield_per_acre": simulated_yield_per_acre,
            "projected_water_usage_liters": projected_water_liters,
            "projected_input_cost_inr": total_costs,
            "projected_revenue_inr": projected_revenue,
            "projected_net_profit_inr": projected_net_profit,
            "climate_resilience_score": resilience,
            "recommendation": recommendation,
            "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
        }

digital_farm_twin = DigitalFarmTwinEngine()
