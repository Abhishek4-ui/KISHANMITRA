import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../api/client';
import { getTranslation } from '../utils/translations';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('km_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('km_access_token'));
  const [language, setLanguageState] = useState(() => localStorage.getItem('km_language') || 'en');
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('km_access_token');
    localStorage.removeItem('km_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!localStorage.getItem('km_access_token')) return null;
    const profile = await apiRequest('/auth/me');
    const savedLang = localStorage.getItem('km_language') || profile?.language || 'en';
    const updatedProfile = { ...profile, language: savedLang };
    setUser(updatedProfile);
    localStorage.setItem('km_user', JSON.stringify(updatedProfile));
    setLanguageState(savedLang);
    return updatedProfile;
  }, []);

  const updateUser = useCallback((partialOrFull) => {
    setUser((prev) => {
      const next = { ...(prev || {}), ...partialOrFull };
      localStorage.setItem('km_user', JSON.stringify(next));
      return next;
    });
  }, []);

  useEffect(() => {
    async function loadUser() {
      if (token) {
        try {
          await refreshUser();
        } catch (e) {
          console.error("Token verification failed:", e);
          logout();
        }
      }
      setIsLoading(false);
    }
    loadUser();
  }, [token, refreshUser, logout]);

  const setLanguage = (lang) => {
    setLanguageState(lang);
    localStorage.setItem('km_language', lang);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, language: lang };
      localStorage.setItem('km_user', JSON.stringify(updated));
      return updated;
    });
  };

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem('km_access_token', res.access_token);
    setToken(res.access_token);

    const savedLang = localStorage.getItem('km_language') || res.language || 'en';
    const userObj = {
      id: res.user_id,
      email: res.email,
      full_name: res.full_name,
      role: res.role,
      language: savedLang,
      state: res.state || null,
      state_code: res.state_code || null,
      district: res.district || null,
      district_code: res.district_code || null,
      block: res.block || null,
      village: res.village || null,
      country: res.country || 'India',
      latitude: res.latitude ?? null,
      longitude: res.longitude ?? null,
      location_complete: Boolean(res.location_complete)
    };
    setUser(userObj);
    localStorage.setItem('km_user', JSON.stringify(userObj));
    return userObj;
  };

  const registerFarmer = async (formData) => {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(formData)
    });
  };

  const t = (key) => getTranslation(language, key);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || 'FARMER',
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        language,
        setLanguage,
        login,
        registerFarmer,
        refreshUser,
        updateUser,
        logout,
        t
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
