import api from '@/lib/axios';

export async function getDashboardAdmin() {
  // Menembak endpoint API Backend
  const response = await api.get('/admin/dashboard');
  
  // Mengembalikan data dari backend
  return response.data.data;
}