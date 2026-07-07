import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'https://face-final-backend-5.onrender.com';
const api = axios.create({ baseURL });
export default api;
