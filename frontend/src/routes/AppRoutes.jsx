import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Layout
import DashboardLayout from '../layouts/DashboardLayout';

// Eager Public Entry Pages
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import FarmerRegisterPage from '../pages/auth/FarmerRegisterPage';

// Lazy-loaded Farmer Pages (Route-Level Code Splitting)
const FarmerDashboard = lazy(() => import('../pages/farmer/FarmerDashboard'));
const FarmRegistryPage = lazy(() => import('../pages/farmer/FarmRegistryPage'));
const CropDoctorPage = lazy(() => import('../pages/farmer/CropDoctorPage'));
const CropIntelligencePage = lazy(() => import('../pages/farmer/CropIntelligencePage'));
const SoilFertilizerPage = lazy(() => import('../pages/farmer/SoilFertilizerPage'));
const SmartIrrigationPage = lazy(() => import('../pages/farmer/SmartIrrigationPage'));
const WeatherPage = lazy(() => import('../pages/farmer/WeatherPage'));
const SatellitePage = lazy(() => import('../pages/farmer/SatellitePage'));
const MarketPage = lazy(() => import('../pages/farmer/MarketPage'));
const EconomicsPage = lazy(() => import('../pages/farmer/EconomicsPage'));
const DigitalFarmTwinPage = lazy(() => import('../pages/farmer/DigitalFarmTwinPage'));
const FarmPlannerPage = lazy(() => import('../pages/farmer/FarmPlannerPage'));
const MarketplacePage = lazy(() => import('../pages/farmer/MarketplacePage'));
const AlliedAgriPage = lazy(() => import('../pages/farmer/AlliedAgriPage'));
const AssistantPage = lazy(() => import('../pages/farmer/AssistantPage'));
const FarmerResearchLabPage = lazy(() => import('../pages/farmer/FarmerResearchLabPage'));
const FarmerProfilePage = lazy(() => import('../pages/farmer/FarmerProfilePage'));
const ReportsAnalyticsPage = lazy(() => import('../pages/farmer/ReportsAnalyticsPage'));

function PageLoader() {
  return (
    <div className="min-h-[40vh] flex items-center justify-center text-slate-500 text-xs font-medium">
      Loading module...
    </div>
  );
}

function ProtectedFarmerRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAF7] text-slate-500 text-xs">
        Loading KishanMitra session...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<FarmerRegisterPage />} />
      
      {/* Top-Level Route Aliases */}
      <Route path="/dashboard" element={<Navigate to="/farmer" replace />} />
      <Route path="/crop-doctor" element={<Navigate to="/farmer/doctor" replace />} />
      <Route path="/farms" element={<Navigate to="/farmer/farms" replace />} />
      <Route path="/soil-health" element={<Navigate to="/farmer/soil" replace />} />
      <Route path="/irrigation" element={<Navigate to="/farmer/irrigation" replace />} />
      <Route path="/weather" element={<Navigate to="/farmer/weather" replace />} />
      <Route path="/satellite" element={<Navigate to="/farmer/satellite" replace />} />
      <Route path="/mandi-prices" element={<Navigate to="/farmer/market" replace />} />
      <Route path="/mandi-forecast" element={<Navigate to="/farmer/market" replace />} />
      <Route path="/market-advisor" element={<Navigate to="/farmer/market" replace />} />
      <Route path="/expenses" element={<Navigate to="/farmer/economics" replace />} />
      <Route path="/digital-twin" element={<Navigate to="/farmer/twin" replace />} />
      <Route path="/farm-planner" element={<Navigate to="/farmer/planner" replace />} />
      <Route path="/marketplace" element={<Navigate to="/farmer/marketplace" replace />} />
      <Route path="/trade-network" element={<Navigate to="/farmer/allied" replace />} />
      <Route path="/equipment" element={<Navigate to="/farmer/marketplace" replace />} />
      <Route path="/warehouses" element={<Navigate to="/farmer/marketplace" replace />} />
      <Route path="/supply-chain" element={<Navigate to="/farmer/marketplace" replace />} />
      <Route path="/assistant" element={<Navigate to="/farmer/assistant" replace />} />
      <Route path="/research-lab" element={<Navigate to="/farmer/research-lab" replace />} />
      <Route path="/reports" element={<Navigate to="/farmer/reports" replace />} />
      <Route path="/profile" element={<Navigate to="/farmer/profile" replace />} />

      {/* Deprecated Multi-Role URLs gracefully redirected to single Farmer flow */}
      <Route path="/apply-researcher" element={<Navigate to="/register" replace />} />
      <Route path="/admin-bootstrap" element={<Navigate to="/login" replace />} />
      <Route path="/researcher/*" element={<Navigate to="/farmer/research-lab" replace />} />
      <Route path="/admin/*" element={<Navigate to="/farmer" replace />} />

      {/* Unified Farmer Dashboard (Contains all 50 features) */}
      <Route
        path="/farmer"
        element={
          <ProtectedFarmerRoute>
            <DashboardLayout />
          </ProtectedFarmerRoute>
        }
      >
        <Route index element={<FarmerDashboard />} />
        <Route path="farms" element={<FarmRegistryPage />} />
        <Route path="doctor" element={<CropDoctorPage />} />
        <Route path="intelligence" element={<CropIntelligencePage />} />
        <Route path="soil" element={<SoilFertilizerPage />} />
        <Route path="irrigation" element={<SmartIrrigationPage />} />
        <Route path="weather" element={<WeatherPage />} />
        <Route path="satellite" element={<SatellitePage />} />
        <Route path="market" element={<MarketPage />} />
        <Route path="economics" element={<EconomicsPage />} />
        <Route path="twin" element={<DigitalFarmTwinPage />} />
        <Route path="planner" element={<FarmPlannerPage />} />
        <Route path="marketplace" element={<MarketplacePage />} />
        <Route path="allied" element={<AlliedAgriPage />} />
        <Route path="assistant" element={<AssistantPage />} />
        <Route path="research-lab" element={<FarmerResearchLabPage />} />
        <Route path="reports" element={<ReportsAnalyticsPage />} />
        <Route path="profile" element={<FarmerProfilePage />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
