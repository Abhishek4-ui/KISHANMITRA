import React, { useState } from 'react';
import { apiRequest } from '../../api/client';
import { FlaskRound, Wheat, Leaf, CheckCircle2, AlertCircle, Sparkles, Droplets } from 'lucide-react';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatFertilizerResult, formatSoilHealthResult } from '../../utils/aiExplanationFormatter';

export default function SoilFertilizerPage() {
  const [crop, setCrop] = useState('Wheat');
  const [areaAcres, setAreaAcres] = useState(3.0);
  const [growthStage, setGrowthStage] = useState('Basal');
  const [soilN, setSoilN] = useState(240.0);
  const [soilP, setSoilP] = useState(18.0);
  const [soilK, setSoilK] = useState(150.0);
  const [soilPh, setSoilPh] = useState(7.2);
  const [organicCarbon, setOrganicCarbon] = useState(0.55);

  const [planResult, setPlanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest('/intelligence/fertilizer-plan', {
        method: 'POST',
        body: JSON.stringify({
          crop,
          farm_area_acres: Number(areaAcres),
          growth_stage: growthStage,
          soil_n: Number(soilN),
          soil_p: Number(soilP),
          soil_k: Number(soilK)
        })
      });
      setPlanResult(res);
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
          Soil Health Intelligence & Scientific Fertilizer AI
        </h1>
        <p className="text-xs text-slate-500">
          Soil-test-based nutrient calculations. Convert field deficits into exact fertilizer bags (Urea, DAP, MOP) with ICAR-aligned split schedules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Parameters */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <FlaskRound className="w-4 h-4 text-emerald-600" /> Soil Lab Test Profile
          </h3>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleCalculate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target Crop *</label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                >
                  <option value="Wheat">Wheat (गेहूं)</option>
                  <option value="Rice">Rice / Paddy (धान)</option>
                  <option value="Maize">Maize (मक्का)</option>
                  <option value="Mustard">Mustard (सरसों)</option>
                  <option value="Cotton">Cotton (कपास)</option>
                  <option value="Potato">Potato (आलू)</option>
                  <option value="Sugarcane">Sugarcane (गन्ना)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Field Area (Acres) *</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Available N (kg/ha)</label>
                <input
                  type="number"
                  value={soilN}
                  onChange={(e) => setSoilN(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Available P (kg/ha)</label>
                <input
                  type="number"
                  value={soilP}
                  onChange={(e) => setSoilP(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Available K (kg/ha)</label>
                <input
                  type="number"
                  value={soilK}
                  onChange={(e) => setSoilK(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Soil pH</label>
                <input
                  type="number"
                  step="0.1"
                  value={soilPh}
                  onChange={(e) => setSoilPh(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Organic Carbon (%)</label>
                <input
                  type="number"
                  step="0.05"
                  value={organicCarbon}
                  onChange={(e) => setOrganicCarbon(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs"
            >
              {loading ? 'Computing Nutrient Deficit...' : 'Generate Scientific Fertilizer Plan'}
            </button>
          </form>
        </div>

        {/* Plan Output */}
        <div className="lg:col-span-7 space-y-4">
          {error && <HumanAIErrorCard error={error} moduleName="Soil & Fertilizer Advisor" />}
          {planResult ? (
            <>
              <HumanAIResultCard
                buildExplanation={(lang) =>
                  formatSoilHealthResult(
                    {
                      soil_ph: Number(soilPh),
                      nitrogen_kg_ha: Number(soilN),
                      phosphorus_kg_ha: Number(soilP),
                      potassium_kg_ha: Number(soilK),
                      organic_carbon_percent: Number(organicCarbon),
                      fertility_rating: Number(soilN) < 280 ? 'Medium' : 'Optimum',
                    },
                    lang
                  )
                }
                compact
              />
              <HumanAIResultCard
                buildExplanation={(lang) =>
                  formatFertilizerResult(planResult, { crop, farm_area_acres: areaAcres }, lang)
                }
              />
              <div className="p-5 bg-white rounded-2xl border border-surface-border shadow-2xs space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 mb-2">Split Application Schedule (कब और कितनी खाद डालें):</h4>
                  <div className="space-y-2">
                    {planResult.schedule.map((sch, i) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-bold text-slate-800">{sch.stage}</span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100/60 px-2 py-0.5 rounded-md">{sch.day_window}</span>
                        </div>
                        <div className="flex flex-wrap gap-4 text-slate-600 text-[11px] mb-1">
                          {sch.urea_kg > 0 && <span>Urea: <strong>{sch.urea_kg} kg</strong></span>}
                          {sch.dap_kg > 0 && <span>DAP: <strong>{sch.dap_kg} kg</strong></span>}
                          {sch.mop_kg > 0 && <span>MOP: <strong>{sch.mop_kg} kg</strong></span>}
                        </div>
                        <span className="text-[10px] text-slate-500 italic block">{sch.application_method}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {Array.isArray(planResult.organic_alternatives) && planResult.organic_alternatives.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-2">
                      <Leaf className="w-3.5 h-3.5 text-emerald-600" /> Organic Soil Regenerative Measures
                    </h4>
                    <ul className="text-xs space-y-1 text-slate-600">
                      {planResult.organic_alternatives.map((org, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {org}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-surface-border p-8">
              <FlaskRound className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800 mb-1">Fertilizer AI Ready</h4>
              <p className="text-xs text-slate-500">Enter your soil test values on the left to calculate scientific nutrient dosages.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
