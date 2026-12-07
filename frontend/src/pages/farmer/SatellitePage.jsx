import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Satellite, Info, MapPin, ShieldAlert, Droplets } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import HumanAIResultCard, { HumanAIErrorCard } from '../../components/HumanAIResultCard';
import { formatSatelliteResult } from '../../utils/aiExplanationFormatter';

export default function SatellitePage() {
  const { user, language } = useAuth();
  const isHindi = language === 'hi';

  const [farms, setFarms] = useState([]);
  const [selectedCoords, setSelectedCoords] = useState({
    label: user?.district && user?.state ? `${user.district}, ${user.state}` : (user?.state || 'India Reference Point'),
    lat: user?.latitude ?? 20.5937,
    lng: user?.longitude ?? 78.9629
  });
  const [data, setData] = useState(null);
  const [stressData, setStressData] = useState(null);
  const [hazardData, setHazardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSatelliteSuite = async (lat, lng, farmId = 'PROFILE-LOC') => {
    setLoading(true);
    setError('');
    try {
      const [obsRes, stressRes, hazardRes] = await Promise.all([
        apiRequest(`/satellite/observe?farm_id=${encodeURIComponent(farmId)}&lat=${lat}&lng=${lng}`),
        apiRequest(`/satellite/crop-stress?lat=${lat}&lng=${lng}`).catch(() => null),
        apiRequest(`/satellite/flood-drought?lat=${lat}&lng=${lng}`).catch(() => null)
      ]);
      setData(obsRes);
      setStressData(stressRes);
      setHazardData(hazardRes);
    } catch (e) {
      setError(e.message || 'Satellite observation failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    async function init() {
      const farmList = await apiRequest('/farms').catch(() => []);
      if (!active) return;
      const validFarms = Array.isArray(farmList) ? farmList : [];
      setFarms(validFarms);

      const lat = user?.latitude ?? validFarms[0]?.latitude ?? 20.5937;
      const lng = user?.longitude ?? validFarms[0]?.longitude ?? 78.9629;
      const label =
        user?.district && user?.state
          ? `${user.district}, ${user.state}`
          : validFarms[0]?.name || 'India Reference Point';
      setSelectedCoords({ label, lat, lng });
      fetchSatelliteSuite(lat, lng, validFarms[0]?.id || 'PROFILE-LOC');
    }
    init();
    return () => {
      active = false;
    };
  }, [user?.latitude, user?.longitude, user?.district, user?.state]);

  const indexChartData = data
    ? [
        { name: 'NDVI (Greenness)', value: Number(data.ndvi_mean ?? 0), color: '#059669' },
        { name: 'NDWI (Moisture)', value: Number(data.ndwi_mean ?? 0), color: '#0284C7' },
        { name: 'EVI (Canopy)', value: Number(data.evi_mean ?? 0), color: '#10B981' },
        { name: 'SAVI (Soil-Adj)', value: Number(data.savi_mean ?? 0), color: '#D97706' }
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Satellite className="w-6 h-6 text-forest-800" />
            {isHindi ? 'उपग्रह फसल स्वास्थ्य निगरानी (Sentinel-2)' : 'Satellite Crop Health Monitoring (Sentinel-2)'}
          </h1>
          <p className="text-xs text-slate-500">
            Multi-spectral vegetation &amp; moisture indices (NDVI, NDWI, EVI, SAVI), crop stress screening, and flood/drought risk assessment.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
          <MapPin className="w-3.5 h-3.5 text-emerald-700" />
          <span className="font-semibold">{selectedCoords.label}</span>
          <span className="text-slate-400">({Number(selectedCoords.lat).toFixed(2)}°N, {Number(selectedCoords.lng).toFixed(2)}°E)</span>
        </div>
      </div>

      {/* Optional Farm Parcel Switcher if Farmer has registered farms */}
      {farms.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-600">Select Monitored Parcel:</span>
          {farms.map((f) => (
            <button
              key={f.id || f._id}
              type="button"
              onClick={() => {
                const lat = f.latitude ?? selectedCoords.lat;
                const lng = f.longitude ?? selectedCoords.lng;
                setSelectedCoords({ label: `${f.name} (${f.district || f.state || ''})`, lat, lng });
                fetchSatelliteSuite(lat, lng, f.id || f._id);
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-emerald-500 text-slate-700 font-medium transition-colors"
            >
              {f.name}
            </button>
          ))}
        </div>
      )}

      {/* Mandatory Optical Satellite Disclaimer */}
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs flex items-center gap-2">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Earth Observation Notice:</strong>{' '}
          {data?.disclaimer ||
            'Optical Sentinel-2 satellite observations have a 5-day revisit cycle and depend on cloud-free skies. Verify field stress on foot before spraying or irrigating.'}
        </span>
      </div>

      {loading && (
        <div className="p-8 bg-white rounded-2xl border border-surface-border text-center text-xs text-slate-500 animate-pulse">
          Loading Sentinel-2 vegetation (NDVI, NDWI, EVI, SAVI), crop stress, and flood/drought indices...
        </div>
      )}

      {error && !loading && <HumanAIErrorCard error={error} moduleName="Satellite Crop Health" />}

      {data && !loading && (
        <>
          <HumanAIResultCard buildExplanation={(lang) => formatSatelliteResult(data, lang)} />

          {/* Genuine Computed Spectral Indices Bar Chart */}
          <div className="p-6 rounded-2xl bg-white border border-surface-border shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="font-bold text-sm text-slate-900">Computed Multi-Spectral Vegetation &amp; Moisture Indices</h2>
                <span className="text-xs text-slate-500">
                  Actual backend-computed indices for {selectedCoords.label} (no fabricated historical curve)
                </span>
              </div>
              <div className="text-xs text-slate-500">
                <span>Acquisition: <strong>{data.acquisition_date}</strong></span> |{' '}
                <span>Cloud Cover: <strong>{data.cloud_cover_percent}%</strong></span>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={indexChartData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#64748B" fontSize={11} />
                  <YAxis domain={[-0.2, 1.0]} stroke="#64748B" fontSize={11} />
                  <Tooltip contentStyle={{ borderRadius: '0.75rem', fontSize: '12px' }} />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                    {indexChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Crop Stress Detection & Flood/Drought Assessment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stressData && (
              <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  Crop Stress Detection
                </h3>
                <div className="text-xs text-slate-700 space-y-1.5">
                  {stressData.spatial_stress_summary ? (
                    <>
                      <div><strong>Healthy Canopy Area:</strong> {stressData.spatial_stress_summary.healthy_canopy_pct}%</div>
                      <div><strong>Moderate Moisture Stress:</strong> {stressData.spatial_stress_summary.moderate_moisture_stress_pct}%</div>
                      {stressData.spatial_stress_summary.severe_chlorophyll_deficiency_pct != null && (
                        <div><strong>Severe Chlorophyll Deficiency:</strong> {stressData.spatial_stress_summary.severe_chlorophyll_deficiency_pct}%</div>
                      )}
                    </>
                  ) : (
                    <div><strong>Stress Status:</strong> {stressData.stress_level || stressData.status || 'Evaluated'}</div>
                  )}
                  {stressData.recommended_action && (
                    <p className="text-slate-600 pt-1 leading-relaxed">{stressData.recommended_action}</p>
                  )}
                  {stressData.advisory && <p className="text-slate-600 pt-1 leading-relaxed">{stressData.advisory}</p>}
                </div>
              </div>
            )}

            {hazardData && (
              <div className="p-5 rounded-2xl bg-white border border-surface-border shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Droplets className="w-4 h-4 text-sky-600" />
                  Flood &amp; Drought Assessment
                </h3>
                <div className="text-xs text-slate-700 space-y-1.5">
                  {hazardData.drought_assessment ? (
                    <>
                      <div>
                        <strong>Drought Status:</strong>{' '}
                        {String(hazardData.drought_assessment.drought_category || '').replace(/_/g, ' ')}
                      </div>
                      <div>
                        <strong>Vegetation Condition Index (VCI):</strong>{' '}
                        {hazardData.drought_assessment.vegetation_condition_index_vci}
                      </div>
                    </>
                  ) : (
                    <div><strong>Drought Risk:</strong> {hazardData.drought_risk || 'Evaluated'}</div>
                  )}
                  {hazardData.flood_inundation_risk ? (
                    <div>
                      <strong>Flood Risk:</strong>{' '}
                      {String(
                        hazardData.flood_inundation_risk.risk_level ||
                          hazardData.flood_inundation_risk.flood_risk_category ||
                          'Low / Normal'
                      ).replace(/_/g, ' ')}
                    </div>
                  ) : (
                    <div><strong>Flood Risk:</strong> {hazardData.flood_risk || 'Evaluated'}</div>
                  )}
                  {hazardData.advisory && <p className="text-slate-600 pt-1 leading-relaxed">{hazardData.advisory}</p>}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
