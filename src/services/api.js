import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'https://face-final-backend-2.onrender.com/api';
const api = axios.create({ baseURL });
export default api;
