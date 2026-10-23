import api from '@/lib/axios';

export async function getPeriodeSurvei() {
  const response = await api.get('/admin/survei/periode');
  return response.data.data; // Mengambil array data dari JSON
}