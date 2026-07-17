import axios from 'axios';

const apiHostRaw = import.meta.env.VITE_API_URL || 'https://face-final-backend-6.onrender.com';
const apiHost = apiHostRaw.replace(/\/$/, '');
const socketURL = import.meta.env.VITE_SOCKET_URL
  ? import.meta.env.VITE_SOCKET_URL.replace(/\/$/, '')
  : apiHost.replace(/\/api$/, '');
const baseURL = apiHost.endsWith('/api')
  ? apiHost
  : `${apiHost}/api`;

const api = axios.create({ baseURL });
export { socketURL };
export default api;
