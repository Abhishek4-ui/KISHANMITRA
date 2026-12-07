import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatPriceForecastResult } from '../../utils/aiExplanationFormatter';
import { useAuth } from '../../context/AuthContext';
import { INDIAN_STATES } from '../../utils/indiaGeoData';
import { TrendingUp, Search, Calendar, AlertCircle, Info, Sparkles, MapPin, Globe } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, AreaChart, Area } from 'recharts';

export default function MarketPage() {
  const { user, language } = useAuth();
  const [commodity, setCommodity] = useState(user?.primary_crops?.[0] || 'Wheat');
  const [selectedState, setSelectedState] = useState(user?.state || 'All India');
  const [selectedMarket, setSelectedMarket] = useState('');
  const [mandiPrices, setMandiPrices] = useState([]);
  const [forecast, setForecast] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Get current districts/markets based on state selection
  const currentStateObj = INDIAN_STATES.find((s) => s.state === selectedState) || INDIAN_STATES[0];
  const availableMarkets = currentStateObj.districts || [];

  const loadPricesAndForecast = async (comm, stateVal, marketVal) => {
    setLoading(true);
    setError('');
    try {
      const stateParam = stateVal && stateVal !== 'All India' ? `&state=${encodeURIComponent(stateVal)}` : '';
      const marketParam = marketVal ? `&market=${encodeURIComponent(marketVal)}` : '';
      const queryUrl = `/market/prices?commodity=${encodeURIComponent(comm)}${stateParam}${marketParam}`;

      const [pRes, fRes] = await Promise.all([
        apiRequest(queryUrl),
        apiRequest('/market/forecast', {
          method: 'POST',
          body: JSON.stringify({
            commodity: comm,
            market: marketVal || (availableMarkets[0]?.market || 'National Average'),
            state: stateVal === 'All India' ? 'National Average' : stateVal
          })
        })
      ]);
      setMandiPrices(pRes?.records || []);
      setForecast(fRes);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialState = user?.state || selectedState;
    if (user?.state && selectedState === 'All India') {
      setSelectedState(user.state);
    }
    loadPricesAndForecast(commodity, initialState, selectedMarket);
  }, [user?.state]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadPricesAndForecast(commodity, selectedState, selectedMarket);
  };

  const handleStateChange = (newState) => {
    setSelectedState(newState);
    const stateObj = INDIAN_STATES.find((s) => s.state === newState);
    const firstMarket = stateObj?.districts?.[0]?.market || '';
    setSelectedMarket(firstMarket === 'All India Average' ? '' : firstMarket);
    loadPricesAndForecast(commodity, newState, firstMarket === 'All India Average' ? '' : firstMarket);
  };

  const isHindi = language === 'hi';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-forest-800" />
            {isHindi ? 'अखिल भारतीय मंडी भाव व एआई मूल्य पूर्वानुमान' : 'All-India Mandi Price Intelligence & AI Market Forecasting'}
          </h1>
          <p className="text-xs text-slate-500">
            {isHindi
              ? 'राष्ट्रीय कृषि बाजार (e-NAM) व AGMARKNET/data.gov.in आधिकारिक आंकड़े — भारत के सभी 28 राज्यों व केंद्र शासित प्रदेशों का रीयल-टाइम डेटा।'
              : 'Official AGMARKNET / data.gov.in arrivals & 15-day CACP MSP / per-commodity baseline price trajectory projections across all 28 Indian States & UTs.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            {isHindi ? 'राष्ट्रीय कृषि मंडी नेटवर्क (All India APMCs)' : 'National Agri Mandi Network (All India)'}
          </span>
        </div>
      </div>

      {/* Advisory Notice */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>{isHindi ? 'मंडी बाजार परामर्श:' : 'Market Advisory Notice:'}</strong>{' '}
          {forecast?.disclaimer ||
            (isHindi
              ? 'एआई मूल्य पूर्वानुमान फसल बिक्री योजना के लिए है। वास्तविक बोली दैनिक आवक व व्यापारियों की प्रतिस्पर्धा पर निर्भर करती है।'
              : 'AI projections for planning. Never guarantees future auction rates. Mandi prices subject to arrivals and APMC bidding.')}
        </span>
      </div>

      {/* State, District & Commodity Selector Bar */}
      <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs space-y-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {/* State Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-forest-800" />
              {isHindi ? 'राज्य चुनें (State)' : 'Select State'}
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 bg-slate-50/50 font-medium cursor-pointer"
            >
              {INDIAN_STATES.map((s) => (
                <option key={s.state} value={s.state}>
                  {s.state}
                </option>
              ))}
            </select>
          </div>

          {/* Mandi / District Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isHindi ? 'एपीएमसी मंडी (Mandi Market)' : 'APMC Mandi Market'}
            </label>
            <select
              value={selectedMarket}
              onChange={(e) => {
                setSelectedMarket(e.target.value);
                loadPricesAndForecast(commodity, selectedState, e.target.value);
              }}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 bg-slate-50/50 font-medium cursor-pointer"
            >
              <option value="">{isHindi ? 'सभी प्रमुख मंडियां' : 'All Regional Mandis'}</option>
              {availableMarkets.map((m) => (
                <option key={m.market} value={m.market}>
                  {m.name} ({m.market})
                </option>
              ))}
            </select>
          </div>

          {/* Commodity Input */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isHindi ? 'फसल / जिंस (Commodity)' : 'Commodity / Crop'}
            </label>
            <input
              type="text"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
              placeholder={isHindi ? 'उदा. Wheat, Paddy, Mustard...' : 'e.g. Wheat, Paddy, Mustard...'}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 bg-slate-50/50"
            />
          </div>

          {/* Search Button */}
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center gap-2 transition-all"
            >
              <Search className="w-3.5 h-3.5" />
              {loading ? (isHindi ? 'खोज जारी है...' : 'Searching...') : (isHindi ? 'भाव खोजें' : 'Search Mandis')}
            </button>
          </div>
        </form>

        {/* Quick Commodity Pills */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] mr-1">
            {isHindi ? 'त्वरित चयन:' : 'Quick Crops:'}
          </span>
          {[
            { en: 'Wheat', hi: 'गेहूं' },
            { en: 'Paddy', hi: 'धान' },
            { en: 'Mustard', hi: 'सरसों' },
            { en: 'Soyabean', hi: 'सोयाबीन' },
            { en: 'Cotton', hi: 'कपास' },
            { en: 'Gram (Chana)', hi: 'चना' },
            { en: 'Maize', hi: 'मक्का' },
            { en: 'Potato', hi: 'आलू' },
            { en: 'Onion', hi: 'प्याज' },
            { en: 'Tomato', hi: 'टमाटर' }
          ].map((c) => (
            <button
              key={c.en}
              onClick={() => {
                setCommodity(c.en);
                loadPricesAndForecast(c.en, selectedState, selectedMarket);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                commodity.toLowerCase() === c.en.toLowerCase()
                  ? 'bg-forest-800 text-white shadow-2xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {isHindi ? `${c.hi} (${c.en})` : c.en}
            </button>
          ))}
        </div>
      </div>

      {error && <HumanAIErrorCard error={error} moduleName="Mandi Price Intelligence" />}

      {/* Human-Friendly 15-Day Price Forecast Explanation + Chart */}
      {forecast && (
        <div className="space-y-4">
          <HumanAIResultCard
            buildExplanation={(lang) => formatPriceForecastResult(forecast, lang)}
            compact
          />
          <div className="p-6 bg-white rounded-2xl border border-surface-border shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  {isHindi ? `${forecast.commodity} 15-दिवसीय मूल्य प्रक्षेपण (₹ प्रति क्विंटल)` : `${forecast.commodity} 15-Day Price Trajectory (₹ / Quintal)`}
                </h3>
                <span className="text-[11px] text-slate-500">
                  {isHindi ? 'ऊपरी व निचली रेखा संभावित उतार-चढ़ाव सीमा दिखाती है' : 'Shaded band shows possible price uncertainty range (₹ per 100 kg)'}
                </span>
              </div>
              <div className="text-xs text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                {isHindi ? 'पूर्वानुमान अवधि:' : 'Horizon:'} <strong>15 {isHindi ? 'दिन आगे' : 'Days Ahead'}</strong>
              </div>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecast.forecasts}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="forecast_date" stroke="#94A3B8" fontSize={10} tickFormatter={(val) => val.slice(5)} />
                  <YAxis stroke="#94A3B8" fontSize={11} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px', border: '1px solid #CBD5E1' }} />
                  <Area type="monotone" dataKey="confidence_interval_high" stroke="#CBD5E1" fill="#F1F5F9" fillOpacity={0.6} name="Upper Range (₹/Qtl)" />
                  <Area type="monotone" dataKey="confidence_interval_low" stroke="#CBD5E1" fill="#FFFFFF" fillOpacity={1.0} name="Lower Range (₹/Qtl)" />
                  <Line type="monotone" dataKey="predicted_modal_price" stroke="#059669" strokeWidth={2.5} dot={{ fill: '#059669', r: 3 }} name="Estimated Modal Price (₹/Qtl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Mandi Daily Arrivals Table */}
      <div className="bg-white rounded-2xl border border-surface-border shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-sm text-slate-900">
              {isHindi ? 'दैनिक एपीएमसी मंडी भाव अभिलेख' : 'APMC Market Daily Price Records'}
            </h3>
            <span className="text-[11px] text-slate-500">
              {isHindi ? `दिखाया जा रहा है: ${selectedState} | जिंस: ${commodity}` : `Filtered for: ${selectedState} | Crop: ${commodity}`}
            </span>
          </div>
          <span className="text-xs text-slate-500 font-mono bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
            {isHindi ? `कुल मंडियां: ${mandiPrices.length}` : `Records: ${mandiPrices.length}`}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-600 font-semibold">
              <tr>
                <th className="py-3 px-4">{isHindi ? 'राज्य (State)' : 'State'}</th>
                <th className="py-3 px-4">{isHindi ? 'जिला (District)' : 'District'}</th>
                <th className="py-3 px-4">{isHindi ? 'मंडी बाजार (APMC)' : 'APMC Market'}</th>
                <th className="py-3 px-4">{isHindi ? 'फसल (Commodity)' : 'Commodity'}</th>
                <th className="py-3 px-4">{isHindi ? 'न्यूनतम (₹)' : 'Min (₹)'}</th>
                <th className="py-3 px-4">{isHindi ? 'अधिकतम (₹)' : 'Max (₹)'}</th>
                <th className="py-3 px-4 text-emerald-700 font-bold">{isHindi ? 'मॉडल भाव (₹/क्विंटल)' : 'Modal Price (₹/Qtl)'}</th>
                <th className="py-3 px-4">{isHindi ? 'आवक तिथि' : 'Date'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {mandiPrices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 text-xs">
                    {isHindi
                      ? 'इस चयन के लिए कोई मंडी रिकॉर्ड नहीं मिला। कृपया दूसरा राज्य या फसल चुनें।'
                      : 'No mandi records found for this criteria. Try selecting another state or commodity.'}
                  </td>
                </tr>
              ) : (
                mandiPrices.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.state}</td>
                    <td className="py-3 px-4 text-slate-600">{row.district}</td>
                    <td className="py-3 px-4 font-bold text-slate-900">{row.market}</td>
                    <td className="py-3 px-4 font-medium text-emerald-800">{row.commodity}</td>
                    <td className="py-3 px-4 text-slate-500">₹{row.min_price}</td>
                    <td className="py-3 px-4 text-slate-500">₹{row.max_price}</td>
                    <td className="py-3 px-4 font-extrabold text-emerald-700 bg-emerald-50/60">₹{row.modal_price}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px]">{row.arrival_date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
