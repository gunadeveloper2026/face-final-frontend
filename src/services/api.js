import axios from 'axios';

const apiHost = import.meta.env.VITE_API_URL || 'https://face-final-backend-6.onrender.com';
const baseURL = apiHost.endsWith('/api')
  ? apiHost
  : `${apiHost.replace(/\/$/, '')}/api`;

const api = axios.create({ baseURL });
export default api;
