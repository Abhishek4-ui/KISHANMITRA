"""
KishanMitra Smart Irrigation Engine based on FAO-56 Penman-Monteith Methodology.
Computes reference evapotranspiration (ET0), crop coefficients (Kc), and soil water deficit.
Software-only decision system. Strictly disclaims physical sensor telemetry.
"""

import math
from typing import Dict, Any, List

# Crop coefficients (Kc) for FAO-56 growth stages
CROP_KC_TABLE = {
    "rice": {"initial": 1.05, "mid": 1.20, "end": 0.90},
    "wheat": {"initial": 0.40, "mid": 1.15, "end": 0.40},
    "maize": {"initial": 0.40, "mid": 1.20, "end": 0.50},
    "cotton": {"initial": 0.45, "mid": 1.15, "end": 0.65},
    "sugarcane": {"initial": 0.40, "mid": 1.25, "end": 0.75},
    "mustard": {"initial": 0.35, "mid": 1.05, "end": 0.35},
    "potato": {"initial": 0.50, "mid": 1.15, "end": 0.75},
    "tomato": {"initial": 0.60, "mid": 1.15, "end": 0.80},
    "groundnut": {"initial": 0.40, "mid": 1.15, "end": 0.60},
    "soybean": {"initial": 0.40, "mid": 1.15, "end": 0.50},
    "chilli": {"initial": 0.60, "mid": 1.10, "end": 0.80}
}

class FAO56IrrigationEngine:
    """Calculates crop water requirements using FAO-56 Penman-Monteith equations."""

    def calculate_et0(
        self,
        temp_c: float,
        humidity_percent: float,
        wind_speed_kmh: float,
        solar_radiation_mj_m2: float = 18.5
    ) -> float:
        """
        Computes daily reference evapotranspiration (ET0 in mm/day)
        using simplified FAO-56 Penman-Monteith approximation.
        """
        # Wind speed in m/s
        u2 = wind_speed_kmh * (1000.0 / 3600.0)

        # Saturation vapor pressure (es) in kPa
        es = 0.6108 * math.exp((17.27 * temp_c) / (temp_c + 237.3))
        # Actual vapor pressure (ea)
        ea = es * (humidity_percent / 100.0)

        # Slope of saturation vapor pressure curve (Delta) in kPa/C
        delta = (4098.0 * es) / ((temp_c + 237.3) ** 2)

        # Psychrometric constant (gamma) at sea level ~ 0.067 kPa/C
        gamma = 0.067

        # Net radiation equivalent (Rn)
        rn_mm = solar_radiation_mj_m2 * 0.408

        # FAO-56 Penman-Monteith formula
        num = (0.408 * delta * rn_mm) + (gamma * (900.0 / (temp_c + 273.0)) * u2 * (es - ea))
        den = delta + (gamma * (1.0 + 0.34 * u2))

        et0 = num / den
        return round(max(1.5, min(et0, 9.5)), 2)

    def calculate_water_requirement(
        self,
        crop: str,
        growth_stage: str,
        temp_c: float,
        humidity_percent: float,
        wind_speed_kmh: float,
        rainfall_mm: float,
        soil_type: str = "Loamy"
    ) -> Dict[str, Any]:
        crop_clean = crop.lower().strip()
        kc_data = CROP_KC_TABLE.get(crop_clean, {"initial": 0.50, "mid": 1.10, "end": 0.60})

        stage_clean = growth_stage.lower()
        if "init" in stage_clean or "seed" in stage_clean or "germ" in stage_clean:
            kc = kc_data["initial"]
        elif "mid" in stage_clean or "flow" in stage_clean or "veg" in stage_clean or "fruit" in stage_clean:
            kc = kc_data["mid"]
        else:
            kc = kc_data["end"]

        et0 = self.calculate_et0(temp_c, humidity_percent, wind_speed_kmh)
        # Crop evapotranspiration ETc (mm/day)
        etc = round(et0 * kc, 2)

        # Effective rainfall (approx 75% of rainfall above 5 mm)
        effective_rain = max(0.0, (rainfall_mm - 5.0) * 0.75) if rainfall_mm > 5.0 else 0.0

        # Daily soil water deficit
        daily_deficit = round(max(0.0, etc - effective_rain), 2)

        # 1 mm of water over 1 acre = 4,046.86 Liters
        water_liters_per_acre = round(daily_deficit * 4046.86, 0)
        irrigation_required = daily_deficit > 1.5

        if irrigation_required:
            schedule = f"Irrigate within 24-48 hours. Provide approximately {daily_deficit} mm ({int(water_liters_per_acre):,} Liters/acre) to replenish root zone."
        else:
            schedule = "No immediate irrigation needed. Effective rainfall or soil reserve satisfies current crop evapotranspiration."

        water_saving_tips = [
            "Use drip irrigation to deliver water directly to root zone, saving 40-50% water compared to furrow flooding.",
            "Schedule irrigation in early morning (6:00 - 8:30 AM) or evening to reduce evaporative losses.",
            "Apply 5 cm organic straw mulch around crop basins to reduce soil evaporation by up to 35%."
        ]

        return {
            "crop": crop.capitalize(),
            "growth_stage": growth_stage,
            "et0_mm_day": et0,
            "kc_coefficient": kc,
            "etc_mm_day": etc,
            "effective_rainfall_mm": round(effective_rain, 1),
            "soil_water_deficit_mm": daily_deficit,
            "irrigation_required": irrigation_required,
            "recommended_water_liters_per_acre": water_liters_per_acre,
            "suggested_schedule": schedule,
            "water_saving_tips": water_saving_tips,
            "disclaimer": "Software-only agronomic decision model based on FAO-56 methodology. No physical sensor hardware connected."
        }

fao56_irrigation_engine = FAO56IrrigationEngine()
