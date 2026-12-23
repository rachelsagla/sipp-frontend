  import axios from 'axios';
  import { API_URL } from './config';
  import toast from 'react-hot-toast';

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    withCredentials: true,
  });

  api.interceptors.request.use(async (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('sipp_token');
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      
      if (config.method?.toLowerCase() !== 'get') {
        try {
          const baseUrl = API_URL.replace('/api', ''); 
          await axios.get(`${baseUrl}/sanctum/csrf-cookie`, { withCredentials: true });
          const match = document.cookie.match(new RegExp('(^| )XSRF-TOKEN=([^;]+)'));
          if (match) {
            config.headers['X-XSRF-TOKEN'] = decodeURIComponent(match[2]);
          }
        } catch (error) {
          console.error("Gagal CSRF:", error);
        }
      }
    }
    return config;
  });

  api.interceptors.response.use(
    (res) => res,
    (err) => {
      if (err.response?.status === 401 && typeof window !== 'undefined') {
        localStorage.removeItem('sipp_token');
        localStorage.removeItem('sipp_user');
        if (!window.location.pathname.includes('/login')) {
          window.location.href = '/admin/login?expired=1';
        }
      }
      if (err.response?.status === 403) {
        toast.error('Akses Ditolak: Anda tidak memiliki izin.');
      }
      return Promise.reject(err);
    }
  );

  export default api;