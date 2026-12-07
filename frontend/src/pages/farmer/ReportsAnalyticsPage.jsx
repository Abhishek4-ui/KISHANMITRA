import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import HumanAIResultCard from '../../components/HumanAIResultCard';
import { formatModuleAdvisory, formatINR, pickText } from '../../utils/aiExplanationFormatter';
import {
  BarChart3,
  TrendingUp,
  Download,
  Printer,
  Calendar,
  Layers,
  Sparkles,
  PieChart,
  FileSpreadsheet,
  CheckCircle2,
  Receipt
} from 'lucide-react';

export default function ReportsAnalyticsPage() {
  const [selectedReportType, setSelectedReportType] = useState('finance'); // finance, inventory, harvest

  const { data: performance = {}, isLoading } = useQuery({
    queryKey: ['reports-farm-performance'],
    queryFn: () => apiRequest('/reports/farm-performance')
  });

  const handleDownloadCSV = (type) => {
    const token = localStorage.getItem('token');
    const url = `/api/v1/reports/export/csv?report_type=${type}`;
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `kishanmitra_${type}_report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        Generating authenticated farm performance report...
      </div>
    );
  }

  const fin = performance.financial_performance || {};
  const inv = performance.inventory_status || {};
  const agro = performance.agronomic_indicators || {};

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-slate-900 mb-1 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-forest-800" />
            Farm Reports & Seasonal Analytics
          </h1>
          <p className="text-sm text-slate-600">
            Real performance summaries aggregated directly from your farm activity logs, inventory valuation, and mandi sales.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDownloadCSV('finance')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold hover:bg-emerald-100 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export P&L (CSV)
          </button>

          <button
            onClick={() => handleDownloadCSV('inventory')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 text-blue-800 border border-blue-200 rounded-xl text-xs font-semibold hover:bg-blue-100 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Inventory (CSV)
          </button>

          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Plain-Language Executive Financial Summary */}
      <HumanAIResultCard
        buildExplanation={(lang) => {
          const netProfit = fin.net_farm_profit_inr ?? fin.net_profit_inr ?? 0;
          return formatModuleAdvisory({
            lang,
            title: pickText(
              lang,
              `Seasonal Farm Summary: Net Profit ${formatINR(netProfit)} (Margin: ${fin.profit_margin_pct || 0}%)`,
              `मौसमी खेती सारांश: शुद्ध मुनाफा ${formatINR(netProfit)} (मार्जिन: ${fin.profit_margin_pct || 0}%)`,
              `Seasonal Summary: Shuddh Munafa ${formatINR(netProfit)} (Margin: ${fin.profit_margin_pct || 0}%)`
            ),
            evidenceType: 'ACTUAL_OBSERVATION',
            riskLevel: netProfit < 0 ? 'High' : 'Low',
            metrics: [
              { label: pickText(lang, 'Gross Revenue', 'कुल आय', 'Gross Revenue'), value: formatINR(fin.gross_revenue_inr || 0) },
              { label: pickText(lang, 'Operational Costs', 'कुल खर्च', 'Total Costs'), value: formatINR(fin.operational_costs_inr || 0) },
              { label: pickText(lang, 'Net Farm Profit', 'शुद्ध मुनाफा', 'Net Profit'), value: formatINR(netProfit) },
              { label: pickText(lang, 'Inventory Stock Value', 'स्टॉक मूल्य', 'Stock Value'), value: formatINR(inv.total_inventory_valuation_inr || 0) },
            ],
            simpleExplanation: pickText(
              lang,
              `Across your recorded farm ledger, total income is ${formatINR(fin.gross_revenue_inr || 0)} against costs of ${formatINR(fin.operational_costs_inr || 0)}, leaving an estimated net profit of ${formatINR(netProfit)} (${formatINR(fin.net_profit_per_acre_inr || 0)}/acre).`,
              `आपके दर्ज बहीखाते के अनुसार कुल आय ${formatINR(fin.gross_revenue_inr || 0)} और कुल खर्च ${formatINR(fin.operational_costs_inr || 0)} है, जिससे लगभग ${formatINR(netProfit)} (${formatINR(fin.net_profit_per_acre_inr || 0)}/एकड़) शुद्ध बचत हुई।`,
              `Kul aay ${formatINR(fin.gross_revenue_inr || 0)} aur kharch ${formatINR(fin.operational_costs_inr || 0)} ke baad shuddh bachat ${formatINR(netProfit)} hai.`
            ),
            recommendedActions: [
              pickText(lang, 'Export the CSV P&L report for KCC bank renewal or seasonal tax/subsidy documentation.', 'KCC बैंक नवीनीकरण या सब्सिडी दस्तावेज़ों के लिए ऊपर दिए बटन से CSV रिपोर्ट डाउनलोड करें।', 'KCC renewal ke liye upar se CSV report download karke rakhein.'),
            ],
            whyRecommended: pickText(lang, 'Aggregated directly from your farm expense ledger, mandi sales, and inventory valuations.', 'आपके फार्म बहीखाते, मंडी बिक्री और स्टॉक मूल्यांकन से सीधे जोड़ा गया।', 'Aapke farm ledger aur stock valuation se seedhe nikala gaya.'),
            dataSource: `KishanMitra Farm Performance Analytics (${performance.report_id || 'LIVE'})`,
            lastUpdated: performance.generated_at,
            technicalDetails: performance,
          });
        }}
        compact
      />

      {/* KPI Performance Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Gross Farm Revenue</div>
          <div className="text-xl font-bold text-slate-900 font-display">
            ₹{(fin.gross_revenue_inr || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Mandi Sales & Produce Realization
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Operational Costs</div>
          <div className="text-xl font-bold text-slate-900 font-display">
            ₹{(fin.operational_costs_inr || 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-500 font-medium mt-1">
            Inputs, Labour, Machine Rental & Fuel
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Net Farm Profit</div>
          <div className="text-xl font-bold text-emerald-700 font-display">
            ₹{(fin.net_farm_profit_inr ?? fin.net_profit_inr ?? 0).toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-emerald-600 font-medium mt-1">
            Margin: {fin.profit_margin_pct || 0}% • ₹{(fin.net_profit_per_acre_inr || 0).toLocaleString()}/acre
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Inventory Valuation</div>
          <div className="text-xl font-bold text-slate-900 font-display">
            ₹{(inv.total_inventory_valuation_inr || 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-blue-600 font-medium mt-1">
            {inv.total_items_in_stock || 0} Stock Items • {inv.low_stock_items_count || 0} Need Reorder
          </div>
        </div>
      </div>

      {/* Agronomic & Environmental Health Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-forest-800" /> Agronomic Health Benchmarks
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Soil Health Baseline:</span>
              <span className="font-semibold text-slate-800">{agro.soil_health_rating}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Irrigation Efficiency (FAO-56):</span>
              <span className="font-semibold text-emerald-700">{agro.irrigation_efficiency_pct}%</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Canopy Satellite Vigor:</span>
              <span className="font-semibold text-slate-800">{agro.satellite_canopy_vigor}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Average Realized Yield:</span>
              <span className="font-semibold text-slate-800">{agro.average_wheat_yield_tonnes_ha} T/Ha</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-forest-800" /> Farm Administrative Metadata
          </h2>
          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Registered Farmer:</span>
              <span className="font-semibold text-slate-800">{performance.farmer_name}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Location:</span>
              <span className="font-semibold text-slate-800">{performance.location}</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Cultivable Landholding:</span>
              <span className="font-semibold text-slate-800">{performance.landholding_acres} Acres</span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-slate-600">Report Certificate ID:</span>
              <span className="font-mono text-slate-500">{performance.report_id}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
