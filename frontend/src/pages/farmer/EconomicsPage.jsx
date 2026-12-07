import React, { useState } from 'react';
import { apiRequest } from '../../api/client';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatEconomicsResult } from '../../utils/aiExplanationFormatter';
import { Calculator, Banknote, TrendingUp, AlertCircle, Sparkles, PieChart } from 'lucide-react';

export default function EconomicsPage() {
  const [formData, setFormData] = useState({
    crop: 'Wheat',
    farm_area_acres: 4.0,
    seed_cost: 6500.0,
    fertilizer_cost: 11200.0,
    pesticide_cost: 3800.0,
    labor_cost: 16000.0,
    machinery_fuel_cost: 9500.0,
    irrigation_electricity_cost: 4200.0,
    expected_yield_quintals_per_acre: 21.0,
    expected_selling_price_per_quintal: 2350.0
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCalculate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest('/market/economics', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      setResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-surface-border">
        <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
          Farm Economics AI & Profit Calculator
        </h1>
        <p className="text-xs text-slate-500">
          Cultivation cost ledger, break-even price analysis, projected ROI, and sensitivity simulations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Cost Inputs Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600" /> Input Expense Ledger (₹)
          </h3>

          <form onSubmit={handleCalculate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Crop</label>
                <input
                  type="text"
                  value={formData.crop}
                  onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.farm_area_acres}
                  onChange={(e) => setFormData({ ...formData, farm_area_acres: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Seed Cost (₹)</label>
                <input
                  type="number"
                  value={formData.seed_cost}
                  onChange={(e) => setFormData({ ...formData, seed_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Fertilizer Cost (₹)</label>
                <input
                  type="number"
                  value={formData.fertilizer_cost}
                  onChange={(e) => setFormData({ ...formData, fertilizer_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Pesticide / Spray (₹)</label>
                <input
                  type="number"
                  value={formData.pesticide_cost}
                  onChange={(e) => setFormData({ ...formData, pesticide_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Labor Expenses (₹)</label>
                <input
                  type="number"
                  value={formData.labor_cost}
                  onChange={(e) => setFormData({ ...formData, labor_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Tractor & Fuel (₹)</label>
                <input
                  type="number"
                  value={formData.machinery_fuel_cost}
                  onChange={(e) => setFormData({ ...formData, machinery_fuel_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Irrigation Power (₹)</label>
                <input
                  type="number"
                  value={formData.irrigation_electricity_cost}
                  onChange={(e) => setFormData({ ...formData, irrigation_electricity_cost: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 border-t border-slate-100">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Yield (Qtl/Acre)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.expected_yield_quintals_per_acre}
                  onChange={(e) => setFormData({ ...formData, expected_yield_quintals_per_acre: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Price (₹/Qtl)</label>
                <input
                  type="number"
                  value={formData.expected_selling_price_per_quintal}
                  onChange={(e) => setFormData({ ...formData, expected_selling_price_per_quintal: Number(e.target.value) })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-3 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs"
            >
              {loading ? 'Analyzing...' : 'Calculate Net Farming Economics'}
            </button>
          </form>
        </div>

        {/* Results Output */}
        <div className="lg:col-span-7 space-y-4">
          {result ? (
            <>
              <HumanAIResultCard
                buildExplanation={(lang) => formatEconomicsResult(result, formData, lang)}
              />
              {result.scenario_analysis && (
                <div className="p-5 bg-white rounded-2xl border border-surface-border shadow-2xs">
                  <h4 className="text-xs font-bold text-slate-900 mb-2">Price Sensitivity Check (यदि मंडी भाव 10% ऊपर या नीचे जाए):</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200">
                      <span className="text-[11px] text-emerald-800 font-semibold block">If Mandi Price Rises +10%</span>
                      <span className="text-base font-bold text-emerald-950">₹{Math.round(result.scenario_analysis.price_rise_10_percent_profit || 0).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50/70 border border-rose-200">
                      <span className="text-[11px] text-rose-800 font-semibold block">If Mandi Price Drops -10%</span>
                      <span className="text-base font-bold text-rose-950">₹{Math.round(result.scenario_analysis.price_drop_10_percent_profit || 0).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-surface-border p-8">
              <Banknote className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <h4 className="text-sm font-bold text-slate-800 mb-1">Economics Calculator Ready</h4>
              <p className="text-xs text-slate-500">Provide input costs and expected auction yield to evaluate net profitability.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
