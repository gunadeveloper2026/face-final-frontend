import axios from 'axios';

const DEFAULT_BACKEND = 'https://face-final-backend-6.onrender.com';
const TOKEN_KEY = 'face_attendance_token';

function normalizeHost(raw) {
  if (!raw) return '';
  return String(raw).trim().replace(/\/+$/, '').replace(/\/api$/, '');
}

function isBadApiHost(host) {
  if (!host) return true;
  if (!host.startsWith('http')) return true;
  try {
    const { hostname } = new URL(host);
    if (hostname === 'localhost' || hostname === '127.0.0.1') return false;
    if (hostname.includes('vercel.app')) return true;
    if (typeof window !== 'undefined' && hostname === window.location.hostname) return true;
    return false;
  } catch {
    return true;
  }
}

function resolveBackendHost() {
  const configured = normalizeHost(import.meta.env.VITE_API_URL);
  if (!isBadApiHost(configured)) return configured;
  return DEFAULT_BACKEND;
}

const configuredRaw = normalizeHost(import.meta.env.VITE_API_URL);
const apiHost = resolveBackendHost();
const wasApiMisconfigured = Boolean(configuredRaw) && configuredRaw !== apiHost;
const baseURL = `${apiHost}/api`;

const configuredSocket = normalizeHost(import.meta.env.VITE_SOCKET_URL);
const socketURL = !isBadApiHost(configuredSocket) ? configuredSocket : apiHost;

if (wasApiMisconfigured && typeof window !== 'undefined') {
  console.warn(
    '[Face Attendance] VITE_API_URL was misconfigured as',
    configuredRaw,
    '— using',
    DEFAULT_BACKEND
  );
}

const api = axios.create({
  baseURL,
  timeout: 45000,
});

const attachToken = (config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

api.interceptors.request.use(attachToken);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const path = error.config?.url || '';

    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('face_attendance_user');
      delete api.defaults.headers.common.Authorization;
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?session=expired';
      }
    }

    if (status === 404) {
      error.message =
        `API not found (404) at ${baseURL}${path}. ` +
        `Set Vercel env VITE_API_URL to ${DEFAULT_BACKEND} and redeploy.`;
    }

    if (!error.response && error.code === 'ECONNABORTED') {
      error.message = 'Server is waking up — please wait a moment and try again.';
    }

    if (!error.response && status !== 404) {
      error.message = error.message || `Cannot reach API at ${baseURL}`;
    }

    return Promise.reject(error);
  }
);

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    localStorage.removeItem(TOKEN_KEY);
    delete api.defaults.headers.common.Authorization;
  }
};

export { socketURL, baseURL, apiHost, wasApiMisconfigured, DEFAULT_BACKEND };
export default api;
