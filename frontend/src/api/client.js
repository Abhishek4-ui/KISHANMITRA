/**
 * KishanMitra API Client.
 * Connects to FastAPI Backend with token injection and error normalizing.
 */

function resolveBaseUrl() {
  const raw = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (!raw) return '/api/v1';
  if (raw.endsWith('/api/v1')) return raw;
  return `${raw}/api/v1`;
}

const BASE_URL = resolveBaseUrl();

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('km_access_token');
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const response = await fetch(url, config);
    
    if (response.status === 401) {
      // Clear token if expired or unauthorized
      if (token && !endpoint.includes('/auth/login')) {
        localStorage.removeItem('km_access_token');
        localStorage.removeItem('km_user');
        window.location.href = '/login?expired=1';
      }
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMsg = data?.detail || response.statusText || 'Request failed';
      throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    }

    return data;
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}
