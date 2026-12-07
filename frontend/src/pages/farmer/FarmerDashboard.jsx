import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import {
  Sprout,
  MapPin,
  CloudSun,
  TrendingUp,
  Stethoscope,
  Wheat,
  Droplets,
  Layers,
  ArrowRight,
  AlertTriangle,
  Settings2,
  Bell,
  Clock,
  Satellite
} from 'lucide-react';

export default function FarmerDashboard() {
  const { user, language } = useAuth();
  const [farms, setFarms] = useState([]);
  const [weather, setWeather] = useState(null);
  const [mandiPrices, setMandiPrices] = useState([]);
  const [satellite, setSatellite] = useState(null);
  const [recentScans, setRecentScans] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const isHindi = language === 'hi';

  const savedState = user?.state || null;
  const savedDistrict = user?.district || null;
  const savedBlock = user?.block || null;
  const savedVillage = user?.village || null;
  const hasSavedLocation = Boolean(savedState);

  const formattedLocation = [savedVillage, savedBlock, savedDistrict, savedState]
    .filter(Boolean)
    .join(', ');

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      setLoading(true);
      try {
        const farmsPromise = apiRequest('/farms').catch(() => []);
        const historyPromise = apiRequest('/doctor/history').catch(() => []);
        const notifPromise = apiRequest('/assistant/notifications').catch(() => []);

        if (!savedState) {
          const [farmsRes, historyRes, notifRes] = await Promise.all([
            farmsPromise,
            historyPromise,
            notifPromise
          ]);
          if (!active) return;
          setFarms(Array.isArray(farmsRes) ? farmsRes : []);
          setRecentScans(Array.isArray(historyRes) ? historyRes.slice(0, 3) : []);
          setNotifications(Array.isArray(notifRes) ? notifRes.slice(0, 3) : (notifRes?.notifications || []).slice(0, 3));
          setWeather(null);
          setMandiPrices([]);
          setSatellite(null);
          setLoading(false);
          return;
        }

        // Use farmer's saved LGD coordinates (or resolve via backend if legacy record lacks coords)
        let lat = user?.latitude;
        let lng = user?.longitude;
        if (lat == null || lng == null) {
          try {
            const q = new URLSearchParams({ state: savedState });
            if (savedDistrict) q.set('district', savedDistrict);
            const locRes = await apiRequest(`/locations/resolve?${q.toString()}`);
            lat = locRes?.latitude;
            lng = locRes?.longitude;
          } catch {
            // Keep null; never fabricate a random state's coordinates
          }
        }

        const weatherPromise =
          lat != null && lng != null
            ? apiRequest(`/weather/forecast?lat=${lat}&lng=${lng}`).catch(() => null)
            : Promise.resolve(null);

        const satellitePromise =
          lat != null && lng != null
            ? apiRequest(`/satellite/observe?lat=${lat}&lng=${lng}`).catch(() => null)
            : Promise.resolve(null);

        const primaryCrop = user?.primary_crops?.[0] || 'Wheat';
        const mandiPromise = apiRequest(
          `/market/prices?commodity=${encodeURIComponent(primaryCrop)}&state=${encodeURIComponent(savedState)}`
        ).catch(() => ({ records: [] }));

        const [farmsRes, weatherRes, mandiRes, satRes, historyRes, notifRes] = await Promise.all([
          farmsPromise,
          weatherPromise,
          mandiPromise,
          satellitePromise,
          historyPromise,
          notifPromise
        ]);

        if (!active) return;
        setFarms(Array.isArray(farmsRes) ? farmsRes : []);
        setWeather(weatherRes);
        setMandiPrices(mandiRes?.records || []);
        setSatellite(satRes);
        setRecentScans(Array.isArray(historyRes) ? historyRes.slice(0, 3) : []);
        setNotifications(Array.isArray(notifRes) ? notifRes.slice(0, 3) : (notifRes?.notifications || []).slice(0, 3));
      } catch (e) {
        console.error('Dashboard data load error:', e);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboardData();
    return () => {
      active = false;
    };
  }, [savedState, savedDistrict, user?.latitude, user?.longitude]);

  const totalAcres = farms.reduce((acc, f) => acc + (f.area_acres || 0), 0);

  const getGreeting = () => {
    const name = user?.full_name || (isHindi ? 'किसान साथी' : 'Farmer Partner');
    if (language === 'hi' || language === 'bho' || language === 'mai') return `राम-राम, ${name}!`;
    if (language === 'pa') return `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ${name}!`;
    if (language === 'bn') return `নমস্কার, ${name}!`;
    if (language === 'mr') return `जय महाराष्ट्र, ${name}!`;
    return `Welcome back, ${name}!`;
  };

  const regionShortLabel = savedDistrict ? `${savedDistrict}, ${savedState}` : savedState;

  const ndviValue = satellite?.ndvi_mean ?? satellite?.indices?.ndvi ?? null;
  const ndviLabel =
    ndviValue == null
      ? null
      : ndviValue >= 0.6
      ? isHindi
        ? 'स्वस्थ फसल छतरी'
        : 'Healthy Canopy'
      : ndviValue >= 0.35
      ? isHindi
        ? 'मध्यम हरियाली'
        : 'Moderate Canopy'
      : isHindi
      ? 'कम हरियाली / तनाव'
      : 'Low Canopy / Stress';

  return (
    <div className="space-y-6">
      {/* Welcome & Farmer Profile Header */}
      <div className="rounded-2xl bg-forest-900 text-white p-6 sm:p-8 shadow-xs border border-forest-800">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-400/20">
              <Sprout className="w-3.5 h-3.5" />
              {isHindi ? 'किसान खाता' : 'Farmer Account'}
            </div>

            {hasSavedLocation && (
              <div
                data-testid="dashboard-saved-location"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium border border-white/20"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>{formattedLocation}</span>
                <Link
                  to="/farmer/profile"
                  className="ml-1 text-[11px] text-emerald-300 hover:text-emerald-200 underline underline-offset-2"
                >
                  {isHindi ? 'बदलें' : 'Change'}
                </Link>
              </div>
            )}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-2">
            {getGreeting()}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            {hasSavedLocation
              ? isHindi
                ? `${regionShortLabel} के लिए आपका कृषि डैशबोर्ड तैयार है। खेत का मौसम, मंडी भाव, उपग्रह फसल स्वास्थ्य और एआई सलाह एक स्थान पर देखें।`
                : `Your farm overview is configured for ${regionShortLabel}. Track local weather, mandi rates, satellite vegetation indices, and AI crop advisories in one place.`
              : isHindi
              ? 'आपके कृषि डैशबोर्ड में स्वागत है। अपने क्षेत्र का मौसम और मंडी भाव देखने के लिए प्रोफ़ाइल में अपना राज्य और जिला जोड़ें।'
              : 'Welcome to your farm overview. Add your State and District in Profile Settings to enable local weather, mandi prices, and satellite monitoring.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/farmer/doctor"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-forest-950 text-xs font-bold hover:bg-emerald-400 transition-colors shadow-xs"
            >
              <Stethoscope className="w-4 h-4" />
              {isHindi ? 'एआई फसल डॉक्टर' : 'AI Crop Doctor'}
            </Link>
            <Link
              to="/farmer/twin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-white text-xs font-semibold hover:bg-white/20 transition-colors border border-white/20"
            >
              <Layers className="w-4 h-4" />
              {isHindi ? 'डिजिटल फार्म ट्विन' : 'Digital Farm Twin'}
            </Link>
          </div>
        </div>
      </div>

      {/* Non-Blocking Prompt for Existing Users Without Saved Location */}
      {!hasSavedLocation && (
        <div
          data-testid="complete-location-banner"
          className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                {isHindi ? 'अपने खेत का स्थान पूरा करें' : 'Complete Your Farm Location'}
              </h2>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                {isHindi
                  ? 'आपके खाते में अभी राज्य और जिला सहेजा नहीं गया है। सटीक मौसम पूर्वानुमान, मंडी भाव और उपग्रह जानकारी के लिए कृपया अपना स्थान चुनें। अन्य सभी उपकरण उपलब्ध हैं।'
                  : 'Your account does not have a saved State and District yet. Set your location once in Profile Settings for accurate local weather, mandi prices, and satellite monitoring. All other AI tools remain accessible.'}
              </p>
            </div>
          </div>
          <Link
            to="/farmer/profile"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold transition-colors shrink-0"
          >
            <Settings2 className="w-4 h-4" />
            {isHindi ? 'स्थान सेट करें' : 'Set Farm Location'}
          </Link>
        </div>
      )}

      {/* Genuine KPI Overview Cards (Zero Fabricated Fallback Numbers) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Registered Farmland */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">{isHindi ? 'पंजीकृत खेत' : 'Registered Farmland'}</span>
            <MapPin className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{loading ? '...' : totalAcres.toFixed(1)}</span>
            <span className="text-xs text-slate-500 font-medium">
              {isHindi ? `एकड़ (${farms.length} खेत)` : `Acres (${farms.length} parcels)`}
            </span>
          </div>
          <Link to="/farmer/farms" className="mt-3 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 hover:underline">
            {isHindi ? 'खेत पंजीयन प्रबंधित करें' : 'Manage farm registry'} <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* 2. Field Weather */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold truncate">
              {hasSavedLocation
                ? isHindi
                  ? `खेत मौसम (${regionShortLabel})`
                  : `Field Weather (${regionShortLabel})`
                : isHindi
                ? 'खेत मौसम'
                : 'Field Weather'}
            </span>
            <CloudSun className="w-4 h-4 text-amber-500 shrink-0" />
          </div>
          {hasSavedLocation ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {loading
                    ? '...'
                    : weather?.current?.temperature_c != null
                    ? `${weather.current.temperature_c}°C`
                    : '—'}
                </span>
                <span className="text-xs text-slate-500 font-medium truncate">
                  {loading ? 'Loading...' : weather?.current?.condition || 'Forecast unavailable'}
                </span>
              </div>
              <Link to="/farmer/weather" className="mt-3 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 hover:underline">
                {isHindi ? '7-दिवसीय मौसम पूर्वानुमान' : '7-day agro forecast'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500 py-1">{isHindi ? 'स्थान सेट नहीं है' : 'Location not set'}</p>
              <Link to="/farmer/profile" className="mt-2 text-[11px] font-semibold text-amber-700 flex items-center gap-1 hover:underline">
                {isHindi ? 'स्थान जोड़ें' : 'Set your location'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          )}
        </div>

        {/* 3. Mandi Price Benchmark */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold truncate">
              {hasSavedLocation
                ? isHindi
                  ? `मंडी भाव (${savedState})`
                  : `Mandi Benchmark (${savedState})`
                : isHindi
                ? 'मंडी भाव'
                : 'Mandi Benchmark'}
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          {hasSavedLocation ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {loading
                    ? '...'
                    : mandiPrices[0]?.modal_price != null
                    ? `₹${mandiPrices[0].modal_price}`
                    : '—'}
                </span>
                <span className="text-xs text-slate-500 font-medium truncate">
                  {loading
                    ? 'Loading...'
                    : mandiPrices[0]?.commodity
                    ? `/ Qtl (${mandiPrices[0].commodity})`
                    : isHindi
                    ? 'मंडी डेटा देखें'
                    : 'View live rates'}
                </span>
              </div>
              <Link to="/farmer/market" className="mt-3 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 hover:underline">
                {isHindi ? 'सभी मंडियों के भाव देखें' : 'View mandi prices'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500 py-1">{isHindi ? 'राज्य चुनें' : 'Set state for local mandis'}</p>
              <Link to="/farmer/profile" className="mt-2 text-[11px] font-semibold text-amber-700 flex items-center gap-1 hover:underline">
                {isHindi ? 'स्थान जोड़ें' : 'Set your location'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          )}
        </div>

        {/* 4. Satellite Vegetation Index (Live Computed from Farmer Coordinates) */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">{isHindi ? 'उपग्रह हरियाली (NDVI)' : 'Satellite NDVI'}</span>
            <Satellite className="w-4 h-4 text-emerald-600 shrink-0" />
          </div>
          {hasSavedLocation ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900">
                  {loading ? '...' : ndviValue != null ? Number(ndviValue).toFixed(2) : '—'}
                </span>
                {ndviLabel && (
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full truncate">
                    {ndviLabel}
                  </span>
                )}
              </div>
              <Link to="/farmer/satellite" className="mt-3 text-[11px] font-semibold text-emerald-700 flex items-center gap-1 hover:underline">
                {isHindi ? 'उपग्रह फसल विश्लेषण' : 'Satellite crop monitoring'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          ) : (
            <>
              <p className="text-xs text-slate-500 py-1">{isHindi ? 'स्थान सेट नहीं है' : 'Location not set'}</p>
              <Link to="/farmer/profile" className="mt-2 text-[11px] font-semibold text-amber-700 flex items-center gap-1 hover:underline">
                {isHindi ? 'स्थान जोड़ें' : 'Set your location'} <ArrowRight className="w-3 h-3" />
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Live Farm Activity & Recent AI Analysis (Genuine Persisted Data Only) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent AI Crop Diagnoses */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-forest-800" />
              {isHindi ? 'हाल की एआई फसल जांच' : 'Recent AI Crop Analyses'}
            </h2>
            <Link to="/farmer/doctor" className="text-xs font-semibold text-emerald-700 hover:underline">
              {isHindi ? 'नई जांच करें' : 'New scan'}
            </Link>
          </div>
          {recentScans.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              {isHindi
                ? 'अभी तक कोई फसल जांच रिकॉर्ड नहीं है। पत्ती की जांच शुरू करने के लिए एआई फसल डॉक्टर खोलें।'
                : 'No crop scans recorded yet. Open AI Crop Doctor to analyze a leaf photo or field symptoms.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentScans.map((scan) => (
                <div key={scan.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {scan.crop}: {scan.top_prediction?.disease_name || 'Diagnosis Recorded'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {scan.timestamp ? new Date(scan.timestamp).toLocaleDateString() : ''}
                    </div>
                  </div>
                  {scan.affected_area_percentage != null && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                      {Number(scan.affected_area_percentage).toFixed(1)}% area
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Registered Farms & Alerts */}
        <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-forest-800" />
              {isHindi ? 'आपके खेत व सूचनाएं' : 'Registered Farms & Alerts'}
            </h2>
            <Link to="/farmer/farms" className="text-xs font-semibold text-emerald-700 hover:underline">
              {isHindi ? 'सभी खेत देखें' : 'View farms'}
            </Link>
          </div>
          {farms.length === 0 && notifications.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              {isHindi
                ? 'अभी कोई खेत पंजीकृत नहीं है। अपनी भूमि और फसल चक्र जोड़ने के लिए खेत पंजीयन खोलें।'
                : 'No farm parcels registered yet. Add your first field in Farm Registry to track soil and crop cycles.'}
            </p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {farms.slice(0, 2).map((farm) => (
                <div key={farm.id || farm._id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">{farm.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {farm.current_crop || 'Crop not set'} • {farm.area_acres || 0} acres • {farm.district || farm.state || ''}
                    </div>
                  </div>
                </div>
              ))}
              {notifications.slice(0, 2).map((n, idx) => (
                <div key={n.id || n._id || idx} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-100 text-amber-900">
                  <div className="font-semibold">{n.title || 'Farm Advisory'}</div>
                  <div className="text-[11px] text-amber-800 line-clamp-1">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Essential Feature Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              {isHindi ? 'एआई फसल डॉक्टर' : 'AI Crop Doctor'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {isHindi
                ? 'रोगग्रस्त पत्ती का फोटो अपलोड करें या लक्षण लिखें। 11 फसलों में रोग, कीट, खरपतवार और पोषक तत्व की कमी की जांच करें।'
                : 'Upload a crop leaf photo or enter observed symptoms to screen diseases, leaf severity, pests, weeds, nutrient deficiencies, and agricultural documents.'}
            </p>
          </div>
          <Link
            to="/farmer/doctor"
            className="inline-flex items-center justify-between w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
          >
            <span>{isHindi ? 'फसल पत्ती की जांच करें' : 'Diagnose Crop Leaf'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Wheat className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              {isHindi ? 'मृदा स्वास्थ्य व उर्वरक सलाह' : 'Soil Health & Fertilizer Advisor'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {isHindi
                ? 'मृदा परीक्षण के अनुसार सटीक पोषक तत्व घाटा जानें और यूरिया, डीएपी व एमओपी की बोरियों का संतुलित हिसाब निकालें।'
                : 'Calculate nutrient deficits from soil test values and convert NPK needs into practical Urea, DAP, and MOP bag schedules.'}
            </p>
          </div>
          <Link
            to="/farmer/soil"
            className="inline-flex items-center justify-between w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
          >
            <span>{isHindi ? 'खाद का हिसाब करें' : 'Calculate Fertilizer Plan'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center mb-4">
              <Droplets className="w-5 h-5" />
            </div>
            <h3 className="font-display font-bold text-base text-slate-900 mb-1">
              {isHindi ? 'स्मार्ट सिंचाई योजना (FAO-56)' : 'Smart Irrigation (FAO-56)'}
            </h3>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {isHindi
                ? 'पेनमैन-मोंटीथ विधि से दैनिक फसल जल आवश्यकता (ETc) और प्रभावी वर्षा के आधार पर सिंचाई अंतराल तय करें।'
                : 'Estimate daily crop water requirement (ETc) using FAO-56 Penman-Monteith equations adjusted for soil type and rainfall.'}
            </p>
          </div>
          <Link
            to="/farmer/irrigation"
            className="inline-flex items-center justify-between w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-colors"
          >
            <span>{isHindi ? 'पानी की आवश्यकता मापें' : 'Calculate Water Deficit'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
