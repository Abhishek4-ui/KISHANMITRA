import React, { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  HelpCircle,
  ShieldAlert,
  ChevronDown,
  Clock,
  Database,
  TrendingUp,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  EVIDENCE_TYPES,
  normalizeLang,
  pickText,
  formatErrorExplanation,
} from '../utils/aiExplanationFormatter';

const EVIDENCE_STYLES = {
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  indigo: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  amber: 'bg-amber-50 text-amber-900 border-amber-200',
  teal: 'bg-teal-50 text-teal-800 border-teal-200',
  purple: 'bg-purple-50 text-purple-900 border-purple-200',
  rose: 'bg-rose-50 text-rose-800 border-rose-200',
};

const RISK_STYLES = {
  low: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  moderate: 'bg-amber-100 text-amber-900 border-amber-300',
  high: 'bg-rose-100 text-rose-900 border-rose-300',
  critical: 'bg-rose-600 text-white border-rose-700',
};

function getRiskLabel(riskLevel, lang) {
  if (!riskLevel) return null;
  const r = String(riskLevel).toLowerCase();
  if (r.includes('critical')) return { key: 'critical', text: pickText(lang, 'Critical Risk', 'अति गंभीर जोखिम (Critical)', 'Ati Gambhir Jokhim (Critical)') };
  if (r.includes('high') || r.includes('severe')) return { key: 'high', text: pickText(lang, 'High Risk', 'उच्च जोखिम (High)', 'Uchch Jokhim (High)') };
  if (r.includes('moderate') || r.includes('medium')) return { key: 'moderate', text: pickText(lang, 'Moderate Risk', 'मध्यम जोखिम (Moderate)', 'Madhyam Jokhim (Moderate)') };
  if (r.includes('low') || r.includes('healthy')) return { key: 'low', text: pickText(lang, 'Low Risk', 'कम जोखिम (Low)', 'Kam Jokhim (Low)') };
  return null;
}

/**
 * Standard Human-Friendly AI Result Presentation Component.
 * Accepts either:
 * - `explanation`: pre-formatted object from aiExplanationFormatter.js, OR
 * - `buildExplanation`: (lang) => formatted object (enables instant card-level EN/HI/Hinglish switching).
 */
export default function HumanAIResultCard({
  explanation,
  buildExplanation,
  compact = false,
  className = '',
}) {
  const auth = useAuth();
  const globalLang = normalizeLang(auth?.language || 'en');
  const [localLang, setLocalLang] = useState(null);
  const activeLang = localLang || globalLang;

  const data = typeof buildExplanation === 'function' ? buildExplanation(activeLang) : explanation;
  if (!data) return null;

  const evMeta = EVIDENCE_TYPES[data.evidenceType] || EVIDENCE_TYPES.AGRONOMIC_BASELINE;
  const evBadgeClass = EVIDENCE_STYLES[evMeta.tone] || EVIDENCE_STYLES.teal;
  const riskMeta = getRiskLabel(data.riskLevel, activeLang);

  return (
    <section
      aria-label={data.title}
      className={`bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden ${className}`}
    >
      {/* Top Status Strip: Evidence Type + Risk Level + Quick Language Switch */}
      <div className="px-4 sm:px-5 py-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${evBadgeClass}`}>
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            {evMeta[activeLang] || evMeta.en}
          </span>
          {riskMeta && (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${RISK_STYLES[riskMeta.key]}`}>
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
              {riskMeta.text}
            </span>
          )}
        </div>

        {typeof buildExplanation === 'function' && (
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[11px]">
            {[
              { code: 'hi', label: 'हिन्दी' },
              { code: 'en', label: 'English' },
              { code: 'hinglish', label: 'Hinglish' },
            ].map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLocalLang(opt.code)}
                className={`px-2 py-0.5 rounded-md font-semibold transition-colors ${
                  activeLang === opt.code
                    ? 'bg-forest-800 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Readable Body */}
      <div className={`p-4 sm:p-5 space-y-4 ${compact ? 'text-xs' : 'text-sm'}`}>
        {/* 1. Clear Result Heading */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-0.5">
            {pickText(activeLang, 'Result — What We Found', 'परिणाम — क्या पता चला', 'Result — Kya Pata Chala')}
          </div>
          <h3 className="text-base sm:text-lg font-display font-bold text-slate-900 leading-snug">
            {data.title}
          </h3>
        </div>

        {/* 2. Key Numerical Metrics with Units & Context */}
        {Array.isArray(data.metrics) && data.metrics.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {data.metrics.map((m, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div className="text-[11px] font-medium text-slate-500 leading-tight mb-1">
                  {m.label}
                </div>
                <div className="text-sm font-bold text-slate-900 break-words">
                  {m.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3. Simple Explanation */}
        {data.simpleExplanation && (
          <div className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
            <div className="text-xs font-bold text-emerald-900 mb-1 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-700 shrink-0" />
              {pickText(activeLang, 'What This Means for Your Farm', 'आपके खेत के लिए इसका सरल मतलब', 'Aapke Khet Ke Liye Iska Matlab')}
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {data.simpleExplanation}
            </p>
          </div>
        )}

        {/* 4. Recommended Next Actions */}
        {Array.isArray(data.recommendedActions) && data.recommendedActions.length > 0 && (
          <div className="p-3.5 rounded-xl bg-white border border-slate-200">
            <div className="text-xs font-bold text-slate-900 mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-forest-800 shrink-0" />
              {pickText(activeLang, 'Recommended Next Step', 'अब किसान को क्या करना चाहिए', 'Ab Kya Karna Chahiye')}
            </div>
            <ul className="space-y-1.5">
              {data.recommendedActions.map((act, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-forest-800 text-white text-[10px] font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 5. Why This Recommendation + Optional Confidence */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.whyRecommended && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                {pickText(activeLang, 'Why This Recommendation', 'यह सलाह क्यों दी गई', 'Yeh Salah Kyon Di Gayi')}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{data.whyRecommended}</p>
            </div>
          )}

          {data.confidence && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1.5">
                <span>{data.confidence.label}</span>
                <span className="text-forest-800">{data.confidence.percent}% ({data.confidence.level})</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 overflow-hidden mb-1.5">
                <div
                  className={`h-full rounded-full ${
                    data.confidence.percent >= 85
                      ? 'bg-emerald-600'
                      : data.confidence.percent >= 70
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${data.confidence.percent}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-600 leading-snug">{data.confidence.note}</p>
            </div>
          )}
        </div>

        {/* 6. Previous Record Comparison (only when available) */}
        {data.previousComparison && (
          <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-950 flex items-start gap-2">
            <TrendingUp className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">
                {pickText(activeLang, 'Comparison with Previous Record: ', 'पिछले रिकॉर्ड से तुलना: ', 'Pichhle Record Se Tulna: ')}
              </span>
              {data.previousComparison}
            </div>
          </div>
        )}

        {/* 7. Limitations, Uncertainty & Safety Precautions */}
        {data.limitations && (
          <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">
                {pickText(activeLang, 'Important Limitations & Precaution: ', 'सीमाएं एवं सावधानी: ', 'Zaroori Savdhani: ')}
              </span>
              {data.limitations}
            </div>
          </div>
        )}

        {/* 8. Data Source & Last Updated Footer + Collapsible Technical Details */}
        <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <strong className="text-slate-600">
                {pickText(activeLang, 'Source:', 'स्रोत:', 'Source:')}
              </strong>{' '}
              {data.dataSource || 'KishanMitra Agronomic Repository'}
            </span>
            {data.lastUpdated && (
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {pickText(activeLang, 'Updated:', 'अद्यतन:', 'Updated:')} {data.lastUpdated}
              </span>
            )}
          </div>

          {data.technicalDetails && (
            <details className="group rounded-xl border border-slate-200 bg-slate-50/70">
              <summary className="cursor-pointer list-none px-3 py-2 text-[11px] font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-between">
                <span>
                  {pickText(
                    activeLang,
                    'Technical Details (Optional — For Agronomists & Developers)',
                    'तकनीकी विवरण (वैकल्पिक — कृषि वैज्ञानिकों व डेवलपर्स के लिए)',
                    'Technical Details (Optional)'
                  )}
                </span>
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-3 pb-3 pt-1 border-t border-slate-200">
                <pre className="text-[10px] font-mono text-slate-600 overflow-x-auto max-h-56 whitespace-pre-wrap break-words">
                  {JSON.stringify(data.technicalDetails, null, 2)}
                </pre>
              </div>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Graceful Error / Model Unavailable Card — never exposes raw stack traces or JSON as primary message.
 */
export function HumanAIErrorCard({ error, moduleName = 'AI Advisory', className = '' }) {
  if (!error) return null;
  const msg = typeof error === 'string' ? error : error?.message || 'Service temporarily unavailable';
  return (
    <HumanAIResultCard
      buildExplanation={(lang) => formatErrorExplanation(msg, moduleName, lang)}
      className={className}
    />
  );
}
