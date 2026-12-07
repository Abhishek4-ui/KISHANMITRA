import React, { useState, useEffect } from 'react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { MapPin, Plus, Trash2, Calendar, Droplets, Wheat, AlertCircle, CheckCircle2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export default function FarmRegistryPage() {
  const { user } = useAuth();
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFarm, setNewFarm] = useState({
    name: '',
    state: user?.state || '',
    district: user?.district || '',
    village: user?.village || '',
    latitude: user?.latitude ?? 20.5937,
    longitude: user?.longitude ?? 78.9629,
    area_acres: 3.5,
    soil_type: 'Alluvial',
    water_source: 'Canal / Tubewell',
    current_crop: user?.primary_crops?.[0] || 'Wheat'
  });
  const [error, setError] = useState('');

  const loadFarms = async () => {
    try {
      const data = await apiRequest('/farms');
      setFarms(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarms();
  }, []);

  const handleCreateFarm = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await apiRequest('/farms', {
        method: 'POST',
        body: JSON.stringify({
          ...newFarm,
          latitude: Number(newFarm.latitude),
          longitude: Number(newFarm.longitude),
          area_acres: Number(newFarm.area_acres)
        })
      });
      setShowAddModal(false);
      loadFarms();
    } catch (err) {
      setError(err.message || 'Failed to register farm.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-surface-border">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
            Digital Farm Registry
          </h1>
          <p className="text-xs text-slate-500">
            Maintain your land parcels, geo-coordinates, soil textures, and crop cycle history.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 text-white text-xs font-semibold hover:bg-forest-900 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Register New Farm
        </button>
      </div>

      {/* Interactive Leaflet Map of Registered Farms */}
      <div className="bg-white p-4 rounded-2xl border border-surface-border shadow-2xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-emerald-600" /> Geographic Parcel Mapping
          </span>
          <span className="text-[11px] text-slate-400">OpenStreetMap / Leaflet Integration</span>
        </div>
        <div className="h-64 sm:h-80 w-full rounded-xl overflow-hidden border border-slate-200">
          <MapContainer
            center={[29.6857, 76.9905]}
            zoom={10}
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {farms.map((f) => (
              <Marker key={f.id} position={[f.latitude || 29.6857, f.longitude || 76.9905]}>
                <Popup>
                  <div className="text-xs font-sans">
                    <span className="font-bold text-slate-900 block">{f.name}</span>
                    <span className="text-slate-600 block">{f.area_acres} Acres | {f.current_crop || 'Fallow'}</span>
                    <span className="text-slate-500 block">{f.village}, {f.district}</span>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Farms List Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {farms.map((farm) => (
          <div key={farm.id} className="p-5 rounded-2xl bg-white border border-surface-border shadow-2xs">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{farm.name}</h3>
                <span className="text-xs text-slate-500">{farm.village ? `${farm.village}, ` : ''}{farm.district}, {farm.state}</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                {farm.area_acres} Acres
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 py-3 border-y border-slate-100 my-3">
              <div>
                <span className="text-[10px] text-slate-400 block">Soil Type</span>
                <span className="font-semibold text-slate-800">{farm.soil_type}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Active Crop</span>
                <span className="font-semibold text-emerald-700">{farm.current_crop || 'None'}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Water Source</span>
                <span className="font-medium text-slate-700">{farm.water_source}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">GPS Coordinates</span>
                <span className="font-mono text-[10px] text-slate-600">{farm.latitude.toFixed(2)}, {farm.longitude.toFixed(2)}</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 font-mono">
              PARCEL ID: {farm.id}
            </div>
          </div>
        ))}

        {farms.length === 0 && !loading && (
          <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-surface-border p-8">
            <MapPin className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-800 mb-1">No Farm Parcels Registered Yet</h4>
            <p className="text-xs text-slate-500 mb-4">Click "Register New Farm" to add your field boundary.</p>
          </div>
        )}
      </div>

      {/* Modal for adding farm */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-surface-border">
            <h3 className="text-base font-bold text-slate-900 mb-3">Register New Land Parcel</h3>
            {error && (
              <div className="mb-3 p-2.5 rounded-lg bg-rose-50 text-rose-700 text-xs">
                {error}
              </div>
            )}
            <form onSubmit={handleCreateFarm} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Farm Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. North Khet / Plot A"
                  value={newFarm.name}
                  onChange={(e) => setNewFarm({ ...newFarm, name: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-forest-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={newFarm.state}
                    onChange={(e) => setNewFarm({ ...newFarm, state: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">District *</label>
                  <input
                    type="text"
                    required
                    value={newFarm.district}
                    onChange={(e) => setNewFarm({ ...newFarm, district: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Area (Acres) *</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required
                    value={newFarm.area_acres}
                    onChange={(e) => setNewFarm({ ...newFarm, area_acres: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Current Crop</label>
                  <input
                    type="text"
                    placeholder="Wheat / Paddy"
                    value={newFarm.current_crop}
                    onChange={(e) => setNewFarm({ ...newFarm, current_crop: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-forest-800 hover:bg-forest-900 rounded-lg"
                >
                  Save Parcel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
