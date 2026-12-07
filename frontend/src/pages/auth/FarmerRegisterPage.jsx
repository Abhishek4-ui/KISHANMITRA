import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LocationSelector from '../../components/LocationSelector';
import { Sprout, ArrowRight, AlertCircle, CheckCircle2, MapPin } from 'lucide-react';

export default function FarmerRegisterPage() {
  const { registerFarmer, language } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    phone: '',
    language: language || 'en',
    state: '',
    state_code: '',
    district: '',
    district_code: '',
    block: '',
    village: '',
    country: 'India',
    pin_code: '',
    primary_crops: []
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLocationChange = (loc) => {
    setFormData((prev) => ({
      ...prev,
      state: loc.state || '',
      state_code: loc.state_code || '',
      district: loc.district || '',
      district_code: loc.district_code || '',
      block: loc.block || '',
      village: loc.village || '',
      country: 'India'
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.state || !formData.state_code) {
      setError('Please select your State or Union Territory from the dropdown.');
      return;
    }
    if (!formData.district || !formData.district_code) {
      setError(`Please select your District in ${formData.state}.`);
      return;
    }

    setLoading(true);
    try {
      await registerFarmer({
        email: formData.email.trim(),
        password: formData.password,
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim() || null,
        language: formData.language || 'en',
        state: formData.state,
        state_code: formData.state_code,
        district: formData.district,
        district_code: formData.district_code,
        block: formData.block.trim() || null,
        village: formData.village.trim() || null,
        country: 'India',
        pin_code: formData.pin_code.trim() || null,
        primary_crops: formData.primary_crops
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1800);
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] flex flex-col justify-center py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 flex items-center justify-center text-white shadow-xs">
            <Sprout className="w-7 h-7 text-emerald-300" />
          </div>
        </Link>
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Farmer Registration
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Create your KishanMitra account with your exact State &amp; District for personalized weather, mandi prices, and crop advisories.
        </p>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-6 sm:py-8 px-4 sm:px-8 shadow-sm border border-surface-border rounded-2xl">
          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Account created for {formData.district}, {formData.state}! Redirecting to sign in...
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Section 1: Farmer Identity */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-full-name" className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name (पूरा नाम) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-full-name"
                    type="text"
                    required
                    minLength={2}
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="e.g. Ramesh Kumar"
                    className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number (मोबाइल)
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91-9876543210"
                    className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="farmer@kishanmitra.in"
                    className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1">
                    Password (पासवर्ड) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 8 characters"
                    className="block w-full px-3 py-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Farm Location (Required State + District, Dynamic LGD Master) */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Farm Location (खेत का स्थान)
                </h3>
              </div>

              <LocationSelector
                value={{
                  state: formData.state,
                  state_code: formData.state_code,
                  district: formData.district,
                  district_code: formData.district_code,
                  block: formData.block,
                  village: formData.village
                }}
                onChange={handleLocationChange}
                required
                showBlock
                showVillage
                language={formData.language}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 transition-colors shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Complete Farmer Registration'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-emerald-700 hover:underline">
              Sign In here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
