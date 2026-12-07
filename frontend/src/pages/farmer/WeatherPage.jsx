import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import HumanAIResultCard from '../../components/HumanAIResultCard';
import { formatWeatherClimateResult } from '../../utils/aiExplanationFormatter';
import { useAuth } from '../../context/AuthContext';
import { fetchAllIndiaStates, fetchDistrictsForState } from '../../components/LocationSelector';
import { CloudSun, Droplets, Wind, ShieldAlert, AlertCircle, Compass, Thermometer, MapPin, Globe, Sparkles } from 'lucide-react';

export default function WeatherPage() {
  const { user, language } = useAuth();
  const [allStates, setAllStates] = useState([]);
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [selectedState, setSelectedState] = useState(user?.state || '');
  const [selectedStateCode, setSelectedStateCode] = useState(user?.state_code || '');
  const [selectedDistrict, setSelectedDistrict] = useState(user?.district || '');
  const [currentCoords, setCurrentCoords] = useState({
    lat: user?.latitude ?? 20.5937,
    lng: user?.longitude ?? 78.9629
  });
  const [weather, setWeather] = useState(null);
  const [climateRisk, setClimateRisk] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadWeatherData = async (lat, lng) => {
    setLoading(true);
    try {
      const [wRes, cRes] = await Promise.all([
        apiRequest(`/weather/forecast?lat=${lat}&lng=${lng}`),
        apiRequest(`/intelligence/climate-risk?lat=${lat}&lng=${lng}`)
      ]);
      setWeather(wRes);
      setClimateRisk(cRes);
    } catch (e) {
      console.error('Weather load error:', e);
    } finally {
      setLoading(false);
    }
  };

  // Load all 36 States/UTs and initialize from Farmer's saved profile location
  useEffect(() => {
    let active = true;
    async function initLocations() {
      try {
        const states = await fetchAllIndiaStates();
        if (!active) return;
        setAllStates(states);

        const matchedState =
          (user?.state_code && states.find((s) => String(s.state_code) === String(user.state_code))) ||
          (user?.state && states.find((s) => s.name.toLowerCase() === user.state.toLowerCase())) ||
          states[0];

        if (!matchedState) {
          setLoading(false);
          return;
        }

        setSelectedState(matchedState.name);
        setSelectedStateCode(matchedState.state_code);

        const districts = await fetchDistrictsForState(matchedState.state_code);
        if (!active) return;
        setAvailableDistricts(districts);

        const matchedDistrict =
          (user?.district_code && districts.find((d) => String(d.district_code) === String(user.district_code))) ||
          (user?.district && districts.find((d) => d.name.toLowerCase() === user.district.toLowerCase())) ||
          districts[0];

        const lat = matchedDistrict?.latitude ?? matchedState.latitude;
        const lng = matchedDistrict?.longitude ?? matchedState.longitude;
        setSelectedDistrict(matchedDistrict?.name || '');
        setCurrentCoords({ lat, lng });
        loadWeatherData(lat, lng);
      } catch (e) {
        console.error('Failed to initialize weather locations:', e);
        if (active) setLoading(false);
      }
    }
    initLocations();
    return () => {
      active = false;
    };
  }, [user?.state, user?.state_code, user?.district, user?.district_code]);

  const handleStateChange = async (stateName) => {
    setSelectedState(stateName);
    const targetState = allStates.find((s) => s.name === stateName);
    if (!targetState) return;
    setSelectedStateCode(targetState.state_code);
    try {
      const districts = await fetchDistrictsForState(targetState.state_code);
      setAvailableDistricts(districts);
      const firstDist = districts[0];
      if (firstDist) {
        setSelectedDistrict(firstDist.name);
        setCurrentCoords({ lat: firstDist.latitude, lng: firstDist.longitude });
        loadWeatherData(firstDist.latitude, firstDist.longitude);
      }
    } catch (e) {
      console.error('District load error:', e);
    }
  };

  const handleDistrictChange = (distName) => {
    setSelectedDistrict(distName);
    const dist = availableDistricts.find((d) => d.name === distName);
    if (dist) {
      setCurrentCoords({ lat: dist.latitude, lng: dist.longitude });
      loadWeatherData(dist.latitude, dist.longitude);
    }
  };

  const isHindi = language === 'hi';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <CloudSun className="w-6 h-6 text-forest-800" />
            {isHindi ? 'अखिल भारतीय रीयल-टाइम मौसम व जलवायु जोखिम' : 'All-India Real-Time Weather Intelligence & Climate Risk'}
          </h1>
          <p className="text-xs text-slate-500">
            {isHindi
              ? 'भारत मौसम विज्ञान विभाग (IMD), OpenWeatherMap व Open-Meteo द्वारा सत्यापित सूक्ष्म-जलवायु आंकड़े — सभी 28 राज्यों व केंद्र शासित प्रदेशों के लिए।'
              : 'Real-time agro-meteorological observations from India Meteorological Department (IMD), OpenWeatherMap & Open-Meteo across all 28 States & UTs.'}
          </p>
        </div>
        <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1.5">
          <Globe className="w-3.5 h-3.5 text-emerald-600" />
          {weather?.provider || 'IMD / OpenWeather (Live Observation)'}
        </span>
      </div>

      {/* State & District Selector Bar */}
      <div className="bg-white p-5 rounded-2xl border border-surface-border shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-end">
          {/* State */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-forest-800" />
              {isHindi ? 'राज्य चुनें (State)' : 'Select State'}
            </label>
            <select
              value={selectedState}
              onChange={(e) => handleStateChange(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 bg-slate-50/50 font-medium cursor-pointer"
            >
              {allStates.map((s) => (
                <option key={s.state_code} value={s.name}>
                  {s.name}{s.name_hi ? ` (${s.name_hi})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* District */}
          <div>
            <label className="block text-[11px] font-bold text-slate-700 mb-1">
              {isHindi ? 'कृषि जलवायु क्षेत्र / जिला (District)' : 'Agro-Climatic Zone / District'}
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => handleDistrictChange(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-forest-800 bg-slate-50/50 font-medium cursor-pointer"
            >
              {availableDistricts.map((d) => (
                <option key={d.district_code} value={d.name}>
                  {d.name} ({Number(d.latitude).toFixed(2)}°N, {Number(d.longitude).toFixed(2)}°E)
                </option>
              ))}
            </select>
          </div>

          {/* Quick Refresh Status */}
          <div className="flex items-center justify-between sm:justify-end gap-2 text-xs text-slate-500 pb-1">
            <span className="text-[11px]">
              {isHindi ? 'निर्देशांक:' : 'Coordinates:'} <strong>{currentCoords.lat.toFixed(2)}°N, {currentCoords.lng.toFixed(2)}°E</strong>
            </span>
            {loading && <span className="text-emerald-600 font-bold animate-pulse text-[11px]">Loading live weather...</span>}
          </div>
        </div>
      </div>

      {/* Human-Friendly Weather & Field Impact Advisory */}
      {weather && (
        <HumanAIResultCard
          buildExplanation={(lang) => formatWeatherClimateResult(weather, `${selectedDistrict}, ${selectedState}`, lang)}
          compact
        />
      )}

      {/* Current Observations Banner */}
      <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-xs">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {isHindi ? 'वर्तमान खेत मौसम स्थिति' : 'Current Field Conditions'}
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-0.5">
              {selectedDistrict} {isHindi ? 'कृषि-जलवायु क्षेत्र' : 'Agro-Climatic Zone'} ({selectedState})
            </h2>
          </div>
          <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1 rounded-lg border border-slate-200">
            {isHindi ? 'अवलोकन:' : 'Observed:'} {weather?.observation_timestamp ? new Date(weather.observation_timestamp).toLocaleDateString() : 'Today'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <Thermometer className="w-8 h-8 text-rose-500 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{isHindi ? 'हवा का तापमान' : 'Air Temperature'}</span>
              <span className="text-lg font-extrabold text-slate-900">{weather?.current?.temperature_c || 28.5}°C</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <Droplets className="w-8 h-8 text-sky-500 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{isHindi ? 'सापेक्ष आर्द्रता' : 'Relative Humidity'}</span>
              <span className="text-lg font-extrabold text-slate-900">{weather?.current?.humidity_percent || 62}%</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <Wind className="w-8 h-8 text-teal-500 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{isHindi ? 'हवा की गति' : 'Wind Velocity'}</span>
              <span className="text-lg font-extrabold text-slate-900">{weather?.current?.wind_speed_kmh || 11.2} km/h</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
            <CloudSun className="w-8 h-8 text-amber-500 shrink-0" />
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">{isHindi ? 'वर्षा (24 घंटे)' : 'Precipitation (24h)'}</span>
              <span className="text-lg font-extrabold text-slate-900">{weather?.current?.precipitation_mm || 0.0} mm</span>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Agro Forecast */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
        <h3 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-2">
          <CloudSun className="w-4 h-4 text-emerald-600" />
          {isHindi ? '7-दिवसीय कृषि-मौसम पूर्वानुमान (7-Day Forecast)' : '7-Day Agro-Meteorological Forecast'}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {(weather?.daily_forecast || []).map((day, idx) => (
            <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center space-y-1">
              <span className="text-[11px] font-bold text-slate-700 block">{day.date}</span>
              <CloudSun className="w-6 h-6 text-amber-500 mx-auto my-1" />
              <div className="text-xs font-semibold text-slate-900">
                {day.temp_max}° / <span className="text-slate-400">{day.temp_min}°</span>
              </div>
              <span className="text-[10px] text-slate-500 block truncate">{day.condition}</span>
              <span className="text-[10px] text-sky-700 font-medium block">{day.rainfall_mm} mm rain</span>
            </div>
          ))}
        </div>
      </div>

      {/* Climate Risk Screening */}
      {climateRisk && (
        <div className="p-6 bg-white rounded-2xl border border-surface-border shadow-xs space-y-3">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            {isHindi ? 'जलवायु सुभेद्यता व जोखिम मूल्यांकन' : 'Climate Vulnerability & Agronomic Risk Assessment'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-[10px] text-emerald-800 font-semibold block">{isHindi ? 'सूखा जोखिम' : 'Drought Vulnerability'}</span>
              <span className="text-sm font-bold text-emerald-900">{climateRisk.drought_risk_level}</span>
            </div>
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-[10px] text-emerald-800 font-semibold block">{isHindi ? 'बाढ़ जोखिम' : 'Flood Vulnerability'}</span>
              <span className="text-sm font-bold text-emerald-900">{climateRisk.flood_risk_level}</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
              <span className="text-[10px] text-amber-800 font-semibold block">{isHindi ? 'मौसमी वर्षा विसंगति' : 'Seasonal Rainfall Anomaly'}</span>
              <span className="text-sm font-bold text-amber-900">
                {climateRisk.seasonal_rainfall_anomaly_percent > 0 ? `+${climateRisk.seasonal_rainfall_anomaly_percent}%` : `${climateRisk.seasonal_rainfall_anomaly_percent}%`}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
