import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sprout,
  Shield,
  FlaskConical,
  Activity,
  Satellite,
  Wheat,
  TrendingUp,
  BrainCircuit,
  Layers,
  ArrowRight,
  CheckCircle2,
  Lock,
  Globe2,
  CalendarDays,
  Droplets,
  Milk,
  Cpu,
  Coins,
  Sparkles,
  Stethoscope
} from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-slate-900 flex flex-col">
      {/* Top Notice Bar */}
      <div className="bg-forest-900 text-white text-xs py-2 px-4 text-center font-medium">
        KishanMitra Enterprise Agriculture Platform | Developed by <span className="text-emerald-400 font-semibold">Abhishek Kumar</span> | India
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-forest-800 text-xs font-semibold mb-6 border border-emerald-200">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Integrated Smart Farming Platform for Indian Farmers</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-forest-900 leading-tight mb-6">
              Smart Farming. <br className="hidden sm:inline" />
              <span className="text-emerald-600">Clear Decisions.</span> <br className="hidden sm:inline" />
              Better Harvests.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8">
              KishanMitra brings together practical crop diagnostics, soil and fertilizer planning, Sentinel-2 satellite crop monitoring,
              mandi price intelligence, allied dairy and aquaculture tools, and a private Research Lab — explained in simple Hindi and English under one Farmer account.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <Link
                  to="/farmer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-forest-800 text-white font-semibold text-sm hover:bg-forest-900 shadow-md transition-all hover:scale-[1.02]"
                >
                  Go to My Farm Dashboard
                  <ArrowRight className="w-4 h-4 text-emerald-400" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-forest-800 text-white font-semibold text-sm hover:bg-forest-900 shadow-md transition-all hover:scale-[1.02]"
                  >
                    Register as Farmer
                    <ArrowRight className="w-4 h-4 text-emerald-400" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 border border-slate-200 shadow-2xs transition-all"
                  >
                    Sign In to Portal
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 50 Features Architectural Highlights Section */}
      <section className="py-16 bg-white border-b border-surface-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
              Everything Your Farm Needs in One Place
            </h2>
            <p className="text-sm text-slate-600">
              Designed for everyday farming decisions with clear explanations, bilingual support, and private farm record storage.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Farm Planning & What-If Simulator</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Register land parcels on maps, plan seasonal crop schedules, optimize crop rotations, and test rainfall/input scenarios safely before sowing.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center mb-4">
                <Stethoscope className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Crop Doctor & Document Scanner</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Screen crop leaf symptoms, estimate visible damage, identify common pests and weeds, grade grain moisture, and scan Soil Health Cards with confirmation.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center mb-4">
                <Wheat className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Soil, Fertilizer & Smart Irrigation</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Match crops to your soil profile, calculate balanced Urea/DAP/MOP bag schedules, estimate harvest ranges, and compute daily water needs using FAO-56.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-800 flex items-center justify-center mb-4">
                <Satellite className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Weather & Satellite Monitoring</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Check district weather impact on spraying and harvesting, plus Copernicus Sentinel-2 field greenness and moisture indicators explained in plain language.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-emerald-200 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-800 flex items-center justify-center mb-4">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">Mandi Rates, Economics & Storage</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Compare APMC mandi prices, review 15-day baseline price outlooks, calculate break-even profit, rent machinery, and book warehouse storage.
              </p>
            </div>

            <div className="p-6 rounded-2xl border border-indigo-200 bg-indigo-50/30 hover:border-indigo-300 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center mb-4">
                <FlaskConical className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 mb-2">My Private AI/ML Research Lab</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload your own agricultural datasets, run exploratory analysis, train private models, and review accuracy and error metrics in plain language.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-forest-950 text-white text-xs py-8 border-t border-forest-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-400" />
            <span className="font-bold font-display text-sm">KishanMitra</span>
            <span className="text-slate-400">| Developed by Abhishek Kumar</span>
          </div>
          <div className="flex items-center gap-6 text-slate-400">
            <Link to="/login" className="hover:text-emerald-400 transition-colors">Sign In</Link>
            <Link to="/register" className="hover:text-emerald-400 transition-colors">Farmer Registration</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
