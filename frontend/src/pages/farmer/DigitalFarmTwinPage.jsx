import React, { useState } from 'react';
import { apiRequest } from '../../api/client';
import { Layers, Play, AlertCircle, Sparkles, Droplets, Banknote, ShieldAlert, CheckCircle2 } from 'lucide-react';
import HumanAIResultCard from '../../components/HumanAIResultCard';
import { formatDigitalTwinResult } from '../../utils/aiExplanationFormatter';

export default function DigitalFarmTwinPage() {
  const [targetCrop, setTargetCrop] = useState('Wheat');
  const [sowingDate, setSowingDate] = useState('2026-11-15');
  const [fertilizerIntensity, setFertilizerIntensity] = useState('Standard');
  const [irrigationPercent, setIrrigationPercent] = useState(100);
  const [rainfallScenario, setRainfallScenario] = useState('Normal');
  const [areaAcres, setAreaAcres] = useState(2.5);

  const [simulationResult, setSimulationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSimulate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await apiRequest('/intelligence/twin/simulate', {
        method: 'POST',
        body: JSON.stringify({
          farm_id: 'FARM-TWIN-ACTIVE',
          target_crop: targetCrop,
          simulated_sowing_date: sowingDate,
          fertilizer_intensity: fertilizerIntensity,
          irrigation_availability_percent: Number(irrigationPercent),
          rainfall_scenario: rainfallScenario
        })
      });
      setSimulationResult(res);
    } catch (err) {
      setError(err.message || 'Simulation run failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2">
            <Layers className="w-3.5 h-3.5" /> What-If Scenario Modeling Engine
          </div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Digital Farm Twin
          </h1>
          <p className="text-xs text-slate-500">
            Simulate harvest yields, water requirements, and net profit scenarios before committing real capital into the soil.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Scenario Parameters Form */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-surface-border shadow-2xs">
          <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600" /> Twin Simulation Inputs
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSimulate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Simulated Crop
              </label>
              <select
                value={targetCrop}
                onChange={(e) => setTargetCrop(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              >
                <option value="Wheat">Wheat (गेहूं)</option>
                <option value="Rice">Paddy / Rice (धान)</option>
                <option value="Maize">Maize (मक्का)</option>
                <option value="Mustard">Mustard (सरसों)</option>
                <option value="Cotton">Cotton (कपास)</option>
                <option value="Potato">Potato (आलू)</option>
                <option value="Tomato">Tomato (टमाटर)</option>
                <option value="Soybean">Soybean (सोयाबीन)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Simulated Sowing Date
                </label>
                <input
                  type="date"
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Parcel Size (Acres)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fertilizer Dosage Intensity
              </label>
              <select
                value={fertilizerIntensity}
                onChange={(e) => setFertilizerIntensity(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              >
                <option value="Low">Low (Organic focus / Minimal chemical NPK)</option>
                <option value="Standard">Standard (Scientific soil-test based dosage)</option>
                <option value="High">High (Intensive NPK push)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                <span>Irrigation Availability</span>
                <span className="text-emerald-700 font-bold">{irrigationPercent}%</span>
              </div>
              <input
                type="range"
                min="25"
                max="100"
                step="5"
                value={irrigationPercent}
                onChange={(e) => setIrrigationPercent(e.target.value)}
                className="w-full accent-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monsoon / Climate Scenario
              </label>
              <select
                value={rainfallScenario}
                onChange={(e) => setRainfallScenario(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              >
                <option value="Normal">Normal Season (100% of Long Period Average)</option>
                <option value="Deficit -20%">Rainfall Deficit -20% (Dry spell / Drought)</option>
                <option value="Surplus +25%">Rainfall Surplus +25% (Heavy rain risk)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-4 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-current" />
              {loading ? 'Running Digital Twin Simulation...' : 'Execute What-If Simulation'}
            </button>
          </form>
        </div>

        {/* Simulation Output Area */}
        <div className="lg:col-span-7 space-y-4">
          {simulationResult ? (
            <HumanAIResultCard
              buildExplanation={(lang) =>
                formatDigitalTwinResult(
                  simulationResult,
                  { target_crop: targetCrop, rainfall_scenario: rainfallScenario },
                  lang
                )
              }
            />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-white rounded-2xl border border-surface-border">
              <div className="w-14 h-14 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-3">
                <Layers className="w-7 h-7" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm mb-1">Twin Simulator Ready</h3>
              <p className="text-xs text-slate-500 max-w-sm mb-4">
                Select crop, sowing date, and climate scenarios on the left and click "Execute What-If Simulation" to project outcomes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
