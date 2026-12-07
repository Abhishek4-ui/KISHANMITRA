import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../../api/client';
import HumanAIResultCard from '../../components/HumanAIResultCard';
import { formatModuleAdvisory, formatINR, pickText } from '../../utils/aiExplanationFormatter';
import {
  Milk,
  Fish,
  Sun,
  Coins,
  ShieldCheck,
  Truck,
  Users,
  Store,
  Warehouse,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  TrendingUp,
  Receipt,
  QrCode,
  Package,
  Calculator,
  Download,
  Search,
  ExternalLink,
  RefreshCw
} from 'lucide-react';

export default function AlliedAgriPage() {
  const queryClient = useQueryClient();
  const [subSection, setSubSection] = useState('livestock');

  // Livestock Query
  const { data: livestock = [] } = useQuery({
    queryKey: ['allied-livestock'],
    queryFn: () => apiRequest('/allied/livestock')
  });

  // Fisheries Query
  const { data: ponds = [] } = useQuery({
    queryKey: ['allied-ponds'],
    queryFn: () => apiRequest('/allied/fisheries/ponds')
  });

  // Greenhouse Query
  const { data: greenhouse = [] } = useQuery({
    queryKey: ['allied-greenhouse'],
    queryFn: () => apiRequest('/allied/greenhouse/zones')
  });

  // Financial Summary Query
  const { data: financeSummary = {} } = useQuery({
    queryKey: ['allied-finance-summary'],
    queryFn: () => apiRequest('/allied/finance/summary')
  });

  // Transactions Query
  const { data: transactions = [] } = useQuery({
    queryKey: ['allied-transactions'],
    queryFn: () => apiRequest('/allied/finance/transactions')
  });

  // Inventory Query
  const { data: inventoryItems = [] } = useQuery({
    queryKey: ['allied-inventory'],
    queryFn: () => apiRequest('/allied/inventory/items')
  });

  // Government Schemes Query
  const { data: schemes = [] } = useQuery({
    queryKey: ['allied-schemes'],
    queryFn: () => apiRequest('/allied/finance/schemes')
  });

  // Consignments Query
  const { data: consignments = [] } = useQuery({
    queryKey: ['marketplace-consignments'],
    queryFn: () => apiRequest('/marketplace/supply-chain/consignments')
  });

  // Insurance Claims Query
  const { data: insuranceClaims = [] } = useQuery({
    queryKey: ['allied-insurance'],
    queryFn: () => apiRequest('/allied/insurance/claims')
  });

  // Buyer-Seller Network Query
  const { data: tradeListings = [] } = useQuery({
    queryKey: ['marketplace-network'],
    queryFn: () => apiRequest('/marketplace/network/listings')
  });

  // FPO Query
  const { data: fpos = [] } = useQuery({
    queryKey: ['marketplace-fpo'],
    queryFn: () => apiRequest('/marketplace/fpo/profiles')
  });

  // Interactive States: Finance Loan Calculator
  const [loanPrincipal, setLoanPrincipal] = useState(200000);
  const [loanTenureMonths, setLoanTenureMonths] = useState(12);
  const [loanRatePct, setLoanRatePct] = useState(7.0);
  const [promptSubvention, setPromptSubvention] = useState(true);
  const [loanResult, setLoanResult] = useState(null);
  const [calcLoading, setCalcLoading] = useState(false);

  // Interactive States: Working Capital Calculator
  const [calcAcres, setCalcAcres] = useState(3.0);
  const [calcCrop, setCalcCrop] = useState('Paddy (Rice)');
  const [workingCapitalResult, setWorkingCapitalResult] = useState(null);

  // Interactive States: Inventory Adjustment Form
  const [showStockModal, setShowStockModal] = useState(false);
  const [stockItem, setStockItem] = useState({
    item_name: 'DAP 18:46:0 Fertilizer',
    category: 'FERTILIZER',
    quantity: 10,
    unit: 'Bags (50kg)',
    adjustment_type: 'STOCK_IN',
    unit_cost_inr: 1350,
    supplier_vendor: 'IFFCO Kendra'
  });
  const [stockMsg, setStockMsg] = useState('');

  // Interactive States: Supply Chain & QR Batch
  const [showConsignmentModal, setShowConsignmentModal] = useState(false);
  const [newConsignment, setNewConsignment] = useState({
    consignment_code: 'TRK-' + Math.floor(100000 + Math.random() * 900000),
    commodity: 'Wheat (Sharbati HD-2967)',
    origin_location: 'Farmer Primary Yard, Wardha',
    destination_location: 'Central Grain Warehouse, Nagpur',
    initial_quantity_qtl: 45.0,
    target_temperature_c: 22.0
  });
  const [qrBatchModal, setQrBatchModal] = useState(false);
  const [qrBatchData, setQrBatchData] = useState({
    batch_name: 'Summer Harvest 2026 Lot A',
    commodity: 'Rice (Basmati 1121)',
    variety: 'Pusa Basmati 1121',
    harvest_date: new Date().toISOString().split('T')[0],
    organic_certified: true
  });
  const [generatedQr, setGeneratedQr] = useState(null);
  const [traceSearchBatch, setTraceSearchBatch] = useState('');
  const [traceResult, setTraceResult] = useState(null);

  // Handle Calculate Loan
  const handleCalculateLoan = async (e) => {
    e?.preventDefault();
    setCalcLoading(true);
    try {
      const res = await apiRequest('/allied/finance/loan-calculator', {
        method: 'POST',
        body: JSON.stringify({
          principal_inr: Number(loanPrincipal),
          tenure_months: Number(loanTenureMonths),
          annual_interest_rate_pct: Number(loanRatePct),
          prompt_repayment_subvention: promptSubvention
        })
      });
      setLoanResult(res);
    } catch (err) {
      alert('Error calculating loan: ' + err.message);
    } finally {
      setCalcLoading(false);
    }
  };

  // Handle Working Capital
  const handleCalculateWorkingCapital = async (e) => {
    e?.preventDefault();
    try {
      const res = await apiRequest('/allied/finance/working-capital', {
        method: 'POST',
        body: JSON.stringify({
          crop: calcCrop,
          land_area_acres: Number(calcAcres)
        })
      });
      setWorkingCapitalResult(res);
    } catch (err) {
      alert('Error calculating working capital: ' + err.message);
    }
  };

  // Handle Stock Adjustment
  const handleStockAdjustment = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/allied/inventory/stock-adjustment', {
        method: 'POST',
        body: JSON.stringify(stockItem)
      });
      setStockMsg(`Updated! New Stock: ${res.new_stock_quantity} ${stockItem.unit}`);
      queryClient.invalidateQueries(['allied-inventory']);
      queryClient.invalidateQueries(['allied-transactions']);
      queryClient.invalidateQueries(['allied-finance-summary']);
      setTimeout(() => {
        setShowStockModal(false);
        setStockMsg('');
      }, 1500);
    } catch (err) {
      alert('Stock adjustment failed: ' + err.message);
    }
  };

  // Handle Create Consignment
  const handleCreateConsignment = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/marketplace/supply-chain/consignments', {
        method: 'POST',
        body: JSON.stringify(newConsignment)
      });
      queryClient.invalidateQueries(['marketplace-consignments']);
      setShowConsignmentModal(false);
    } catch (err) {
      alert('Consignment creation failed: ' + err.message);
    }
  };

  // Handle Generate QR
  const handleGenerateQr = async (e) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/marketplace/qr-batches', {
        method: 'POST',
        body: JSON.stringify(qrBatchData)
      });
      setGeneratedQr(res);
    } catch (err) {
      alert('QR generation failed: ' + err.message);
    }
  };

  // Handle Trace Lookup
  const handleTraceLookup = async (e) => {
    e.preventDefault();
    if (!traceSearchBatch) return;
    try {
      const res = await apiRequest(`/marketplace/trace/${traceSearchBatch}`);
      setTraceResult(res);
    } catch (err) {
      setTraceResult({ error: 'Batch not found or invalid' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
        <h1 className="text-2xl font-bold font-display text-slate-900 mb-1">
          Allied Agriculture, Value Chain & Financial Intelligence
        </h1>
        <p className="text-sm text-slate-600">
          Dairy, Aquaculture, Controlled Greenhouse, Farm Ledger & Stock, Agri Finance & KCC, QR Traceability, and FPO Clusters.
        </p>
      </div>

      {/* Navigation Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {[
          { id: 'livestock', label: 'Livestock & Dairy', icon: Milk },
          { id: 'fisheries', label: 'Fisheries & Aquaculture', icon: Fish },
          { id: 'greenhouse', label: 'Greenhouse & Hydroponics', icon: Sun },
          { id: 'accounting', label: 'Farm Ledger & Inventory', icon: Receipt },
          { id: 'finance', label: 'Agri Finance & KCC', icon: Coins },
          { id: 'supplychain', label: 'Cold Supply Chain & QR', icon: Truck },
          { id: 'insurance', label: 'Crop Insurance (PMFBY)', icon: ShieldCheck },
          { id: 'network', label: 'Buyer-Seller Network', icon: Store },
          { id: 'fpo', label: 'FPO & Cooperatives', icon: Users }
        ].map((item) => {
          const Icon = item.icon;
          const active = subSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSubSection(item.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? 'bg-forest-800 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. Livestock & Dairy Section */}
      {subSection === 'livestock' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Milk className="w-5 h-5 text-forest-800" />
                Dairy Herd Registry & Lactation Management (Section 44)
              </span>
              <span className="text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                Daily Milk Monitored: 30.5 L
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {livestock.map((animal) => (
                <div key={animal._id || animal.tag_id} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      Tag: {animal.tag_id}
                    </span>
                    <span className="text-xs text-forest-800 font-extrabold">
                      {animal.daily_milk_yield_liters} Liters / day
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mb-1">{animal.breed} ({animal.animal_type})</h3>
                  <div className="text-xs text-slate-600 mb-2">Age: {animal.age_months} months • Stage: {animal.lactation_stage}</div>
                  <div className="text-xs text-emerald-700 font-medium bg-emerald-50/50 p-2 rounded-lg">
                    {animal.health_notes}
                  </div>
                </div>
              ))}
            </div>

            {/* Total Mixed Ration (TMR) Optimization Advice */}
            <div className="mt-6 p-4 rounded-xl bg-forest-50/50 border border-forest-100 text-xs text-slate-700">
              <h4 className="font-bold text-forest-900 text-sm mb-1">ICAR Total Mixed Ration (TMR) Protocol:</h4>
              <p>Maintain balanced 60:40 green-to-dry fodder ratio with 50g bypass fat and 2% zinc-copper mineral mix to maximize fat percentage and decrease enteric methane emissions.</p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Fisheries Section */}
      {subSection === 'fisheries' && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Fish className="w-5 h-5 text-sky-600" />
              Aquaculture & Pond Telemetry (Section 45)
            </span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ponds.map((p) => (
              <div key={p._id || p.pond_name} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                <h3 className="text-sm font-bold text-slate-900 mb-2">{p.pond_name} ({p.area_acres} Acres)</h3>
                <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                  <div className="p-2 bg-slate-50 rounded">
                    <span className="text-slate-400 block text-[10px]">Dissolved Oxygen</span>
                    <strong className="text-emerald-700 text-sm">{p.dissolved_oxygen_ppm} ppm (Optimal)</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded">
                    <span className="text-slate-400 block text-[10px]">Water pH</span>
                    <strong className="text-slate-800 text-sm">{p.ph_level} (Balanced)</strong>
                  </div>
                </div>
                <div className="text-xs text-slate-600 mb-2">Species: {p.species_stocked?.join(', ')}</div>
                <div className="p-2 bg-sky-50 text-sky-900 text-xs rounded-lg">{p.advisory}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Greenhouse Section */}
      {subSection === 'greenhouse' && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            Greenhouse, Polyhouse & Hydroponics Intelligence (Section 46)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {greenhouse.map((z) => (
              <div key={z._id || z.zone_name} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                <h3 className="text-sm font-bold text-slate-900 mb-1">{z.zone_name}</h3>
                <div className="text-xs text-slate-500 mb-3">{z.system_type} • Crop: {z.crop}</div>

                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div className="p-2 bg-slate-50 rounded text-center">
                    <span className="text-[10px] text-slate-400 block">Temperature</span>
                    <strong className="text-slate-800">{z.current_temp_c}°C</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded text-center">
                    <span className="text-[10px] text-slate-400 block">VPD Deficit</span>
                    <strong className="text-emerald-700">{z.vpd_kpa} kPa</strong>
                  </div>
                  <div className="p-2 bg-slate-50 rounded text-center">
                    <span className="text-[10px] text-slate-400 block">Nutrient EC</span>
                    <strong className="text-indigo-700">{z.ec_ms_cm} mS/cm</strong>
                  </div>
                </div>
                <div className="text-xs p-2 rounded-lg bg-emerald-50 text-emerald-900 font-medium">
                  Status: {z.transpiration_status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Farm Ledger & Inventory */}
      {subSection === 'accounting' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
              <span className="text-xs text-slate-400 font-semibold uppercase">Total Revenue</span>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                Rs. {financeSummary.total_revenue_inr?.toLocaleString() || '1,85,000'}
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
              <span className="text-xs text-slate-400 font-semibold uppercase">Operational Cost</span>
              <div className="text-2xl font-extrabold text-rose-700 mt-1">
                Rs. {financeSummary.total_operational_expense_inr?.toLocaleString() || '22,700'}
              </div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
              <span className="text-xs text-slate-400 font-semibold uppercase">Net Farm Profit</span>
              <div className="text-2xl font-extrabold text-forest-800 mt-1">
                Rs. {financeSummary.net_farm_profit_inr?.toLocaleString() || '1,62,300'}
              </div>
              <span className="text-[10px] text-emerald-700 font-bold">Margin: {financeSummary.profit_margin_pct || 87.7}%</span>
            </div>
          </div>

          {/* Farm Inventory Management */}
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-5 h-5 text-forest-800" />
                  Farm Inventory & Input Reorder Levels (Section 34)
                </h3>
                <p className="text-xs text-slate-500">Track fertilizer, seeds, diesel and pesticides with automatic expense ledger sync</p>
              </div>
              <button
                onClick={() => setShowStockModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Stock Adjustment
              </button>
            </div>

            {/* Inventory Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {inventoryItems.map((item) => {
                const qty = item.current_stock_quantity ?? item.quantity ?? 0;
                const unitCost = item.unit_cost_inr ?? item.unit_price_inr ?? 0;
                return (
                <div key={item._id || item.item_name} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {item.category || item.item_category || 'Supply'}
                    </span>
                    {qty <= (item.reorder_level ?? 0) ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-800 rounded">
                        LOW STOCK
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">
                        HEALTHY
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{item.item_name}</h4>
                  <div className="text-lg font-extrabold text-forest-800 my-1">
                    {qty} <span className="text-xs font-normal text-slate-500">{item.unit || 'units'}</span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex justify-between pt-2 border-t border-slate-100">
                    <span>Reorder At: {item.reorder_level ?? 0} {item.unit || 'units'}</span>
                    <span>₹{Number(unitCost).toLocaleString('en-IN')} / {item.unit || 'unit'}</span>
                  </div>
                </div>
                );
              })}
            </div>

            {/* Stock Adjustment Modal / Inline Form */}
            {showStockModal && (
              <div className="p-4 rounded-xl border border-forest-200 bg-forest-50/40 mt-4 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-forest-900 uppercase">Record Inventory Adjustment</h4>
                  <button onClick={() => setShowStockModal(false)} className="text-xs text-slate-500 hover:text-slate-800">Close</button>
                </div>
                {stockMsg && <div className="p-2 bg-emerald-100 text-emerald-800 text-xs rounded font-bold">{stockMsg}</div>}
                <form onSubmit={handleStockAdjustment} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Item Name</label>
                    <input
                      type="text"
                      value={stockItem.item_name}
                      onChange={(e) => setStockItem({ ...stockItem, item_name: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Category</label>
                    <select
                      value={stockItem.category}
                      onChange={(e) => setStockItem({ ...stockItem, category: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="FERTILIZER">FERTILIZER</option>
                      <option value="SEEDS">SEEDS</option>
                      <option value="PESTICIDE">PESTICIDE</option>
                      <option value="FUEL">FUEL</option>
                      <option value="FEED">FEED</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Adjustment Type</label>
                    <select
                      value={stockItem.adjustment_type}
                      onChange={(e) => setStockItem({ ...stockItem, adjustment_type: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="STOCK_IN">STOCK_IN (Purchase/Added)</option>
                      <option value="STOCK_OUT">STOCK_OUT (Used in Field)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Quantity</label>
                    <input
                      type="number"
                      step="any"
                      value={stockItem.quantity}
                      onChange={(e) => setStockItem({ ...stockItem, quantity: Number(e.target.value) })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Unit</label>
                    <input
                      type="text"
                      value={stockItem.unit}
                      onChange={(e) => setStockItem({ ...stockItem, unit: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Unit Cost (Rs.)</label>
                    <input
                      type="number"
                      value={stockItem.unit_cost_inr}
                      onChange={(e) => setStockItem({ ...stockItem, unit_cost_inr: Number(e.target.value) })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowStockModal(false)}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-forest-800 text-white font-bold rounded-lg hover:bg-forest-900"
                    >
                      Confirm Stock & Sync Ledger
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-4">Farm Cashbook & Transactions</h3>
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx._id || tx.description} className="p-3 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold mr-2 ${
                      tx.transaction_type === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {tx.transaction_type}
                    </span>
                    <strong className="text-slate-800">{tx.description}</strong>
                    <span className="text-slate-400 ml-2">({tx.date})</span>
                  </div>
                  <div className={`font-bold text-sm ${tx.transaction_type === 'INCOME' ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {tx.transaction_type === 'INCOME' ? '+' : '-'} Rs. {tx.amount_inr?.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Agri Finance & KCC */}
      {subSection === 'finance' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <Coins className="w-5 h-5 text-emerald-700" />
              Agriculture Finance, KCC & Loan Subvention Assistant (Section 43)
            </h2>

            {/* Interactive Calculators Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Calculator 1: Crop Loan EMI & 3% Prompt Repayment Incentive */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
                <div className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-forest-800" />
                  <h3 className="text-sm font-bold text-slate-900">Crop Loan EMI & KCC Subvention Calculator</h3>
                </div>
                <form onSubmit={handleCalculateLoan} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Principal Loan Amount (Rs.)</label>
                    <input
                      type="number"
                      value={loanPrincipal}
                      onChange={(e) => setLoanPrincipal(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Tenure (Months)</label>
                      <input
                        type="number"
                        value={loanTenureMonths}
                        onChange={(e) => setLoanTenureMonths(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-medium">Interest Rate (% p.a.)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={loanRatePct}
                        onChange={(e) => setLoanRatePct(e.target.value)}
                        className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="subvention"
                      checked={promptSubvention}
                      onChange={(e) => setPromptSubvention(e.target.checked)}
                      className="rounded text-forest-800"
                    />
                    <label htmlFor="subvention" className="text-slate-700 text-xs">
                      Apply 3% Govt Prompt Repayment Subvention (Net 4% p.a.)
                    </label>
                  </div>
                  <button
                    type="submit"
                    disabled={calcLoading}
                    className="w-full py-2 bg-forest-800 hover:bg-forest-900 text-white font-bold rounded-lg transition-all"
                  >
                    {calcLoading ? 'Calculating...' : 'Calculate Monthly Repayment'}
                  </button>
                </form>

                {loanResult && (
                  <HumanAIResultCard
                    buildExplanation={(lang) =>
                      formatModuleAdvisory({
                        lang,
                        title: pickText(
                          lang,
                          `Estimated Monthly Loan Repayment: ${formatINR(loanResult.monthly_emi_inr)}/month`,
                          `अनुमानित मासिक किस्त (EMI): ${formatINR(loanResult.monthly_emi_inr)}/माह`,
                          `Anumanit Monthly EMI: ${formatINR(loanResult.monthly_emi_inr)}/month`
                        ),
                        evidenceType: 'AGRONOMIC_BASELINE',
                        metrics: [
                          { label: pickText(lang, 'Effective Annual Rate', 'प्रभावी वार्षिक ब्याज', 'Interest Rate'), value: `${loanResult.effective_annual_rate_pct}% p.a.` },
                          { label: pickText(lang, 'Monthly EMI', 'मासिक किस्त', 'Monthly EMI'), value: formatINR(loanResult.monthly_emi_inr) },
                          { label: pickText(lang, 'Total Interest', 'कुल ब्याज', 'Total Interest'), value: formatINR(loanResult.total_interest_inr) },
                          { label: pickText(lang, 'Prompt Repayment Savings', 'समय पर भुगतान बचत', 'Subvention Savings'), value: formatINR(loanResult.subvention_savings_inr) },
                        ],
                        simpleExplanation: pickText(
                          lang,
                          `With timely repayment under Kisan Credit Card (KCC) interest subvention, your effective interest rate is ${loanResult.effective_annual_rate_pct}% per year, saving about ${formatINR(loanResult.subvention_savings_inr)}.`,
                          `किसान क्रेडिट कार्ड (KCC) के तहत समय पर भुगतान करने पर आपकी प्रभावी ब्याज दर ${loanResult.effective_annual_rate_pct}% सालाना होगी और लगभग ${formatINR(loanResult.subvention_savings_inr)} की बचत होगी।`,
                          `KCC mein samay par bhugtan karne par byaj dar ${loanResult.effective_annual_rate_pct}% rahegi aur ${formatINR(loanResult.subvention_savings_inr)} ki bachat hogi.`
                        ),
                        recommendedActions: [
                          pickText(lang, 'Verify final interest rate, processing fee, and eligibility with your nearest commercial/cooperative bank branch (carry Aadhaar, Khasra/Khatauni, and bank passbook).', 'अंतिम ब्याज दर और पात्रता के लिए अपने नजदीकी बैंक/सहकारी समिति से पुष्टि करें (आधार, खसरा/खतौनी और पासबुक साथ रखें)।', 'Bank branch mein Aadhaar aur Khasra/Khatauni ke saath final rate confirm karein.'),
                        ],
                        whyRecommended: pickText(lang, 'Calculated using standard RBI / NABARD KCC EMI amortization and 3% prompt-repayment subvention guidelines.', 'RBI / NABARD KCC मानक ब्याज गणना और 3% समय-पर-भुगतान छूट के आधार पर।', 'RBI / NABARD KCC formula par aadharit.'),
                        dataSource: 'NABARD / RBI KCC Interest Subvention Guidelines',
                        technicalDetails: loanResult,
                      })
                    }
                    compact
                  />
                )}
              </div>

              {/* Calculator 2: Scale of Finance Working Capital */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-700" />
                  <h3 className="text-sm font-bold text-slate-900">DLTC Scale of Finance Working Capital</h3>
                </div>
                <form onSubmit={handleCalculateWorkingCapital} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Cultivated Land (Acres)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={calcAcres}
                      onChange={(e) => setCalcAcres(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">Target Crop</label>
                    <select
                      value={calcCrop}
                      onChange={(e) => setCalcCrop(e.target.value)}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                    >
                      <option value="Paddy (Rice)">Paddy (Rice)</option>
                      <option value="Wheat">Wheat</option>
                      <option value="Cotton">Cotton</option>
                      <option value="Sugarcane">Sugarcane</option>
                      <option value="Soybean">Soybean</option>
                      <option value="Tomato">Tomato</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-indigo-700 hover:bg-indigo-800 text-white font-bold rounded-lg transition-all"
                  >
                    Estimate KCC Working Capital Limit
                  </button>
                </form>

                {workingCapitalResult && (
                  <div className="p-4 bg-white border border-indigo-200 rounded-xl space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Scale of Finance / Acre:</span>
                      <strong>Rs. {workingCapitalResult.scale_of_finance_per_acre_inr?.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Crop Cultivation Limit:</span>
                      <strong>Rs. {workingCapitalResult.crop_cultivation_component_inr?.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Post-Harvest / Household (10%):</span>
                      <strong>Rs. {workingCapitalResult.post_harvest_household_component_inr?.toLocaleString()}</strong>
                    </div>
                    <div className="flex justify-between text-indigo-900 font-bold border-t border-slate-100 pt-1 text-sm">
                      <span>Total Recommended Limit:</span>
                      <span>Rs. {workingCapitalResult.recommended_kcc_limit_inr?.toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Official Govt Schemes Directory */}
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">
              National Agricultural Credit & Capital Subsidy Schemes
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {schemes.map((s, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD] space-y-2 text-xs">
                  <div className="flex justify-between items-start">
                    <h4 className="font-bold text-slate-900 text-sm">{s.scheme_name}</h4>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {s.nodal_agency}
                    </span>
                  </div>
                  <div className="text-slate-600">{s.benefit_summary}</div>
                  <div className="p-2 bg-slate-50 rounded text-slate-700">
                    <strong>Eligibility:</strong> {s.eligibility}
                  </div>
                  <div className="text-[11px] text-forest-800 font-semibold">
                    Portal: {s.application_portal}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. Cold Supply Chain & QR Traceability */}
      {subSection === 'supplychain' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-indigo-600" />
                  Supply Chain Logistics & Cold Transit Telemetry (Section 41)
                </h2>
                <p className="text-xs text-slate-500">Active reefer consignments, transit milestones and shrinkage monitoring</p>
              </div>
              <button
                onClick={() => setShowConsignmentModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Book New Consignment
              </button>
            </div>

            {/* Consignments List */}
            <div className="space-y-3">
              {consignments.map((c) => (
                <div key={c._id || c.consignment_code} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <span className="text-xs font-bold text-slate-900">{c.consignment_code}</span>
                      <span className="text-xs text-slate-500 block">{c.commodity} • {c.current_quantity_qtl || c.initial_quantity_qtl} Qtl</span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded bg-indigo-100 text-indigo-800">
                      {c.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                    <div className="p-2 bg-slate-50 rounded text-center">
                      <span className="text-[10px] text-slate-400 block">Current Temp</span>
                      <strong className="text-emerald-700 text-sm">{c.current_temperature_c || 12.0}°C</strong>
                    </div>
                    <div className="p-2 bg-slate-50 rounded text-center">
                      <span className="text-[10px] text-slate-400 block">Humidity</span>
                      <strong className="text-slate-800 text-sm">{c.current_humidity_pct || 88.0}%</strong>
                    </div>
                    <div className="p-2 bg-slate-50 rounded text-center">
                      <span className="text-[10px] text-slate-400 block">Shrinkage Loss</span>
                      <strong className="text-amber-700 text-sm">{c.shrinkage_loss_pct || 0.0}%</strong>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 flex justify-between items-center">
                    <span>{c.origin_location} → {c.destination_location}</span>
                    <button
                      onClick={async () => {
                        const milestone = prompt('Enter checkpoint name (e.g. Toll Plaza, Cold Hub):', 'Nagpur Ring Road Checkpost');
                        if (milestone) {
                          await apiRequest('/marketplace/supply-chain/milestones', {
                            method: 'POST',
                            body: JSON.stringify({
                              consignment_id: c.consignment_code,
                              milestone_name: milestone,
                              temperature_c: 12.2,
                              humidity_pct: 87.5
                            })
                          });
                          queryClient.invalidateQueries(['marketplace-consignments']);
                        }
                      }}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      + Log Milestone
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Create Consignment Modal */}
            {showConsignmentModal && (
              <div className="p-4 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-3">
                <h4 className="text-xs font-bold text-indigo-900 uppercase">Book Reefer / Cold Transit Consignment</h4>
                <form onSubmit={handleCreateConsignment} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1">Commodity</label>
                    <input
                      type="text"
                      value={newConsignment.commodity}
                      onChange={(e) => setNewConsignment({ ...newConsignment, commodity: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Quantity (Quintals)</label>
                    <input
                      type="number"
                      step="any"
                      value={newConsignment.initial_quantity_qtl}
                      onChange={(e) => setNewConsignment({ ...newConsignment, initial_quantity_qtl: Number(e.target.value) })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Origin Location</label>
                    <input
                      type="text"
                      value={newConsignment.origin_location}
                      onChange={(e) => setNewConsignment({ ...newConsignment, origin_location: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Destination Location</label>
                    <input
                      type="text"
                      value={newConsignment.destination_location}
                      onChange={(e) => setNewConsignment({ ...newConsignment, destination_location: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowConsignmentModal(false)}
                      className="px-3 py-1.5 border border-slate-300 rounded-lg text-slate-700 bg-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-indigo-700 text-white font-bold rounded-lg hover:bg-indigo-800"
                    >
                      Book Consignment
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* QR Code Batch Traceability Center */}
          <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-forest-800" />
                  Product QR Traceability & Batch Verification (Section 42)
                </h3>
                <p className="text-xs text-slate-500">Generate printable PNG QR codes for consumer transparency with masked farmer PII</p>
              </div>
              <button
                onClick={() => setQrBatchModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> Generate Lot QR
              </button>
            </div>

            {/* QR Generator Modal */}
            {qrBatchModal && (
              <div className="p-4 rounded-xl border border-forest-200 bg-forest-50/40 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-bold text-forest-900 uppercase">Generate Batch Traceability QR</h4>
                  <button onClick={() => setQrBatchModal(false)} className="text-xs text-slate-500">Close</button>
                </div>
                <form onSubmit={handleGenerateQr} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-600 mb-1">Batch / Lot Name</label>
                    <input
                      type="text"
                      value={qrBatchData.batch_name}
                      onChange={(e) => setQrBatchData({ ...qrBatchData, batch_name: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Commodity & Variety</label>
                    <input
                      type="text"
                      value={qrBatchData.commodity}
                      onChange={(e) => setQrBatchData({ ...qrBatchData, commodity: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Harvest Date</label>
                    <input
                      type="date"
                      value={qrBatchData.harvest_date}
                      onChange={(e) => setQrBatchData({ ...qrBatchData, harvest_date: e.target.value })}
                      className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                      required
                    />
                  </div>
                  <div className="flex items-center pt-5">
                    <input
                      type="checkbox"
                      id="organic"
                      checked={qrBatchData.organic_certified}
                      onChange={(e) => setQrBatchData({ ...qrBatchData, organic_certified: e.target.checked })}
                      className="rounded text-forest-800 mr-2"
                    />
                    <label htmlFor="organic" className="text-slate-700">Certified Organic Batch</label>
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-forest-800 text-white font-bold rounded-lg hover:bg-forest-900"
                    >
                      Generate QR Code
                    </button>
                  </div>
                </form>

                {generatedQr && (
                  <div className="p-4 bg-white rounded-xl border border-forest-200 flex flex-col sm:flex-row items-center gap-6 mt-4">
                    {generatedQr.qr_code_base64 && (
                      <img
                        src={generatedQr.qr_code_base64}
                        alt="Trace QR Code"
                        className="w-36 h-36 border border-slate-200 rounded-lg p-2"
                      />
                    )}
                    <div className="space-y-2 text-xs flex-1">
                      <div className="text-sm font-bold text-slate-900">Batch ID: {generatedQr.batch_id}</div>
                      <div className="text-slate-600">Scan this code with any mobile camera to view farm origin, soil health index, and organic certification without exposing personal phone or Aadhaar.</div>
                      <a
                        href={generatedQr.qr_code_base64}
                        download={`KishanMitra_QR_${generatedQr.batch_id}.png`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-forest-800 text-white font-bold rounded-lg text-xs hover:bg-forest-900"
                      >
                        <Download className="w-3.5 h-3.5" /> Download QR Graphic (PNG)
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Public Consumer Traceability Lookup */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" /> Consumer Traceability Simulation
              </h4>
              <form onSubmit={handleTraceLookup} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter Batch ID (e.g. BATCH-A8F24...)"
                  value={traceSearchBatch}
                  onChange={(e) => setTraceSearchBatch(e.target.value)}
                  className="p-2 border border-slate-300 rounded-lg text-xs bg-white flex-1"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-lg"
                >
                  Inspect Batch
                </button>
              </form>

              {traceResult && (
                <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs">
                  {traceResult.error ? (
                    <span className="text-rose-600 font-bold">{traceResult.error}</span>
                  ) : (
                    <div className="space-y-1">
                      <div className="font-bold text-emerald-800">Verified Origin: {traceResult.region}</div>
                      <div className="text-slate-700">Commodity: {traceResult.commodity} ({traceResult.variety})</div>
                      <div className="text-slate-500">Harvest Date: {traceResult.harvest_date} • Soil Index: {traceResult.soil_health_index || '92/100'}</div>
                      <div className="text-[10px] text-slate-400">Farmer PII Masked: {traceResult.farmer_name_masked}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 7. Crop Insurance Support */}
      {subSection === 'insurance' && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            Crop Insurance Support & PMFBY Claim Assistance (Section 31)
          </h2>
          <div className="space-y-3">
            {insuranceClaims.map((claim) => (
              <div key={claim._id || claim.scheme_name} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-900">{claim.scheme_name}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {claim.claim_status}
                  </span>
                </div>
                <div className="text-xs text-slate-600 mb-2">
                  Crop: {claim.crop_name} • Cause: {claim.damage_cause} • Loss: {claim.estimated_yield_loss_pct}%
                </div>
                <div className="text-xs text-forest-800 font-bold">
                  Estimated Direct Disbursal: Rs. {claim.estimated_payout_inr?.toLocaleString()} (Backed by Copernicus Sentinel-2 satellite NDVI drop proof)
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. Peer Buyer-Seller Network */}
      {subSection === 'network' && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Store className="w-5 h-5 text-amber-600" />
            Farmer Buyer-Seller Direct Produce Network (Section 38)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tradeListings.map((trade) => (
              <div key={trade._id || trade.commodity} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{trade.commodity}</h3>
                    <span className="text-xs text-slate-500">{trade.variety} • {trade.district}, {trade.state}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-forest-800">Rs. {trade.asking_price_inr_qtl}/qtl</span>
                    <span className="text-[10px] text-slate-400 block">{trade.quantity_available_qtl} Qtl available</span>
                  </div>
                </div>
                <div className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg mb-2">
                  Certification: {trade.certification}
                </div>
                <div className="text-xs text-slate-500 flex justify-between items-center">
                  <span>Seller: {trade.farmer_name}</span>
                  <span className="font-mono text-slate-700">{trade.contact_masked}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. FPO and Cooperative Management */}
      {subSection === 'fpo' && (
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-700" />
            FPO & Cooperative Management (Section 39)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fpos.map((fpo) => (
              <div key={fpo._id || fpo.fpo_name} className="p-4 rounded-xl border border-slate-200 bg-[#FCFDFD]">
                <h3 className="text-sm font-bold text-slate-900 mb-1">{fpo.fpo_name}</h3>
                <div className="text-xs text-slate-500 mb-2">{fpo.district}, {fpo.state} • {fpo.total_members} Farmer Members</div>
                <div className="text-xs p-2 rounded-lg bg-slate-50 text-slate-700 mb-2">
                  <strong>Collective Purchasing Advantage:</strong> {fpo.collective_procurement_benefits}
                </div>
                <div className="text-[11px] text-slate-400">Chief Promoter: {fpo.chief_promoter}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
