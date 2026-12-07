import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import {
  formatDiseaseResult,
  formatSeverityResult,
  formatPestResult,
  formatWeedResult,
  formatNutrientResult,
  formatOCRResult,
  formatModuleAdvisory,
  pickText,
} from '../../utils/aiExplanationFormatter';
import {
  Stethoscope,
  Upload,
  Camera,
  AlertCircle,
  CheckCircle2,
  Bug,
  ShieldCheck,
  Leaf,
  FlaskConical,
  Activity,
  Sparkles,
  FileText,
  Award,
  Layers
} from 'lucide-react';

export default function CropDoctorPage() {
  const [activeTab, setActiveTab] = useState('disease'); // disease, severity, pest, weed, deficiency, quality, ocr
  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState(null);
  const [uploadedFileMeta, setUploadedFileMeta] = useState(null);
  const [symptomsInput, setSymptomsInput] = useState('');
  const [history, setHistory] = useState([]);

  // Additional form states
  const [moisturePct, setMoisturePct] = useState(13.2);
  const [foreignMatterPct, setForeignMatterPct] = useState(1.1);
  const [brokenPct, setBrokenPct] = useState(2.5);
  const [docType, setDocType] = useState('Khasra / Khatauni (Land Record)');

  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const supportedCrops = [
    'Rice', 'Wheat', 'Maize', 'Tomato', 'Potato',
    'Cotton', 'Sugarcane', 'Groundnut', 'Soybean', 'Mustard', 'Chilli'
  ];

  const loadHistory = async () => {
    try {
      const items = await apiRequest('/doctor/history');
      if (Array.isArray(items)) setHistory(items);
    } catch {
      // non-fatal
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setError('');
    if (!file) return;

    const maxBytes = 10 * 1024 * 1024;
    if (file.size === 0) {
      setError('Selected file is empty (0 bytes). Please choose a valid photo or document.');
      return;
    }
    if (file.size > maxBytes) {
      setError('Selected file exceeds the 10 MB maximum size limit. Please upload a smaller file.');
      return;
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const allowedImageExts = ['jpg', 'jpeg', 'png', 'webp'];
    const allowedOcrExts = ['jpg', 'jpeg', 'png', 'webp', 'pdf'];
    const allowed = activeTab === 'ocr' ? allowedOcrExts : allowedImageExts;

    if (!allowed.includes(ext)) {
      setError(
        activeTab === 'ocr'
          ? `Unsupported document format '.${ext}'. Please upload PDF, JPG, PNG, or WEBP.`
          : `Unsupported image format '.${ext}'. Please upload JPG, JPEG, PNG, or WEBP.`
      );
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadedFileMeta({ name: file.name, ext, size: file.size, isPdf: ext === 'pdf' });
      setImagePreview(ext === 'pdf' ? 'PDF_DOCUMENT' : reader.result);
      setImageBase64(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDiagnose = async (e) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'ocr' && !imageBase64) {
      setError('Please upload a PDF or image scan of your agricultural document before running OCR.');
      return;
    }
    if (activeTab === 'severity' && !imageBase64) {
      setError('Please upload a leaf photo to measure disease severity area.');
      return;
    }

    setLoading(true);

    try {
      if (activeTab === 'disease') {
        const res = await apiRequest('/doctor/disease', {
          method: 'POST',
          body: JSON.stringify({
            crop: selectedCrop,
            image_base64: imageBase64,
            symptoms_observed: symptomsInput
          })
        });
        setDiagnosisResult({ type: 'disease', ...res });
        loadHistory();
      } else if (activeTab === 'severity') {
        const res = await apiRequest('/doctor/severity', {
          method: 'POST',
          body: JSON.stringify({
            image_base64: imageBase64,
            crop: selectedCrop
          })
        });
        setDiagnosisResult({ type: 'severity', ...res });
      } else if (activeTab === 'pest') {
        const res = await apiRequest('/doctor/pest', {
          method: 'POST',
          body: JSON.stringify({
            crop: selectedCrop,
            image_base64: imageBase64,
            observations: symptomsInput
          })
        });
        setDiagnosisResult({ type: 'pest', ...res });
      } else if (activeTab === 'weed') {
        const res = await apiRequest('/doctor/weed', {
          method: 'POST',
          body: JSON.stringify({
            crop: selectedCrop,
            image_base64: imageBase64,
            crop_stage: symptomsInput || 'Vegetative'
          })
        });
        setDiagnosisResult({ type: 'weed', ...res });
      } else if (activeTab === 'deficiency') {
        const res = await apiRequest('/doctor/nutrient-deficiency', {
          method: 'POST',
          body: JSON.stringify({
            crop: selectedCrop,
            leaf_symptoms: symptomsInput || 'Interveinal yellowing on older lower leaves',
            visual_symptoms: symptomsInput || 'Interveinal yellowing on older lower leaves',
            image_base64: imageBase64
          })
        });
        setDiagnosisResult({ type: 'deficiency', ...res });
      } else if (activeTab === 'quality') {
        const res = await apiRequest('/allied/quality/grade', {
          method: 'POST',
          body: JSON.stringify({
            commodity: selectedCrop,
            moisture_content_pct: Number(moisturePct),
            foreign_matter_pct: Number(foreignMatterPct),
            broken_damaged_pct: Number(brokenPct),
            image_base64: imageBase64
          })
        });
        setDiagnosisResult({ type: 'quality', ...res });
      } else if (activeTab === 'ocr') {
        const fileExt = uploadedFileMeta?.ext || 'jpg';
        const res = await apiRequest('/allied/ocr/analyze', {
          method: 'POST',
          body: JSON.stringify({
            document_type: docType,
            document_base64: imageBase64,
            file_name: uploadedFileMeta?.name || `document.${fileExt}`,
            file_format: fileExt.toUpperCase(),
            strict_validation: true
          })
        });
        setDiagnosisResult({ type: 'ocr', ...res });
      }
    } catch (err) {
      setError(err.message || 'Diagnostic failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
        <h1 className="text-2xl font-bold font-display text-slate-900 mb-1 flex items-center gap-2">
          <Stethoscope className="w-7 h-7 text-forest-800" />
          AI Crop Diagnostics & Vision Center
        </h1>
        <p className="text-sm text-slate-600">
          Instant multi-crop leaf diagnosis, severity quantification, pest scouting, weed classification, nutrient screening, quality grading, and document OCR.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-surface-border bg-white rounded-t-2xl px-4 pt-2 gap-2 overflow-x-auto">
        {[
          { id: 'disease', label: '3. Crop Disease Detection', icon: Stethoscope },
          { id: 'severity', label: '4. Severity Analysis', icon: Activity },
          { id: 'pest', label: '5. AI Pest Detection', icon: Bug },
          { id: 'weed', label: '6. Weed Recognition', icon: Leaf },
          { id: 'deficiency', label: '7. Nutrient Deficiency', icon: FlaskConical },
          { id: 'quality', label: '28. Crop Quality Grading', icon: Award },
          { id: 'ocr', label: '30. Document OCR', icon: FileText }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setDiagnosisResult(null);
              }}
              className={`flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                active
                  ? 'border-forest-800 text-forest-800 bg-forest-50/50 rounded-t-lg'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-5">
          <h2 className="text-base font-bold text-slate-900 flex items-center justify-between">
            <span>Diagnostic Input & Photo Upload</span>
            <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">Algorithmic Vision & ICAR Symptom AI</span>
          </h2>

          <form onSubmit={handleDiagnose} className="space-y-4">
            {activeTab !== 'ocr' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Crop / Commodity</label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
                >
                  {supportedCrops.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            {activeTab === 'ocr' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Agricultural Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
                >
                  <option value="Khasra / Khatauni (Land Record)">Khasra / Khatauni (Land Revenue Record)</option>
                  <option value="Soil Health Card">Soil Health Card (Department of Agriculture)</option>
                  <option value="Mandi Auction Receipt">Mandi APMC Electronic Receipt</option>
                  <option value="Kisan Credit Card (KCC)">Kisan Credit Card Passbook</option>
                </select>
              </div>
            )}

            {/* Quality Specific Inputs */}
            {activeTab === 'quality' && (
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Moisture (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={moisturePct}
                    onChange={(e) => setMoisturePct(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Foreign Matter (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={foreignMatterPct}
                    onChange={(e) => setForeignMatterPct(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Broken Grain (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={brokenPct}
                    onChange={(e) => setBrokenPct(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none"
                  />
                </div>
              </div>
            )}

            {/* Photo / File Upload Zone */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {activeTab === 'ocr' ? 'Upload Document Scan / Photo' : 'Upload Leaf / Pest / Grain Photo'}
              </label>
              <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-slate-300 border-dashed rounded-xl hover:border-forest-800 transition-colors bg-[#FAFBF9]">
                <div className="space-y-1 text-center">
                  {imagePreview ? (
                    <div className="space-y-2">
                      {imagePreview === 'PDF_DOCUMENT' ? (
                        <div className="mx-auto inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold">
                          <FileText className="w-5 h-5 text-indigo-600" />
                          <span>{uploadedFileMeta?.name || 'Document.pdf'} ({Math.max(1, Math.round((uploadedFileMeta?.size || 0) / 1024))} KB)</span>
                        </div>
                      ) : (
                        <img src={imagePreview} alt="Preview" className="mx-auto h-36 w-auto rounded-lg object-contain" />
                      )}
                      <div>
                        <button
                          type="button"
                          onClick={() => { setImagePreview(null); setImageBase64(null); setUploadedFileMeta(null); }}
                          className="text-xs text-rose-600 font-semibold"
                        >
                          Remove File
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-10 w-10 text-slate-400" />
                      <div className="flex text-xs text-slate-600 justify-center">
                        <label className="relative cursor-pointer font-bold text-forest-800 hover:underline">
                          <span>Upload a file</span>
                          <input
                            type="file"
                            accept={activeTab === 'ocr' ? 'image/jpeg,image/png,image/webp,application/pdf,.pdf' : 'image/jpeg,image/png,image/webp'}
                            className="sr-only"
                            onChange={handleFileChange}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {activeTab === 'ocr' ? 'PDF, PNG, JPG, JPEG, WEBP up to 10MB' : 'PNG, JPG, JPEG, WEBP up to 10MB'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Symptoms / Notes input */}
            {activeTab !== 'quality' && activeTab !== 'ocr' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Observed Symptoms / Physical Signs</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Yellow stripes on leaves, powdery coating on undersides, leaf margin curling..."
                  value={symptomsInput}
                  onChange={(e) => setSymptomsInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 outline-none"
                />
              </div>
            )}

            {error && (
              <HumanAIErrorCard error={error} moduleName="AI Crop Doctor" />
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-forest-800 hover:bg-forest-900 text-white font-semibold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-emerald-400" />
              {loading ? 'Analyzing Leaf & Symptoms...' : 'Run Real-Time Diagnosis'}
            </button>
          </form>
        </div>

        {/* Diagnosis Results Display */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center justify-between">
              <span>Scientific Diagnosis & Advisory</span>
              {diagnosisResult && (
                <span className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold">
                  Verified Analysis
                </span>
              )}
            </h2>

            {!diagnosisResult ? (
              <div className="py-16 text-center text-slate-400 text-xs">
                <Stethoscope className="w-12 h-12 mx-auto text-slate-300 mb-2 stroke-1" />
                Upload a photo or enter field symptoms on the left to view top diagnosis, severity score, and CIBRC-approved IPM treatments.
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* 1. Disease Detection Result */}
                {diagnosisResult.type === 'disease' && (
                  <HumanAIResultCard
                    buildExplanation={(lang) => formatDiseaseResult(diagnosisResult, selectedCrop, lang)}
                  />
                )}

                {/* 2. Severity Analysis Result */}
                {diagnosisResult.type === 'severity' && (
                  <HumanAIResultCard
                    buildExplanation={(lang) => formatSeverityResult(diagnosisResult, selectedCrop, lang)}
                  />
                )}

                {/* 3. Pest Result */}
                {diagnosisResult.type === 'pest' && (
                  <HumanAIResultCard
                    buildExplanation={(lang) => formatPestResult(diagnosisResult, selectedCrop, lang)}
                  />
                )}

                {/* 3b. Weed Result */}
                {diagnosisResult.type === 'weed' && (
                  <HumanAIResultCard
                    buildExplanation={(lang) => formatWeedResult(diagnosisResult, selectedCrop, lang)}
                  />
                )}

                {/* 3c. Nutrient Deficiency Result */}
                {(diagnosisResult.type === 'deficiency' || diagnosisResult.type === 'nutrient') && (
                  <HumanAIResultCard
                    buildExplanation={(lang) => formatNutrientResult(diagnosisResult, selectedCrop, lang)}
                  />
                )}

                {/* 4. Quality & Storage Shelf-Life Result */}
                {diagnosisResult.type === 'quality' && (
                  <HumanAIResultCard
                    buildExplanation={(lang) =>
                      formatModuleAdvisory({
                        lang,
                        title: pickText(
                          lang,
                          `Grain Quality Grade: ${diagnosisResult.determined_quality_grade || 'Graded'}`,
                          `अनाज गुणवत्ता ग्रेड: ${diagnosisResult.determined_quality_grade || 'ग्रेडेड'}`,
                          `Grain Quality Grade: ${diagnosisResult.determined_quality_grade || 'Graded'}`
                        ),
                        evidenceType: 'AGRONOMIC_BASELINE',
                        riskLevel: String(diagnosisResult.determined_quality_grade || '').includes('C') ? 'Moderate' : 'Low',
                        metrics: [
                          { label: pickText(lang, 'Grade', 'ग्रेड', 'Grade'), value: diagnosisResult.determined_quality_grade || 'Standard' },
                          ...(diagnosisResult.estimated_safe_shelf_life_days ? [{ label: pickText(lang, 'Safe Shelf Life', 'सुरक्षित भंडारण अवधि', 'Safe Storage'), value: `${diagnosisResult.estimated_safe_shelf_life_days} Days` }] : []),
                          ...(diagnosisResult.recommended_storage_conditions?.max_relative_humidity_pct ? [{ label: pickText(lang, 'Max Safe Humidity', 'अधिकतम सुरक्षित नमी', 'Max Humidity'), value: `< ${diagnosisResult.recommended_storage_conditions.max_relative_humidity_pct}% RH` }] : []),
                        ],
                        simpleExplanation: diagnosisResult.fci_specification_match || pickText(lang, 'Graded against AGMARK / FCI grain moisture and foreign-matter standards to help you negotiate fair mandi pricing and avoid storage spoilage.', 'AGMARK / FCI नमी और कचरा मानकों पर ग्रेड तय किया गया है ताकि मंडी में उचित मूल्य मिले और भंडारण में अनाज खराब न हो।', 'AGMARK/FCI moisture standards par grade nikala gaya hai.'),
                        recommendedActions: [
                          pickText(lang, 'Dry grain to safe moisture (<12% for wheat/paddy) before sealing in hermetic bags or warehouse stacks.', 'बोरी या गोदाम में रखने से पहले अनाज को सुरक्षित नमी (<12%) तक अच्छी तरह सुखाएं।', 'Bori mein bharne se pehle anaj ko 12% nami se neeche sukhayein.'),
                        ],
                        whyRecommended: pickText(lang, 'Based on ICAR-CIPHET post-harvest safe storage moisture and FCI FAQ grading thresholds.', 'ICAR-CIPHET भंडारण मानकों और FCI गुणवत्ता नियमों पर आधारित।', 'ICAR-CIPHET aur FCI grading thresholds par aadharit.'),
                        dataSource: 'AGMARK / FCI & ICAR-CIPHET Ludhiana Standards',
                        technicalDetails: diagnosisResult,
                      })
                    }
                  />
                )}

                {/* 5. Document OCR Result */}
                {diagnosisResult.type === 'ocr' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                      <span className="text-xs font-bold text-indigo-900">
                        {diagnosisResult.document_type} ({diagnosisResult.status || 'PENDING_FARMER_CONFIRMATION'})
                      </span>
                      {diagnosisResult.status === 'CONFIRMED' ? (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-lg flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Synced to Records
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              setLoading(true);
                              const docId = diagnosisResult.document_id || 'sample-doc';
                              const conf = await apiRequest(`/allied/ocr/${docId}/confirm`, {
                                method: 'POST',
                                body: JSON.stringify({ verified_data: diagnosisResult.extracted_data })
                              });
                              setDiagnosisResult(prev => ({ ...prev, status: 'CONFIRMED', confirmation: conf }));
                            } catch (err) {
                              setError('Confirmation failed: ' + err.message);
                            } finally {
                              setLoading(false);
                            }
                          }}
                          className="px-3 py-1.5 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-lg transition-colors shadow-xs"
                        >
                          Confirm & Sync to Records
                        </button>
                      )}
                    </div>
                    {diagnosisResult.confirmation && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium">
                        {diagnosisResult.confirmation.message}
                      </div>
                    )}
                    <HumanAIResultCard
                      buildExplanation={(lang) => formatOCRResult(diagnosisResult, lang)}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-2">
            <span>Reference: ICAR-IARI & CIBRC Agricultural Guidelines</span>
            <span>Screening aid — verify with local KVK for severe outbreaks</span>
          </div>
        </div>
      </div>

      {/* Persisted Diagnosis History */}
      {history.length > 0 && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between">
            <span>Recent Saved Diagnoses ({history.length})</span>
            <span className="text-[11px] font-medium text-slate-500">Persisted in your private farmer account</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 6).map((item) => (
              <div key={item.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-slate-900">{item.crop}</span>
                  <span className="text-[10px] text-slate-500">{item.timestamp?.slice(0, 10)}</span>
                </div>
                <p className="text-emerald-800 font-semibold truncate">
                  {item.top_prediction?.disease_name || 'Analyzed'}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Severity: {item.affected_area_percentage ?? 0}% • Confidence:{' '}
                  {item.top_prediction?.confidence ? `${Math.round(item.top_prediction.confidence * 100)}%` : 'N/A'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
