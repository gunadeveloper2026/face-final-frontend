import axios from 'axios';

const apiHostRaw = import.meta.env.VITE_API_URL || 'https://face-final-backend-6.onrender.com';
const apiHost = apiHostRaw.replace(/\/$/, '');
const socketURL = import.meta.env.VITE_SOCKET_URL
  ? import.meta.env.VITE_SOCKET_URL.replace(/\/$/, '')
  : apiHost.replace(/\/api$/, '');
const baseURL = apiHost.endsWith('/api')
  ? apiHost
  : `${apiHost}/api`;

const TOKEN_KEY = 'face_attendance_token';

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
    if (status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('face_attendance_user');
      delete api.defaults.headers.common.Authorization;
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?session=expired';
      }
    }
    if (!error.response && error.code === 'ECONNABORTED') {
      error.message = 'Server is waking up — please wait a moment and try again.';
    }
    if (!error.response) {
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

export { socketURL, baseURL };
export default api;
