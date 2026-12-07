import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatModuleAdvisory, pickText } from '../../utils/aiExplanationFormatter';
import {
  CalendarDays,
  RefreshCw,
  Clock,
  Sparkles,
  Droplets,
  Sprout,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function FarmPlannerPage() {
  const [selectedCrop, setSelectedCrop] = useState('Wheat');
  const [areaAcres, setAreaAcres] = useState(2.5);
  const [sowingDate, setSowingDate] = useState('2026-11-20');
  const [planResult, setPlanResult] = useState(null);

  // Crop Rotation State
  const [prevCrops, setPrevCrops] = useState(['Paddy', 'Wheat']);
  const [rotationResult, setRotationResult] = useState(null);

  // Farm Planner Mutation
  const planMutation = useMutation({
    mutationFn: () => apiRequest(`/intelligence/farm-planner?crop=${encodeURIComponent(selectedCrop)}&farm_area_acres=${areaAcres}&sowing_date=${sowingDate}`, {
      method: 'POST'
    }),
    onSuccess: (data) => setPlanResult(data)
  });

  // Crop Rotation Mutation
  const rotationMutation = useMutation({
    mutationFn: () => apiRequest('/intelligence/crop-rotation', {
      method: 'POST',
      body: JSON.stringify({
        farm_id: 'FARM-01',
        previous_crops: prevCrops,
        soil_type: 'Alluvial',
        irrigation_available: true
      })
    }),
    onSuccess: (data) => setRotationResult(data)
  });

  const handleGeneratePlan = (e) => {
    e.preventDefault();
    planMutation.mutate();
  };

  const handleCalculateRotation = (e) => {
    e.preventDefault();
    rotationMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
        <h1 className="text-2xl font-bold font-display text-slate-900 mb-1 flex items-center gap-2">
          <CalendarDays className="w-7 h-7 text-forest-800" />
          AI Farm Planner & Crop Rotation Optimizer
        </h1>
        <p className="text-sm text-slate-600">
          Chronological full-season crop calendars, input milestones, critical irrigation alerts, and soil-enriching crop sequences.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Section 27: AI Farm Planner */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-forest-800" />
            Full Season AI Farm Planner (Section 27)
          </h2>
          <p className="text-xs text-slate-500">
            Generate an exact timeline from basal soil preparation till mandi transport.
          </p>

          <form onSubmit={handleGeneratePlan} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Target Crop</label>
              <select
                value={selectedCrop}
                onChange={(e) => setSelectedCrop(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
              >
                <option value="Wheat">Wheat (Rabi)</option>
                <option value="Mustard">Mustard (Rabi)</option>
                <option value="Paddy">Paddy / Rice (Kharif)</option>
                <option value="Maize">Maize (Kharif)</option>
                <option value="Potato">Potato (Rabi)</option>
                <option value="Tomato">Tomato (Vegetables)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area (Acres)</label>
              <input
                type="number"
                step="0.5"
                value={areaAcres}
                onChange={(e) => setAreaAcres(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Sowing Date</label>
              <input
                type="date"
                value={sowingDate}
                onChange={(e) => setSowingDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={planMutation.isPending}
                className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                {planMutation.isPending ? 'Generating Chronological Plan...' : 'Generate Farm Schedule'}
              </button>
            </div>
          </form>

          {planResult && (
            <div className="space-y-4 pt-3 border-t border-slate-100">
              <div className="p-3 bg-emerald-50 rounded-xl text-xs text-emerald-900 flex justify-between">
                <span>Crop Duration: <strong>{planResult.total_crop_duration_days} Days</strong></span>
                <span>Expected Harvest: <strong>{planResult.expected_harvest_date}</strong></span>
              </div>

              <div className="space-y-3">
                {planResult.phases?.map((p, idx) => (
                  <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-[#FCFDFD] text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <strong className="text-slate-900">{p.phase_name}</strong>
                      <span className="text-[10px] text-slate-400">{p.days_after_sowing}</span>
                    </div>
                    <div className="text-[11px] text-indigo-700 font-semibold mb-1">Window: {p.target_date_window}</div>
                    <ul className="list-disc list-inside text-slate-600 space-y-0.5">
                      {p.activities?.map((act, aIdx) => (
                        <li key={aIdx}>{act}</li>
                      ))}
                    </ul>
                    <div className="mt-2 text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded">
                      💧 {p.irrigation_flag}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Section 26: Crop Rotation Optimizer */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-emerald-700" />
            Crop Rotation & Soil Replenishment Optimizer (Section 26)
          </h2>
          <p className="text-xs text-slate-500">
            Break pest cycles, restore soil organic matter, and optimize biological nitrogen fixation.
          </p>

          <form onSubmit={handleCalculateRotation} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Previous 2 Crops Grown on Plot</label>
              <input
                type="text"
                value={prevCrops.join(', ')}
                onChange={(e) => setPrevCrops(e.target.value.split(',').map(s => s.trim()))}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
                placeholder="e.g. Paddy, Wheat"
              />
            </div>

            <button
              type="submit"
              disabled={rotationMutation.isPending}
              className="w-full py-2.5 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-semibold text-xs shadow-xs transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4 text-emerald-400" />
              {rotationMutation.isPending ? 'Optimizing Sequence...' : 'Recommend Optimal Next Crop'}
            </button>
          </form>

          {rotationMutation.isError && (
            <HumanAIErrorCard error={rotationMutation.error} moduleName="Crop Rotation Optimizer" />
          )}

          {rotationResult && (
            <HumanAIResultCard
              buildExplanation={(lang) =>
                formatModuleAdvisory({
                  lang,
                  title: pickText(
                    lang,
                    `Recommended Next Crop(s): ${(rotationResult.recommended_next_crops || []).join(', ')}`,
                    `अगली अनुशंसित फसल: ${(rotationResult.recommended_next_crops || []).join(', ')}`,
                    `Agli Anushansit Fasal: ${(rotationResult.recommended_next_crops || []).join(', ')}`
                  ),
                  evidenceType: 'AGRONOMIC_BASELINE',
                  metrics: [
                    { label: pickText(lang, 'Ideal 3-Season Sequence', '3-सीजन फसल चक्र', '3-Season Sequence'), value: (rotationResult.recommended_sequence || []).join(' → ') },
                  ],
                  simpleExplanation: `${rotationResult.nitrogen_fixation_benefit || ''} ${rotationResult.pest_cycle_break_effect || ''}`.trim(),
                  recommendedActions: [
                    pickText(lang, 'Include a pulse/legume crop (such as Moong or Chickpea) between cereal cycles to naturally restore soil nitrogen and break weed/pest chains.', 'अनाज फसलों के बीच दलहनी फसल (जैसे मूंग या चना) लेने से मिट्टी में प्राकृतिक नाइट्रोजन बढ़ता है और कीट चक्र टूटता है।', 'Anaj faslon ke beech moong ya chana lene se mitti ki taqat badhti hai.'),
                  ],
                  whyRecommended: pickText(lang, `Based on your previous plot history (${prevCrops.join(', ')}) and ICAR sustainable crop-rotation principles.`, `पिछली फसलों (${prevCrops.join(', ')}) और ICAR फसल-चक्र सिद्धांतों के आधार पर।`, `Pichhli faslon (${prevCrops.join(', ')}) ke aadhar par.`),
                  dataSource: 'ICAR Sustainable Crop Rotation Advisory',
                  technicalDetails: rotationResult,
                })
              }
              compact
            />
          )}
        </div>
      </div>
    </div>
  );
}
