import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/client';
import { LANGUAGES } from '../utils/translations';
import { Sprout, LogOut, Globe, User, Shield, FlaskConical, Bell, Check, X, Plus, Calendar, AlertTriangle } from 'lucide-react';

export default function Navbar({ onToggleSidebar }) {
  const { user, role, logout, language, setLanguage, t } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [newReminderTitle, setNewReminderTitle] = useState('');
  const [newReminderType, setNewReminderType] = useState('IRRIGATION');
  const [newReminderDate, setNewReminderDate] = useState(new Date().toISOString().slice(0, 10));
  const [savingReminder, setSavingReminder] = useState(false);

  useEffect(() => {
    if (!user) return;
    async function loadNotifications() {
      try {
        const res = await apiRequest('/assistant/notifications');
        if (res) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unread_count || 0);
        }
      } catch (e) {
        console.error('Failed to load notifications', e);
      }
    }
    loadNotifications();
    const interval = setInterval(loadNotifications, 60000);
    return () => clearInterval(interval);
  }, [user]);

  const handleMarkAsRead = async (id) => {
    try {
      await apiRequest(`/assistant/notifications/${id}/read`, { method: 'PUT' });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiRequest('/assistant/notifications/read-all', { method: 'PUT' });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateReminder = async (e) => {
    e.preventDefault();
    if (!newReminderTitle) return;
    setSavingReminder(true);
    try {
      const res = await apiRequest('/assistant/notifications/reminders', {
        method: 'POST',
        body: JSON.stringify({
          title: newReminderTitle,
          reminder_type: newReminderType,
          message: `Scheduled farm task: ${newReminderTitle}`,
          target_date: newReminderDate,
          severity: 'MODERATE'
        })
      });
      setNotifications((prev) => [
        {
          id: res.id,
          title: res.title,
          type: newReminderType,
          severity: 'MODERATE',
          message: `Scheduled task: ${res.title}`,
          is_read: false,
          created_at: res.created_at
        },
        ...prev
      ]);
      setUnreadCount((c) => c + 1);
      setNewReminderTitle('');
    } catch (e) {
      console.error(e);
    } finally {
      setSavingReminder(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <Shield className="w-3.5 h-3.5" /> Admin Control
          </span>
        );
      case 'RESEARCHER':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <FlaskConical className="w-3.5 h-3.5" /> AI/ML Research Lab
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <Sprout className="w-3.5 h-3.5" /> Farmer Portal
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-surface-border shadow-xs max-w-full overflow-x-clip">
      <div className="px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 h-16">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-1.5 sm:p-2 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
              aria-label="Toggle navigation"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          <Link to="/" className="flex items-center gap-2 group min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white shadow-xs group-hover:bg-forest-900 transition-colors shrink-0">
              <Sprout className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm sm:text-lg tracking-tight text-forest-900 truncate">
                  KISHAN<span className="text-emerald-600">MITRA</span>
                </span>
                <span className="hidden md:inline-flex">{user && getRoleBadge()}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-medium leading-none hidden sm:block">
                {t('tagline')}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Multi-Language Selector */}
          <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg px-1.5 sm:px-2.5 py-1.5 text-[11px] sm:text-xs text-slate-700">
            <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-transparent border-none focus:outline-hidden font-medium cursor-pointer max-w-[76px] sm:max-w-none truncate"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          {user && (
            <div className="relative">
              {/* Notification Bell Button */}
              <button
                onClick={() => setShowNotifDrawer(!showNotifDrawer)}
                className="relative p-2 rounded-xl text-slate-600 hover:text-forest-800 hover:bg-slate-100 transition-colors border border-slate-200"
                title="Notifications & Reminders"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Drawer Modal */}
              {showNotifDrawer && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-forest-800" />
                      <span className="text-xs font-bold text-slate-800">
                        Farm Notifications ({unreadCount} unread)
                      </span>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] text-emerald-700 hover:underline font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Add Quick Reminder Form */}
                  <form onSubmit={handleCreateReminder} className="bg-slate-50 p-2.5 rounded-xl space-y-2 border border-slate-200 text-xs">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                      + Schedule Farm Reminder
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. Schedule 2nd Urea Top Dressing"
                      value={newReminderTitle}
                      onChange={(e) => setNewReminderTitle(e.target.value)}
                      className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
                    />
                    <div className="flex gap-2">
                      <select
                        value={newReminderType}
                        onChange={(e) => setNewReminderType(e.target.value)}
                        className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded-lg bg-white"
                      >
                        <option value="IRRIGATION">Irrigation</option>
                        <option value="FERTILIZER">Fertilizer</option>
                        <option value="PEST_SPRAY">Pest Spray</option>
                        <option value="HARVEST">Harvest</option>
                        <option value="LOAN_EMI">KCC Loan EMI</option>
                      </select>
                      <input
                        type="date"
                        value={newReminderDate}
                        onChange={(e) => setNewReminderDate(e.target.value)}
                        className="flex-1 px-2 py-1 text-[11px] border border-slate-200 rounded-lg bg-white"
                      />
                      <button
                        type="submit"
                        disabled={savingReminder || !newReminderTitle}
                        className="px-2.5 py-1 bg-forest-800 text-white rounded-lg text-[11px] font-semibold hover:bg-forest-900 disabled:opacity-50"
                      >
                        Add
                      </button>
                    </div>
                  </form>

                  {/* Notifications List */}
                  <div className="max-h-64 overflow-y-auto space-y-2 text-xs divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="text-center py-4 text-slate-400 text-xs">
                        No notifications currently.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`pt-2 flex items-start justify-between gap-2 ${
                            !n.is_read ? 'bg-emerald-50/40 p-2 rounded-xl' : ''
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm uppercase ${
                                  n.severity === 'HIGH'
                                    ? 'bg-rose-100 text-rose-800'
                                    : n.severity === 'MODERATE'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {n.type}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-800">{n.title}</span>
                            </div>
                            <p className="text-[11px] text-slate-600 leading-relaxed">{n.message}</p>
                          </div>
                          {!n.is_read && (
                            <button
                              onClick={() => handleMarkAsRead(n.id)}
                              className="text-slate-400 hover:text-emerald-700 p-1"
                              title="Mark read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/farmer/profile"
                className="hidden sm:flex flex-col text-right hover:opacity-80 transition-opacity"
                title="Profile & Settings"
              >
                <span className="text-xs font-semibold text-slate-800 flex items-center justify-end gap-1">
                  <User className="w-3 h-3 text-forest-800" />
                  {user.full_name || user.email}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">{user.role}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-slate-200"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">{t('btn_logout')}</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-forest-800 hover:bg-forest-50 transition-colors"
              >
                {t('btn_login')}
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-forest-800 text-white hover:bg-forest-900 transition-colors shadow-xs"
              >
                {t('btn_register')}
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
