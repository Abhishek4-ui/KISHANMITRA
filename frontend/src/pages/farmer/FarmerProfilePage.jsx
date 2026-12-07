import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest } from '../../api/client';
import LocationSelector from '../../components/LocationSelector';
import {
  User,
  MapPin,
  Globe,
  Bell,
  Shield,
  Download,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Save,
  Sliders,
  Scale
} from 'lucide-react';

export default function FarmerProfilePage() {
  const { user, language, setLanguage, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    language: user?.language || language || 'en',
    state: user?.state || '',
    state_code: user?.state_code || '',
    district: user?.district || '',
    district_code: user?.district_code || '',
    block: user?.block || '',
    village: user?.village || '',
    pin_code: user?.pin_code || '',
    measurement_units: user?.measurement_units || 'acres_quintals',
    primary_crops: Array.isArray(user?.primary_crops) ? user.primary_crops.join(', ') : ''
  });

  const [notificationPrefs, setNotificationPrefs] = useState({
    sms_enabled: true,
    email_enabled: true,
    weather_alerts: true,
    mandi_alerts: true,
    quiet_hours_start: '22:00',
    quiet_hours_end: '06:00'
  });

  const [privacyConsent, setPrivacyConsent] = useState({
    data_sharing_consented: true,
    advisory_telemetry_agreed: true
  });

  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [purging, setPurging] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    async function loadProfile() {
      try {
        const me = await apiRequest('/auth/me');
        if (me) {
          setFormData({
            full_name: me.full_name || '',
            phone: me.phone || '',
            language: me.language || 'en',
            state: me.state || '',
            state_code: me.state_code || '',
            district: me.district || '',
            district_code: me.district_code || '',
            block: me.block || '',
            village: me.village || '',
            pin_code: me.pin_code || '',
            measurement_units: me.measurement_units || 'acres_quintals',
            primary_crops: (me.primary_crops || []).join(', ')
          });
          if (me.notification_preferences) {
            setNotificationPrefs(me.notification_preferences);
          }
          if (me.privacy_consent) {
            setPrivacyConsent(me.privacy_consent);
          }
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      }
    }
    loadProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const payload = {
        full_name: formData.full_name,
        phone: formData.phone || null,
        language: formData.language,
        pin_code: formData.pin_code || null,
        measurement_units: formData.measurement_units,
        primary_crops: formData.primary_crops.split(',').map((c) => c.trim()).filter(Boolean),
        notification_preferences: notificationPrefs,
        privacy_consent: privacyConsent
      };

      // Include location fields if State or District is set
      if (formData.state || formData.district) {
        if (!formData.state || !formData.district) {
          setStatusMsg({
            type: 'error',
            text: 'Please select both State and District to update your farm location.'
          });
          setSaving(false);
          return;
        }
        payload.state = formData.state;
        payload.state_code = formData.state_code || null;
        payload.district = formData.district;
        payload.district_code = formData.district_code || null;
        payload.block = formData.block || null;
        payload.village = formData.village || null;
        payload.country = 'India';
      }

      const res = await apiRequest('/auth/me', {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      if (res) {
        updateUser(res);
      }
      if (formData.language !== language) {
        setLanguage(formData.language);
      }

      setStatusMsg({
        type: 'success',
        text: 'Profile, farm location, preferences, and privacy settings successfully saved.'
      });
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  const handleExportData = async () => {
    setExporting(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const data = await apiRequest('/auth/me/export');
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kishanmitra_data_export_${user?.id || 'farmer'}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMsg({ type: 'success', text: 'Personal data archive downloaded successfully.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Failed to export data archive.' });
    } finally {
      setExporting(false);
    }
  };

  const handlePurgeAccount = async () => {
    if (!window.confirm('CAUTION: Are you sure you want to permanently delete your farmer account and all associated farm records? This action cannot be undone.')) {
      return;
    }

    setPurging(true);
    try {
      await apiRequest('/auth/me', { method: 'DELETE' });
      alert('Your account and private farm records have been permanently purged.');
      window.location.href = '/';
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Account purge failed.' });
      setPurging(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs">
        <h1 className="text-2xl font-bold font-display text-slate-900 mb-1 flex items-center gap-2">
          <User className="w-6 h-6 text-forest-800" />
          Farmer Profile, Preferences & Data Privacy
        </h1>
        <p className="text-sm text-slate-600">
          Manage your verified agricultural identity, regional language, land measurement units, and strict privacy controls.
        </p>
      </div>

      {statusMsg.text && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-2 font-medium ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          {statusMsg.text}
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Contact & Location Details */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-forest-800" /> 1. Verified Contact & Revenue Location
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Legal Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Phone (DBT & SMS)</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800"
                placeholder="10-digit mobile number"
              />
            </div>

            <div className="md:col-span-2 pt-2 border-t border-slate-100">
              <LocationSelector
                value={{
                  state: formData.state,
                  state_code: formData.state_code,
                  district: formData.district,
                  district_code: formData.district_code,
                  block: formData.block,
                  village: formData.village
                }}
                onChange={(loc) =>
                  setFormData((prev) => ({
                    ...prev,
                    state: loc.state || '',
                    state_code: loc.state_code || '',
                    district: loc.district || '',
                    district_code: loc.district_code || '',
                    block: loc.block || '',
                    village: loc.village || ''
                  }))
                }
                required={false}
                showBlock
                showVillage
                language={formData.language}
                compact
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code</label>
              <input
                type="text"
                value={formData.pin_code}
                onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800"
                placeholder="e.g. 132116"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Primary Crops Cultivated (Comma separated)</label>
              <input
                type="text"
                value={formData.primary_crops}
                onChange={(e) => setFormData({ ...formData, primary_crops: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800"
                placeholder="Wheat, Basmati Paddy, Mustard, Sugarcane"
              />
            </div>
          </div>
        </div>

        {/* Regional Preferences & Measurement Units */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Globe className="w-4 h-4 text-forest-800" /> 2. Language & Measurement Conventions
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Dashboard Language</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800 bg-white"
              >
                <option value="en">English (Standard)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                <option value="mr">मराठी (Marathi)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Measurement Unit System</label>
              <select
                value={formData.measurement_units}
                onChange={(e) => setFormData({ ...formData, measurement_units: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-forest-800 bg-white"
              >
                <option value="acres_quintals">Acres & Quintals (North / Central Standard)</option>
                <option value="hectares_tonnes">Hectares & Metric Tonnes (Scientific SI)</option>
                <option value="bigha_maunds">Bigha & Maunds (Traditional)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Bell className="w-4 h-4 text-forest-800" /> 3. Alert Subscriptions & Quiet Hours
          </h2>

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationPrefs.weather_alerts}
                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, weather_alerts: e.target.checked })}
                className="rounded-sm text-forest-800 focus:ring-forest-800"
              />
              <span className="text-slate-700 font-medium">Extreme Weather & Frost Warnings (IMD Flash Alerts)</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationPrefs.mandi_alerts}
                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, mandi_alerts: e.target.checked })}
                className="rounded-sm text-forest-800 focus:ring-forest-800"
              />
              <span className="text-slate-700 font-medium">Mandi Price Spike & Selling Window Notifications</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={notificationPrefs.sms_enabled}
                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, sms_enabled: e.target.checked })}
                className="rounded-sm text-forest-800 focus:ring-forest-800"
              />
              <span className="text-slate-700 font-medium">SMS Notifications to verified mobile number</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quiet Hours Start</label>
              <input
                type="time"
                value={notificationPrefs.quiet_hours_start}
                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, quiet_hours_start: e.target.value })}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">Quiet Hours End</label>
              <input
                type="time"
                value={notificationPrefs.quiet_hours_end}
                onChange={(e) => setNotificationPrefs({ ...notificationPrefs, quiet_hours_end: e.target.value })}
                className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Privacy & Data Sovereignty */}
        <div className="bg-white p-6 rounded-2xl border border-surface-border shadow-xs space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-forest-800" /> 4. Data Sovereignty & Consent Management
          </h2>

          <div className="space-y-2 text-xs">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyConsent.data_sharing_consented}
                onChange={(e) => setPrivacyConsent({ ...privacyConsent, data_sharing_consented: e.target.checked })}
                className="rounded-sm text-forest-800 focus:ring-forest-800"
              />
              <span className="text-slate-700 font-medium">
                Allow agronomic AI models to use anonymized crop observations for regional yield calibration
              </span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={privacyConsent.advisory_telemetry_agreed}
                onChange={(e) => setPrivacyConsent({ ...privacyConsent, advisory_telemetry_agreed: e.target.checked })}
                className="rounded-sm text-forest-800 focus:ring-forest-800"
              />
              <span className="text-slate-700 font-medium">
                I understand that KishanMitra recommendations are decision-support advisories and do not replace KVK scientist field visits
              </span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-800 text-white rounded-xl text-xs font-bold hover:bg-forest-900 transition-colors shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving Changes...' : 'Save Profile & Settings'}
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExportData}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-200 transition-colors"
            >
              <Download className="w-4 h-4" />
              {exporting ? 'Exporting...' : 'Export My Data (JSON)'}
            </button>

            <button
              type="button"
              onClick={handlePurgeAccount}
              disabled={purging}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-xs font-semibold hover:bg-rose-100 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {purging ? 'Purging...' : 'Delete Account'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
