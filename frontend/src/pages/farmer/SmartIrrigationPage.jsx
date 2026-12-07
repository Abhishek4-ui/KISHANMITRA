import React, { useState } from 'react';
import { apiRequest } from '../../api/client';
import { Droplets, CloudRain, Sun, Wind, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatIrrigationResult } from '../../utils/aiExplanationFormatter';

export default function SmartIrrigationPage() {
  const [crop, setCrop] = useState('Wheat');
  const [stage, setStage] = useState('Mid-Season (Vegetative/Flowering)');
  const [soilType, setSoilType] = useState('Loamy');
  const [tempC, setTempC] = useState(28.0);
  const [humidity, setHumidity] = useState(55.0);
  const [windSpeed, setWindSpeed] = useState(12.0);
  const [rainfall, setRainfall] = useState(0.0);

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest('/intelligence/smart-irrigation', {
        method: 'POST',
        body: JSON.stringify({
          crop,
          growth_stage: stage,
          soil_type: soilType,
          daily_temp_c: Number(tempC),
          humidity_percent: Number(humidity),
          wind_speed_kmh: Number(windSpeed),
          daily_rainfall_mm: Number(rainfall)
        })
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'Calculation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-surface-border">
        <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Smart Irrigation Intelligence (FAO-56 Methodology)
        </h1>
        <p className="text-xs text-slate-500">
          Software-only agronomic decision model. Calculates Penman-Monteith crop evapotranspiration (ETc) and daily soil moisture deficit.
        </p>
      </div>

      {/* Sensor Hardware Disclaimer */}
      <div className="p-3 bg-sky-50 border border-sky-200 rounded-xl text-sky-900 text-xs flex items-center gap-2">
        <Info className="w-4 h-4 text-sky-600 shrink-0" />
        <span>
          <strong>Scientific Methodology Notice:</strong> This software uses validated FAO-56 Penman-Monteith physical equations with weather parameters. It does not claim physical IoT hardware sensors are connected.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Inputs */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-600" /> Weather & Crop Inputs
          </h3>

          <form onSubmit={handleCalculate} className="space-y-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Crop *</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              >
                <option value="Wheat">Wheat (गेहूं)</option>
                <option value="Rice">Rice / Paddy (धान)</option>
                <option value="Maize">Maize (मक्का)</option>
                <option value="Cotton">Cotton (कपास)</option>
                <option value="Sugarcane">Sugarcane (गन्ना)</option>
                <option value="Potato">Potato (आलू)</option>
                <option value="Tomato">Tomato (टमाटर)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Growth Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              >
                <option value="Initial / Germination">Initial / Germination (Kc: ~0.40)</option>
                <option value="Mid-Season (Vegetative/Flowering)">Mid-Season (Vegetative / Flowering) (Kc: ~1.15)</option>
                <option value="Late / Maturity">Late / Maturity (Grain Filling) (Kc: ~0.50)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Temperature (°C)</label>
                <input
                  type="number"
                  value={tempC}
                  onChange={(e) => setTempC(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Humidity (%)</label>
                <input
                  type="number"
                  value={humidity}
                  onChange={(e) => setHumidity(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Wind Speed (km/h)</label>
                <input
                  type="number"
                  value={windSpeed}
                  onChange={(e) => setWindSpeed(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">24h Rainfall (mm)</label>
                <input
                  type="number"
                  value={rainfall}
                  onChange={(e) => setRainfall(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs"
            >
              {loading ? 'Calculating...' : 'Calculate FAO-56 Irrigation Deficit'}
            </button>
          </form>
        </div>

        {/* Output */}
        <div className="lg:col-span-7 space-y-4">
          {error && <HumanAIErrorCard error={error} moduleName="Smart Irrigation (FAO-56)" />}
          {result ? (
            <>
              <HumanAIResultCard
                buildExplanation={(lang) => formatIrrigationResult(result, { crop, stage, soilType }, lang)}
              />
              {Array.isArray(result.water_saving_tips) && result.water_saving_tips.length > 0 && (
                <div className="p-4 bg-white rounded-2xl border border-surface-border shadow-2xs">
                  <h4 className="text-xs font-bold text-slate-900 mb-2">Water-Saving Best Practices (पानी बचाने के उपाय):</h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {result.water_saving_tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-surface-border p-8">
              <Droplets className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800 mb-1">FAO-56 Irrigation Engine Ready</h4>
              <p className="text-xs text-slate-500">Provide growth stage and local weather metrics to evaluate water deficit.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
