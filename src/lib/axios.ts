import axios from 'axios';
import { API_URL } from './config';
import toast from 'react-hot-toast'; // <-- Import toast

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: true,
  withXSRFToken: true,
});

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('sipp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Handle 401 (Token expired)
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('sipp_token');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    
    // Handle 403 (Forbidden / Tidak punya akses)
    if (err.response?.status === 403) {
      toast.error('Akses Ditolak: Anda tidak memiliki izin untuk halaman ini.');
    }

    return Promise.reject(err);
  }
);

export default api;