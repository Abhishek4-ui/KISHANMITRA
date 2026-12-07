import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  MapPin,
  Layers,
  CalendarDays,
  Stethoscope,
  Wheat,
  Droplets,
  CloudSun,
  Satellite,
  TrendingUp,
  Calculator,
  ShoppingBag,
  Milk,
  Bot,
  FlaskConical,
  UserCheck,
  ChevronDown,
  ChevronRight,
  Sparkles,
  HelpCircle
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { language, t } = useAuth();
  const [searchFilter, setSearchFilter] = useState('');

  const isHindi = language === 'hi' || language === 'mai' || language === 'bho';

  // Clean, human-written bilingual navigation grouped by farming workflow
  const navigationGroups = [
    {
      groupTitle: isHindi ? 'खेत संचालन व योजना' : 'Farm Operations',
      items: [
        { to: '/farmer', label: isHindi ? 'मेरा फार्म डैशबोर्ड' : 'My Farm Dashboard', icon: LayoutDashboard, end: true },
        { to: '/farmer/farms', label: isHindi ? 'खेत पंजीयन व नक्शा' : 'Farm Registry & Parcels', icon: MapPin },
        { to: '/farmer/twin', label: isHindi ? 'डिजिटल फार्म सिमुलेटर' : 'Digital Farm Twin', icon: Layers },
        { to: '/farmer/planner', label: isHindi ? 'फसल योजना व चक्र' : 'Farm Planner & Rotation', icon: CalendarDays }
      ]
    },
    {
      groupTitle: isHindi ? 'फसल जांच व परामर्श' : 'Crop Health & Soil',
      items: [
        { to: '/farmer/doctor', label: isHindi ? 'फसल डॉक्टर व दस्तावेज़ स्कैन' : 'Crop Doctor & OCR', icon: Stethoscope },
        { to: '/farmer/intelligence', label: isHindi ? 'फसल चयन व उपज अनुमान' : 'Crop & Yield Advisor', icon: Wheat },
        { to: '/farmer/soil', label: isHindi ? 'मिट्टी स्वास्थ्य व खाद' : 'Soil Health & Fertilizer', icon: Sparkles },
        { to: '/farmer/irrigation', label: isHindi ? 'स्मार्ट सिंचाई (FAO-56)' : 'Smart Irrigation', icon: Droplets }
      ]
    },
    {
      groupTitle: isHindi ? 'मौसम व सैटेलाइट निगरानी' : 'Weather & Satellite',
      items: [
        { to: '/farmer/weather', label: isHindi ? 'मौसम व जलवायु सलाह' : 'Weather & Climate', icon: CloudSun },
        { to: '/farmer/satellite', label: isHindi ? 'सैटेलाइट फसल हरियाली' : 'Satellite Crop Health', icon: Satellite }
      ]
    },
    {
      groupTitle: isHindi ? 'मंडी भाव, बाजार व भंडारण' : 'Market, Storage & Profit',
      items: [
        { to: '/farmer/market', label: isHindi ? 'मंडी भाव व पूर्वानुमान' : 'Mandi Prices & Outlook', icon: TrendingUp },
        { to: '/farmer/economics', label: isHindi ? 'लागत व मुनाफा हिसाब' : 'Profit & Cost Calculator', icon: Calculator },
        { to: '/farmer/marketplace', label: isHindi ? 'बाजार, मशीनरी व गोदाम' : 'Marketplace & Warehouses', icon: ShoppingBag }
      ]
    },
    {
      groupTitle: isHindi ? 'संबद्ध कृषि, सहायक व लैब' : 'Allied Farming & Lab',
      items: [
        { to: '/farmer/allied', label: isHindi ? 'पशुपालन, मत्स्य, बहीखाता व ऋण' : 'Allied Farming, Ledger & KCC', icon: Milk },
        { to: '/farmer/assistant', label: isHindi ? 'एआई कृषि सहायक व योजनाएं' : 'AI Assistant & Schemes', icon: Bot },
        { to: '/farmer/research-lab', label: isHindi ? 'मेरी एआई/एमएल रिसर्च लैब' : 'My AI/ML Research Lab', icon: FlaskConical }
      ]
    },
    {
      groupTitle: isHindi ? 'रिपोर्ट व खाता' : 'Reports & Account',
      items: [
        { to: '/farmer/reports', label: isHindi ? 'फार्म रिपोर्ट व विश्लेषण' : 'Farm Reports & Exports', icon: Calculator },
        { to: '/farmer/profile', label: isHindi ? 'प्रोफाइल व सेटिंग्स' : 'Profile & Settings', icon: UserCheck }
      ]
    }
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-72 bg-white border-r border-surface-border flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Workspace Header */}
        <div className="px-4 py-3 border-b border-surface-border bg-[#FBFDFB]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
              {isHindi ? 'किसान कार्यक्षेत्र' : 'Farmer Workspace'}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-5 text-xs">
          {navigationGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.groupTitle}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-xl font-medium transition-all ${
                        isActive
                          ? 'bg-forest-800 text-white font-semibold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Footer info */}
        <div className="p-3 border-t border-surface-border text-center text-[10px] text-slate-400 bg-slate-50/50">
          KishanMitra SaaS v2.0 • Abhishek Kumar
        </div>
      </aside>
    </>
  );
}
