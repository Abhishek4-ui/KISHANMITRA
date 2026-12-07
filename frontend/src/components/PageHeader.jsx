import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

/**
 * Reusable Professional Page Header with consistent visual hierarchy and Dashboard back-navigation.
 */
export default function PageHeader({
  title,
  subtitle,
  icon: Icon,
  badge,
  actions,
  showBack = true,
}) {
  const { language } = useAuth();
  const isHindi = language === 'hi' || language === 'mai' || language === 'bho';

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
      {showBack && (
        <Link
          to="/farmer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-forest-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          {isHindi ? 'डैशबोर्ड पर वापस जाएं' : 'Back to Dashboard'}
        </Link>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {Icon && (
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-forest-800 border border-emerald-100 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            )}
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {title}
            </h1>
            {badge && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                {badge}
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}
