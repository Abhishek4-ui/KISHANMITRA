import React, { useState } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Wheat, Sparkles, TrendingUp, Calendar, AlertCircle, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import HumanAIResultCard from '../../components/HumanAIResultCard';
import {
  formatCropRecommendationResult,
  formatYieldPredictionResult,
  formatModuleAdvisory,
  pickText,
} from '../../utils/aiExplanationFormatter';

export default function CropIntelligencePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('recommendation'); // recommendation, yield, sowing, rotation

  // Crop Recommendation State
  const [recInputs, setRecInputs] = useState({
    soil_ph: 6.8,
    nitrogen: 90.0,
    phosphorus: 45.0,
    potassium: 40.0,
    temperature_celsius: 22.0,
    humidity_percent: 65.0,
    rainfall_mm: 120.0
  });
  const [recommendations, setRecommendations] = useState(null);

  // Yield Prediction State
  const [yieldInputs, setYieldInputs] = useState({
    crop: 'Wheat',
    farm_area_acres: 3.0,
    soil_type: 'Alluvial',
    irrigation_type: 'Canal / Flood',
    rainfall_mm: 180.0,
    fertilizer_used_kg: 350.0,
    season: 'Rabi'
  });
  const [yieldResult, setYieldResult] = useState(null);

  // Sowing Date State
  const [sowingResult, setSowingResult] = useState(null);
  const [rotationResult, setRotationResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRecommend = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/intelligence/crop-recommendations', {
        method: 'POST',
        body: JSON.stringify(recInputs)
      });
      setRecommendations(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleYieldPredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/intelligence/yield-prediction', {
        method: 'POST',
        body: JSON.stringify(yieldInputs)
      });
      setYieldResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSowingAdvisory = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/intelligence/sowing-date', {
        method: 'POST',
        body: JSON.stringify({
          crop: yieldInputs.crop,
          district: user?.district || 'General',
          state: user?.state || 'India'
        })
      });
      setSowingResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRotation = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/intelligence/crop-rotation', {
        method: 'POST',
        body: JSON.stringify({ previous_crops: ['Paddy', 'Wheat'], soil_type: 'Alluvial', irrigation_available: true })
      });
      setRotationResult(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Crop Intelligence & Predictive Agronomy
          </h1>
          <p className="text-xs text-slate-500">
            Multi-model intelligence: Random Forest crop suitability, Gradient Boosting yield regressions, and sowing calendars.
          </p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold">
          <button
            onClick={() => setActiveTab('recommendation')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'recommendation' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
          >
            Crop Suitability
          </button>
          <button
            onClick={() => setActiveTab('yield')}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'yield' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
          >
            Yield Prediction
          </button>
          <button
            onClick={() => { setActiveTab('sowing'); handleSowingAdvisory(); }}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'sowing' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
          >
            Sowing Window
          </button>
          <button
            onClick={() => { setActiveTab('rotation'); handleRotation(); }}
            className={`px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'rotation' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600'}`}
          >
            Crop Rotation
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Tab 1: Crop Suitability Recommendation */}
      {activeTab === 'recommendation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" /> Soil & Micro-Climate Profile
            </h3>

            <form onSubmit={handleRecommend} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Soil pH (3.5 - 9.5)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={recInputs.soil_ph}
                    onChange={(e) => setRecInputs({ ...recInputs, soil_ph: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nitrogen (kg/ha)</label>
                  <input
                    type="number"
                    value={recInputs.nitrogen}
                    onChange={(e) => setRecInputs({ ...recInputs, nitrogen: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Phosphorus (kg/ha)</label>
                  <input
                    type="number"
                    value={recInputs.phosphorus}
                    onChange={(e) => setRecInputs({ ...recInputs, phosphorus: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Potassium (kg/ha)</label>
                  <input
                    type="number"
                    value={recInputs.potassium}
                    onChange={(e) => setRecInputs({ ...recInputs, potassium: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Temp (°C)</label>
                  <input
                    type="number"
                    value={recInputs.temperature_celsius}
                    onChange={(e) => setRecInputs({ ...recInputs, temperature_celsius: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Humidity (%)</label>
                  <input
                    type="number"
                    value={recInputs.humidity_percent}
                    onChange={(e) => setRecInputs({ ...recInputs, humidity_percent: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Rain (mm)</label>
                  <input
                    type="number"
                    value={recInputs.rainfall_mm}
                    onChange={(e) => setRecInputs({ ...recInputs, rainfall_mm: Number(e.target.value) })}
                    className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs"
              >
                {loading ? 'Evaluating...' : 'Find Most Suitable Crops'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {recommendations ? (
              <>
                <HumanAIResultCard
                  buildExplanation={(lang) => formatCropRecommendationResult(recommendations, recInputs, lang)}
                />
                {recommendations.recommended_crops.map((crop, idx) => (
                  <div key={idx} className="p-4 bg-white rounded-2xl border border-surface-border shadow-2xs">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center">
                          #{idx + 1}
                        </span>
                        <h4 className="font-bold text-base text-slate-900">{crop.crop_name}</h4>
                      </div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                        {(crop.suitability_score * 100).toFixed(0)}% Match
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-xl">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Optimum Season</span>
                        <span className="font-semibold text-slate-800">{crop.season}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Water Need</span>
                        <span className="font-semibold text-slate-800">{crop.water_requirement}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Est. Yield / Acre</span>
                        <span className="font-semibold text-emerald-700">{crop.potential_yield_quintals_per_acre} Qtl/Acre</span>
                      </div>
                    </div>

                    <ul className="text-xs space-y-1 text-slate-600">
                      {crop.reasons.map((r, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-surface-border p-8">
                <Wheat className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800 mb-1">Crop Suitability Predictor Ready</h4>
                <p className="text-xs text-slate-500">Adjust the soil and climate parameters to rank suitable crops.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Yield Prediction */}
      {activeTab === 'yield' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Yield Regression Parameters</h3>
            <form onSubmit={handleYieldPredict} className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Crop *</label>
                <select
                  value={yieldInputs.crop}
                  onChange={(e) => setYieldInputs({ ...yieldInputs, crop: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                >
                  <option value="Wheat">Wheat</option>
                  <option value="Rice">Rice</option>
                  <option value="Maize">Maize</option>
                  <option value="Cotton">Cotton</option>
                  <option value="Mustard">Mustard</option>
                  <option value="Potato">Potato</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Acreage</label>
                  <input
                    type="number"
                    step="0.5"
                    value={yieldInputs.farm_area_acres}
                    onChange={(e) => setYieldInputs({ ...yieldInputs, farm_area_acres: Number(e.target.value) })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Soil Texture</label>
                  <select
                    value={yieldInputs.soil_type}
                    onChange={(e) => setYieldInputs({ ...yieldInputs, soil_type: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  >
                    <option value="Alluvial">Alluvial</option>
                    <option value="Black Cotton">Black Cotton</option>
                    <option value="Loamy">Loamy</option>
                    <option value="Sandy">Sandy</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs"
              >
                {loading ? 'Predicting...' : 'Predict Harvest Yield'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7">
            {yieldResult ? (
              <HumanAIResultCard
                buildExplanation={(lang) => formatYieldPredictionResult(yieldResult, yieldInputs, lang)}
              />
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-surface-border p-8">
                <TrendingUp className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800 mb-1">Yield Predictor Ready</h4>
                <p className="text-xs text-slate-500">Provide field inputs to compute harvest projections.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: Sowing Window */}
      {activeTab === 'sowing' && sowingResult && (
        <div className="p-6 bg-white rounded-2xl border border-surface-border shadow-2xs space-y-4 max-w-2xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold text-slate-900">{sowingResult.crop} Optimal Sowing Window</span>
              <p className="text-xs text-emerald-700 font-semibold">{sowingResult.sowing_status}</p>
            </div>
            <span className="text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-xl">
              {sowingResult.optimal_window_start} to {sowingResult.optimal_window_end}
            </span>
          </div>
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
            <span className="font-bold block mb-1">Delay Penalty Risk:</span>
            {sowingResult.delay_risk_factors.join(' ')}
          </div>
        </div>
      )}

      {/* Tab 4: Crop Rotation */}
      {activeTab === 'rotation' && rotationResult && (
        <div className="p-6 bg-white rounded-2xl border border-surface-border shadow-2xs space-y-4 max-w-2xl">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Recommended 3-Season Rotation Sequence</h3>
            <p className="text-xs text-emerald-700 font-semibold">{rotationResult.recommended_sequence.join(' ➔ ')}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block mb-1">Nitrogen Replenishment:</span>
              {rotationResult.nitrogen_fixation_benefit}
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold block mb-1">Pest Cycle Disruption:</span>
              {rotationResult.pest_cycle_break_effect}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
